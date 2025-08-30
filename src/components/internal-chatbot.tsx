
"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription } from "@/components/ui/sheet";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Bot, User, MessageSquare, Send } from "lucide-react";
import { cn } from "@/lib/utils";
import { getUserByEmail, getAllRequests, getWorkflows, saveRequest } from "@/lib/storage";
import type { User as UserType, UserRequest, Workflow } from "@/lib/data";
import { format } from "date-fns";
import { useRouter } from "next/navigation";

// --- Types for Conversation Flow ---

type ConversationStep = 'idle' | 'awaiting_request_type' | 'awaiting_reason' | 'awaiting_date_from' | 'awaiting_date_to' | 'awaiting_confirmation';

interface ConversationState {
  currentStep: ConversationStep;
  requestData: Partial<UserRequest>;
}

interface Message {
  id: string;
  text: string;
  isUser: boolean;
  actions?: ActionButton[];
  input?: 'text' | 'date'; // To render specific input types
}

interface ActionButton {
    label: string;
    action: (payload?: any) => void;
}


export function InternalChatbot() {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const [userInput, setUserInput] = useState("");
  const [isBotTyping, setIsBotTyping] = useState(false);
  const scrollAreaRef = useRef<HTMLDivElement>(null);
  const [currentUser, setCurrentUser] = useState<UserType | null>(null);
  const [conversationState, setConversationState] = useState<ConversationState>({
    currentStep: 'idle',
    requestData: {},
  });

  const router = useRouter();

  useEffect(() => {
    const email = localStorage.getItem("userEmail");
    if(email) {
        setCurrentUser(getUserByEmail(email));
    }
  }, []);
  
  // --- Message Handling ---

  const addMessage = (message: Message) => {
    setMessages(prev => [...prev, message]);
    setIsBotTyping(false);
  };
  
  const addUserMessage = (text: string) => {
    addMessage({ id: `user-${Date.now()}`, text, isUser: true });
    // Process the user's text input based on the current conversation step
    processUserInput(text);
  };

  const addBotMessage = (text: string, actions?: ActionButton[], input?: 'text' | 'date') => {
    setIsBotTyping(true);
    setTimeout(() => {
        addMessage({ id: `bot-${Date.now()}`, text, isUser: false, actions, input });
    }, 500);
  };

  // --- Main Menu and Actions ---
  
  const getMainMenu = useCallback((): Message => {
    return {
        id: `bot-main-menu-${Date.now()}`,
        text: `Hi ${currentUser?.name || 'there'}! I'm your internal assistant. How can I help you today?`, 
        isUser: false,
        actions: [
            { label: "Create a New Service Request", action: startCreateRequestFlow },
            { label: "Check My Request Status", action: checkRequestStatus },
            { label: "View Notifications", action: () => router.push('/notifications') },
            { label: "Lodge a Grievance", action: () => router.push('/grievance') },
        ]
    };
  }, [currentUser, router]);

  const resetToMainMenu = () => {
    setConversationState({ currentStep: 'idle', requestData: {} });
    addBotMessage(getMainMenu().text, getMainMenu().actions);
  };

  // --- Initial Chat Setup ---

  const initializeChat = useCallback(() => {
      setMessages([getMainMenu()]);
      setConversationState({ currentStep: 'idle', requestData: {} });
  }, [getMainMenu]);

  useEffect(() => {
    if (isOpen) {
      initializeChat();
    } else {
      setMessages([]);
    }
  }, [isOpen, initializeChat]);


  // --- Service Request Flow ---

  const startCreateRequestFlow = () => {
    const workflows = getWorkflows();
    const requestTypes = workflows.map(wf => ({
        label: wf.title,
        action: () => processUserInput(wf.id) // Use wf.id as the payload
    }));

    setConversationState({ 
        currentStep: 'awaiting_request_type', 
        requestData: {} 
    });
    addBotMessage("Great! What type of service request would you like to create?", requestTypes);
  };
  
  const handleDateInput = (date: string) => {
     if(conversationState.currentStep === 'awaiting_date_from') {
         processUserInput(date);
     } else if (conversationState.currentStep === 'awaiting_date_to') {
         processUserInput(date);
     }
  }


  const processUserInput = (input: string) => {
    if (!currentUser) return;

    let nextStep: ConversationStep = conversationState.currentStep;
    let updatedData = { ...conversationState.requestData };

    switch (conversationState.currentStep) {
        case 'awaiting_request_type':
            const selectedWorkflow = getWorkflows().find(wf => wf.id === input);
            updatedData.requestType = selectedWorkflow?.id;
            addBotMessage(`Okay, a ${selectedWorkflow?.title}. What is the primary reason for this request?`);
            nextStep = 'awaiting_reason';
            break;

        case 'awaiting_reason':
            updatedData.reason = input;
            addBotMessage("Got it. What is the start date for this request?", undefined, 'date');
            nextStep = 'awaiting_date_from';
            break;

        case 'awaiting_date_from':
            updatedData.dateFrom = input;
            addBotMessage("And the end date?", undefined, 'date');
            nextStep = 'awaiting_date_to';
            break;

        case 'awaiting_date_to':
            updatedData.dateTo = input;
            const summary = `Please confirm:\n\n**Type:** ${getWorkflows().find(wf => wf.id === updatedData.requestType)?.title}\n**Reason:** ${updatedData.reason}\n**From:** ${updatedData.dateFrom}\n**To:** ${updatedData.dateTo}`;
            addBotMessage(summary, [
                { label: 'Confirm & Submit', action: () => processUserInput('confirm') },
                { label: 'Cancel', action: resetToMainMenu }
            ]);
            nextStep = 'awaiting_confirmation';
            break;

        case 'awaiting_confirmation':
            if (input === 'confirm') {
                const requestId = `REQ-${Date.now().toString().slice(-6)}`;
                const workflow = getWorkflows().find(wf => wf.id === updatedData.requestType);
                const requestToSave: UserRequest = {
                    id: requestId,
                    studentId: currentUser.email,
                    studentName: currentUser.name,
                    status: 'Pending',
                    createdAt: new Date().toISOString(),
                    updatedAt: new Date().toISOString(),
                    workflow: workflow ? workflow.steps.map(step => ({ role: step, status: 'Not Started' })) : [],
                    workflowHistory: [],
                    ...updatedData,
                    dates: updatedData.dateFrom && updatedData.dateTo ? { from: new Date(updatedData.dateFrom), to: new Date(updatedData.dateTo) } : undefined,
                };
                saveRequest(requestToSave);
                addBotMessage(`Success! Your request (${requestId}) has been submitted.`);
                setTimeout(resetToMainMenu, 2000);
            }
            nextStep = 'idle';
            break;
        
        default:
             // If not in a flow, try to find a main menu action
            const action = getMainMenu().actions?.find(a => a.label.toLowerCase().includes(input.toLowerCase()));
            if(action) {
                action.action();
            } else {
                 addBotMessage("I'm sorry, I didn't understand that. Please select an option from the menu.", getMainMenu().actions);
            }
            break;
    }

    setConversationState({ currentStep: nextStep, requestData: updatedData });
  };
  
  const checkRequestStatus = () => {
    if (!currentUser) return;
    const userRequests = getAllRequests().filter(r => r.studentId === currentUser.email);
    if (userRequests.length === 0) {
        addBotMessage("You haven't submitted any requests yet.", getMainMenu().actions);
    } else {
        const requestList = userRequests.map(r => `*   **${r.id}** (${r.requestType}): Status is **${r.status}**`).join('\n');
        addBotMessage(`Here are your current requests:\n\n${requestList}`, getMainMenu().actions);
    }
  };


  // --- Component Rendering ---

  useEffect(() => {
    if (scrollAreaRef.current) {
        const scrollEl = scrollAreaRef.current.querySelector("div");
        if(scrollEl) {
            scrollEl.scrollTo({ top: scrollEl.scrollHeight, behavior: "smooth" });
        }
    }
  }, [messages, isBotTyping]);
  
  const handleUserInput = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && userInput.trim()) {
      addUserMessage(userInput);
      setUserInput("");
    }
  };
  
  const handleSendClick = () => {
      if (userInput.trim()) {
        addUserMessage(userInput);
        setUserInput("");
      }
  }

  const ActionButtonHandler = ({ label, action, payload }: ActionButton & {payload?: any}) => {
    const handleClick = () => {
        addMessage({id: `user-action-${Date.now()}`, text: label, isUser: true});
        action(payload);
    }
    return (
        <Button variant="outline" size="sm" className="bg-background w-full justify-start text-left h-auto py-2" onClick={handleClick}>
            {label}
        </Button>
    )
  }

  const renderInputArea = () => {
    const currentMessage = messages[messages.length - 1];
    if (currentMessage?.input === 'date') {
        return (
             <Input
                type="date"
                onChange={(e) => handleDateInput(e.target.value)}
                className="bg-background focus:bg-white"
            />
        )
    }
    return (
        <div className="flex items-center gap-2">
            <Input
                value={userInput}
                onChange={(e) => setUserInput(e.target.value)}
                onKeyPress={handleUserInput}
                placeholder="Type your message..."
                className="bg-background focus:bg-white"
                disabled={isBotTyping}
            />
            <Button onClick={handleSendClick} size="icon" className="shrink-0" disabled={isBotTyping || !userInput.trim()}>
                <Send className="h-4 w-4" />
                <span className="sr-only">Send</span>
            </Button>
        </div>
    )
  }

  return (
    <>
      <Button
        className="fixed bottom-6 right-6 h-16 w-16 rounded-full shadow-lg z-50 bg-primary hover:bg-primary/90 transition-all duration-300 hover:scale-105 active:scale-100"
        size="icon"
        onClick={() => setIsOpen(true)}
      >
        <MessageSquare className="h-8 w-8" />
        <span className="sr-only">Open Internal Assistant</span>
      </Button>
      <Sheet open={isOpen} onOpenChange={setIsOpen}>
        <SheetContent className="flex flex-col w-full sm:max-w-md bg-background/95 backdrop-blur-sm p-0">
          <SheetHeader className="p-6 pb-4 border-b">
            <SheetTitle className="flex items-center gap-3 text-xl">
                <div className="p-2 bg-primary/20 rounded-full">
                    <Bot className="text-primary" />
                </div>
                 Internal Assistant
            </SheetTitle>
            <SheetDescription>
              Your personal assistant for all application tasks.
            </SheetDescription>
          </SheetHeader>
          <ScrollArea className="flex-1 px-4" ref={scrollAreaRef}>
              <div className="space-y-6 py-6">
                {messages.map((message, index) => (
                  <div key={message.id} 
                    className={cn(
                        "flex items-start gap-3 max-w-[85%] animate-in fade-in-25 slide-in-from-bottom-4 duration-300", 
                        message.isUser ? "ml-auto flex-row-reverse" : "mr-auto"
                    )}
                  >
                    <Avatar className={cn("h-8 w-8 shadow-sm shrink-0", message.isUser ? "bg-accent text-accent-foreground" : "bg-primary text-primary-foreground")}>
                        <AvatarFallback>{message.isUser ? <User size={18}/> : <Bot size={18}/>}</AvatarFallback>
                    </Avatar>
                    <div 
                        className={cn(
                            "rounded-2xl p-3 text-sm shadow-md", 
                             message.isUser ? "rounded-br-none bg-primary text-primary-foreground" : "rounded-bl-none bg-card text-card-foreground border"
                        )}
                    >
                      <div className="prose prose-sm dark:prose-invert prose-p:my-0 prose-ul:my-0 prose-li:my-0" dangerouslySetInnerHTML={{ __html: message.text.replace(/\n/g, '<br />').replace(/\* \*\*(.*?)\*\*/g, '<li><strong>$1</strong>').replace(/\*/g, '<li>') }} />
                       {message.actions && (
                            <div className="flex flex-col gap-2 mt-3">
                                {message.actions.map((action, i) => (
                                    <ActionButtonHandler key={i} {...action} />
                                ))}
                            </div>
                       )}
                    </div>
                  </div>
                ))}
                 {isBotTyping && (
                    <div className="flex items-start gap-3 mr-auto">
                        <Avatar className="h-8 w-8 shadow-sm shrink-0 bg-primary text-primary-foreground">
                            <AvatarFallback><Bot size={18}/></AvatarFallback>
                        </Avatar>
                        <div className="rounded-2xl p-3 text-sm shadow-md rounded-bl-none bg-card text-card-foreground border flex items-center gap-1">
                            <span className="h-2 w-2 rounded-full bg-muted-foreground animate-pulse delay-0"></span>
                            <span className="h-2 w-2 rounded-full bg-muted-foreground animate-pulse delay-200"></span>
                            <span className="h-2 w-2 rounded-full bg-muted-foreground animate-pulse delay-400"></span>
                        </div>
                    </div>
                 )}
              </div>
            </ScrollArea>
             <div className="px-6 py-4 border-t bg-background/70">
                {renderInputArea()}
            </div>
        </SheetContent>
      </Sheet>
    </>
  );
}
