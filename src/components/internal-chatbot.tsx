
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
import { useRouter } from "next/navigation";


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
  const router = useRouter();


  useEffect(() => {
    const branding = getBranding();
    const email = localStorage.getItem("userEmail");
    setUniversityName(branding.name);
    if(email) {
        setCurrentUser(getUserByEmail(email));
    }
  }, []);

  const getMainMenu = (): Message => {
    return {
        id: `bot-main-menu-${Date.now()}`,
        text: `Hi ${currentUser?.name || 'there'}! I'm your internal assistant. How can I help you today?`, 
        isUser: false,
        actions: [
            { label: "New Service Request", action: "nav_requests/new" },
            { label: "Check My Request Status", action: "check_status" },
            { label: "My Notifications", action: "nav_notifications" },
            { label: "Submit Feedback", action: "nav_feedback" },
            { label: "Lodge a Grievance", action: "nav_grievance" },
            { label: "Confidential Report", action: "nav_grievance/report" },
            { label: "Exit", action: "exit" },
        ]
    };
  }

  const initializeChat = useCallback(() => {
    if(messages.length === 0) {
        setMessages([getMainMenu()]);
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

    if (lowerInput === 'exit') {
        setIsOpen(false);
        return { id: `bot-${Date.now()}`, text: "Goodbye! Feel free to open the chat again if you need help.", isUser: false };
    }

    if (lowerInput.startsWith('nav_')) {
        const path = lowerInput.replace('nav_', '');
        router.push(`/${path}`);
        return { id: `bot-${Date.now()}`, text: `Navigating you to the ${path.split('/')[0]} page...`, isUser: false, actions: getMainMenu().actions };
    }
      
    if (lowerInput === "check_status") {
        const userRequests = getAllRequests().filter(r => r.studentId === currentUser?.email);
        if (userRequests.length === 0) {
            return { id: `bot-${Date.now()}`, text: "You have not submitted any requests yet.", isUser: false, actions: getMainMenu().actions };
        }
        const requestList = userRequests.map(r => `*   **${r.id}** (${r.requestType}): Status is **${r.status}** - Submitted on ${format(new Date(r.createdAt), "LLL dd, y")}`).join('\\n');
        return { id: `bot-${Date.now()}`, text: `Here are your current requests:\\n\\n${requestList}`, isUser: false, actions: getMainMenu().actions };
    }
      
    if (lowerInput === 'main_menu') {
        return getMainMenu();
    }

    return { id: `bot-${Date.now()}`, text: "I'm sorry, I didn't understand that. Please choose one of the options.", isUser: false, actions: getMainMenu().actions };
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

  const ActionButtonHandler = ({ label, action }: ActionButton) => {
    let finalLabel = label;
    if (action.startsWith("nav_")) {
        const path = action.split("_")[1];
        if (path === "requests/new") finalLabel = "New Service Request";
        else if (path === "notifications") finalLabel = "My Notifications";
        else if (path === "feedback") finalLabel = "Submit Feedback";
        else if (path === "grievance") finalLabel = "Lodge a Grievance";
        else if (path === "grievance/report") finalLabel = "Confidential Report";
    }

    return (
        <Button variant="outline" size="sm" className="bg-background/80 w-full justify-start text-left" onClick={() => handleSend(action)}>
            {finalLabel}
        </Button>
    )
  }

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
                                    <ActionButtonHandler key={i} {...action} />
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
                    placeholder="Type a message or use the buttons..."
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
