
"use client";

import { useState, useRef, useEffect, useCallback, FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription } from "@/components/ui/sheet";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Send, Bot, User, HelpCircle, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { getBranding, getUserByEmail, getAllRequests, getWorkflows } from "@/lib/storage";
import type { User as UserType, UserRequest } from "@/lib/data";
import { format } from "date-fns";

interface Message {
  id: string;
  text: string;
  isUser: boolean;
  actions?: ActionButton[];
}

interface ActionButton {
    label: string;
    action: string;
}

export function InternalChatbot() {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [isBotTyping, setIsBotTyping] = useState(false);
  const scrollAreaRef = useRef<HTMLDivElement>(null);
  const [universityName, setUniversityName] = useState("NetLink University");
  const [currentUser, setCurrentUser] = useState<UserType | null>(null);

  useEffect(() => {
    const branding = getBranding();
    const email = localStorage.getItem("userEmail");
    setUniversityName(branding.name);
    if(email) {
        setCurrentUser(getUserByEmail(email));
    }
  }, []);

  const initializeChat = useCallback(() => {
    if(messages.length === 0) {
        const welcomeMessage: Message = { 
            id: `bot-${Date.now()}`, 
            text: `Hi ${currentUser?.name || 'there'}! I'm your internal assistant. How can I help you today?`, 
            isUser: false,
            actions: [
                { label: "Check my request status", action: "1" },
                { label: "Explain a workflow", action: "2" },
                { label: "Exit", action: "exit" },
            ]
        };
        setMessages([welcomeMessage]);
    }
  }, [messages.length, currentUser]);


  useEffect(() => {
    if (isOpen) {
      initializeChat();
    }
  }, [isOpen, initializeChat]);

  useEffect(() => {
    if (scrollAreaRef.current) {
        const scrollEl = scrollAreaRef.current.querySelector("div");
        if(scrollEl) {
            scrollEl.scrollTo({
                top: scrollEl.scrollHeight,
                behavior: "smooth"
            });
        }
    }
  }, [messages, isBotTyping]);
  
  const getBotResponse = (userInput: string): Message => {
    const lowerInput = userInput.toLowerCase().trim();

    if (lowerInput === "hi" || lowerInput === "hello") {
      return { id: `bot-${Date.now()}`, text: `Hello ${currentUser?.name}! How can I assist you?`, isUser: false, actions: [ { label: "Check my request status", action: "1" }, { label: "Explain a workflow", action: "2" }, { label: "Exit", action: "exit" }] };
    }
      
    if (lowerInput === "1" || lowerInput.includes("request status")) {
        const userRequests = getAllRequests().filter(r => r.studentId === currentUser?.email);
        if (userRequests.length === 0) {
            return { id: `bot-${Date.now()}`, text: "You have not submitted any requests yet.", isUser: false, actions: [{ label: "Explain a workflow", action: "2" }, { label: "Exit", action: "exit" }] };
        }
        const requestList = userRequests.map(r => `*   **${r.id}** (${r.requestType}): Status is **${r.status}** - Submitted on ${format(new Date(r.createdAt), "LLL dd, y")}`).join('\\n');
        return { id: `bot-${Date.now()}`, text: `Here are your current requests:\\n\\n${requestList}`, isUser: false, actions: [{ label: "Explain another workflow", action: "2" }, { label: "Exit", action: "exit" }] };
    }
      
    if (lowerInput === "2" || lowerInput.includes("workflow")) {
        const workflows = getWorkflows();
        const workflowActions = workflows.map((wf, index) => ({
            label: `Workflow for: ${wf.title}`,
            action: `workflow_${wf.id}`
        }));
        workflowActions.push({ label: "Go Back", action: "main_menu" });
        return { id: `bot-${Date.now()}`, text: "Which workflow would you like to know more about?", isUser: false, actions: workflowActions };
    }

    if (lowerInput.startsWith('workflow_')) {
        const workflowId = lowerInput.replace('workflow_', '');
        const workflow = getWorkflows().find(wf => wf.id === workflowId);
        if (workflow) {
            return { id: `bot-${Date.now()}`, text: `The workflow for a "${workflow.title}" is:\\n\\n${workflow.steps.join(' → ')}\\n\\nThe estimated time (SLA) for completion is ${workflow.sla} days.`, isUser: false, actions: [ { label: "Check my request status", action: "1" }, { label: "Explain another workflow", action: "2" }, { label: "Exit", action: "exit" }]};
        }
    }
    
    if (lowerInput === 'main_menu') {
        return { id: `bot-${Date.now()}`, text: "How else can I help you?", isUser: false, actions: [ { label: "Check my request status", action: "1" }, { label: "Explain a workflow", action: "2" }, { label: "Exit", action: "exit" }] };
    }

    if (lowerInput === 'exit') {
        setIsOpen(false);
        return { id: `bot-${Date.now()}`, text: "Goodbye! Feel free to open the chat again if you need help.", isUser: false };
    }

    return { id: `bot-${Date.now()}`, text: "I'm sorry, I didn't understand that. Please choose one of the options.", isUser: false, actions: [ { label: "Check my request status", action: "1" }, { label: "Explain a workflow", action: "2" }, { label: "Exit", action: "exit" }] };
  }

  const handleSend = (e: FormEvent | string) => {
    let textToSend: string;
    if (typeof e === 'string') {
        textToSend = e;
    } else {
        e.preventDefault();
        textToSend = input;
    }
    
    if (textToSend.trim() === "" || !currentUser) return;
    
    if (textToSend.toLowerCase() === 'exit') {
        setIsOpen(false);
        return;
    }

    const userMessage: Message = { id: `user-${Date.now()}`, text: textToSend, isUser: true };
    setMessages(prev => [...prev, userMessage]);
    
    setInput("");
    setIsBotTyping(true);

    setTimeout(() => {
      const botResponse = getBotResponse(textToSend);
      setMessages(prev => [...prev, botResponse]);
      setIsBotTyping(false);
    }, 500);
  };

  return (
    <>
      <Button
        className="fixed bottom-6 right-24 h-16 w-16 rounded-full shadow-lg z-50 bg-primary hover:bg-primary/90 transition-all duration-300 hover:scale-105 active:scale-100"
        size="icon"
        onClick={() => setIsOpen(true)}
      >
        <Bot className="h-8 w-8" />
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
              Your guide for {universityName}.
            </SheetDescription>
          </SheetHeader>
          <ScrollArea className="flex-1 px-4" ref={scrollAreaRef}>
              <div className="space-y-6 py-6">
                {messages.map((message) => (
                  <div key={message.id} 
                    className={cn(
                        "flex items-start gap-3 max-w-[85%]", 
                        message.isUser ? "ml-auto flex-row-reverse" : "mr-auto"
                    )}
                  >
                    <Avatar className={cn("h-8 w-8 shadow-sm shrink-0", message.isUser ? "bg-accent text-accent-foreground" : "bg-primary text-primary-foreground")}>
                        <AvatarFallback>{message.isUser ? <User size={18}/> : <Bot size={18}/>}</AvatarFallback>
                    </Avatar>
                    <div 
                        className={cn(
                            "rounded-2xl p-3 text-sm shadow-md prose prose-sm dark:prose-invert prose-p:my-0 prose-ul:my-0 prose-li:my-0", 
                             message.isUser ? "rounded-br-none bg-primary text-primary-foreground" : "rounded-bl-none bg-card text-card-foreground border"
                        )}
                    >
                      <div dangerouslySetInnerHTML={{ __html: message.text.replace(/\\n/g, '<br />') }} />
                       {message.actions && (
                            <div className="flex flex-col gap-2 mt-3">
                                {message.actions.map((action, i) => (
                                    <Button key={i} variant="outline" size="sm" className="bg-background/80" onClick={() => handleSend(action.action)}>
                                        {action.label}
                                    </Button>
                                ))}
                            </div>
                       )}
                    </div>
                  </div>
                ))}
                {isBotTyping && (
                     <div className="flex items-start gap-3 max-w-[85%] mr-auto">
                        <Avatar className="h-8 w-8 shadow-sm shrink-0 bg-primary text-primary-foreground">
                            <AvatarFallback><Bot size={18}/></AvatarFallback>
                        </Avatar>
                        <div className="rounded-2xl p-3 text-sm shadow-md rounded-bl-none bg-card text-card-foreground border flex items-center gap-2">
                          <Loader2 className="h-4 w-4 animate-spin" />
                          <span>Thinking...</span>
                        </div>
                    </div>
                )}
              </div>
            </ScrollArea>
             <div className="px-6 py-4 border-t bg-background/70">
                <form onSubmit={handleSend} className="flex items-center gap-2">
                  <Input
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    placeholder="Ask a question or type a number..."
                    className="bg-background focus:bg-white"
                    disabled={isBotTyping}
                  />
                  <Button type="submit" size="icon" className="shrink-0" disabled={isBotTyping || !input.trim()}>
                    <Send className="h-4 w-4" />
                    <span className="sr-only">Send</span>
                  </Button>
                </form>
            </div>
        </SheetContent>
      </Sheet>
    </>
  );
}
