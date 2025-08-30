
"use client";

import { useState, useRef, useEffect, useCallback, FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription } from "@/components/ui/sheet";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Send, Bot, User, MessageSquare } from "lucide-react";
import { cn } from "@/lib/utils";
import { getBranding, getUserByEmail, getAllRequests } from "@/lib/storage";
import type { User as UserType, UserRequest } from "@/lib/data";
import { format } from "date-fns";
import { useRouter } from "next/navigation";
import { useToast } from "@/hooks/use-toast";


interface Message {
  id: string;
  text: string;
  isUser: boolean;
  actions?: ActionButton[];
}

interface ActionButton {
    label: string;
    action: () => void;
}

export function InternalChatbot() {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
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

  const getMainMenu = useCallback((): Message => {
    return {
        id: `bot-main-menu-${Date.now()}`,
        text: `Hi ${currentUser?.name || 'there'}! I'm your internal assistant. How can I help you today?`, 
        isUser: false,
        actions: [
            { label: "Create a New Service Request", action: () => router.push('/requests/new') },
            { label: "Check My Request Status", action: () => {
                const userRequests = getAllRequests().filter(r => r.studentId === currentUser?.email);
                if (userRequests.length === 0) {
                    addBotMessage({ id: `bot-${Date.now()}`, text: "You have not submitted any requests yet.", isUser: false });
                } else {
                    const requestList = userRequests.map(r => `*   **${r.id}** (${r.requestType}): Status is **${r.status}** - Submitted on ${format(new Date(r.createdAt), "LLL dd, y")}`).join('\n');
                    addBotMessage({ id: `bot-${Date.now()}`, text: `Here are your current requests:\n\n${requestList}`, isUser: false });
                }
            }},
            { label: "View Notifications", action: () => router.push('/notifications') },
            { label: "Submit Feedback", action: () => router.push('/feedback') },
            { label: "Lodge a Grievance", action: () => router.push('/grievance') },
        ]
    };
  }, [currentUser, router]);

  const addBotMessage = (message: Message) => {
      setMessages(prev => [...prev, message]);
  }

  const initializeChat = useCallback(() => {
    if(messages.length === 0) {
        addBotMessage(getMainMenu());
    }
  }, [messages.length, getMainMenu]);


  useEffect(() => {
    if (isOpen) {
      initializeChat();
    } else {
      // Reset state when sheet closes
      setMessages([]);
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
  }, [messages]);
  

  const ActionButtonHandler = ({ label, action }: ActionButton) => {
    return (
        <Button variant="outline" size="sm" className="bg-background w-full justify-start text-left" onClick={action}>
            {label}
        </Button>
    )
  }

  return (
    <>
      <Button
        className="fixed bottom-6 right-24 h-14 w-14 rounded-full shadow-lg z-50"
        size="icon"
        onClick={() => setIsOpen(true)}
      >
        <MessageSquare className="h-7 w-7" />
        <span className="sr-only">Open Internal Assistant</span>
      </Button>
      <Sheet open={isOpen} onOpenChange={setIsOpen}>
        <SheetContent className="flex flex-col w-full sm:max-w-sm bg-background p-0">
          <SheetHeader className="p-4 border-b">
            <SheetTitle className="flex items-center gap-2">
                 <Bot /> Internal Assistant
            </SheetTitle>
          </SheetHeader>
          <ScrollArea className="flex-1 px-4" ref={scrollAreaRef}>
              <div className="space-y-4 py-4">
                {messages.map((message, index) => (
                  <div key={message.id} 
                    className={cn(
                        "flex items-start gap-3 max-w-[90%]", 
                        message.isUser ? "ml-auto flex-row-reverse" : "mr-auto"
                    )}
                  >
                    <Avatar className={cn("h-8 w-8 shrink-0", message.isUser ? "bg-accent text-accent-foreground" : "bg-primary text-primary-foreground")}>
                        <AvatarFallback>{message.isUser ? <User size={18}/> : <Bot size={18}/>}</AvatarFallback>
                    </Avatar>
                    <div 
                        className={cn(
                            "rounded-lg p-3 text-sm", 
                             message.isUser ? "rounded-br-none bg-primary text-primary-foreground" : "rounded-bl-none bg-muted"
                        )}
                    >
                      <div className="prose prose-sm dark:prose-invert prose-p:my-0 prose-ul:my-0 prose-li:my-0" dangerouslySetInnerHTML={{ __html: message.text.replace(/\n/g, '<br />') }} />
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
              </div>
            </ScrollArea>
        </SheetContent>
      </Sheet>
    </>
  );
}
