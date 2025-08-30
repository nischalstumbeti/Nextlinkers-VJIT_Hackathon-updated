
"use client";

import { useState, useRef, useEffect, useCallback, FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription } from "@/components/ui/sheet";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Send, Bot, User, HelpCircle, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { getBranding, getUserByEmail, getAllRequests } from "@/lib/storage";
import type { User as UserType } from "@/lib/data";
import { chatWithInternalAssistant } from "@/ai/flows/internal-assistant-flow";
import ReactMarkdown from 'react-markdown';

interface Message {
  id: string;
  text: string;
  isUser: boolean;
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
        setMessages([
          { id: `bot-${Date.now()}`, text: `Hi ${currentUser?.name || 'there'}! I'm your internal assistant. I can help you check the status of your requests or explain approval workflows. How can I help?`, isUser: false }
        ]);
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
  
  const handleSend = async (e: FormEvent) => {
    e.preventDefault();
    if (input.trim() === "" || !currentUser) return;

    const userMessage: Message = { id: `user-${Date.now()}`, text: input, isUser: true };
    setMessages(prev => [...prev, userMessage]);
    
    const currentInput = input;
    setInput("");
    setIsBotTyping(true);

    try {
      const botResponse = await chatWithInternalAssistant({
          message: currentInput,
          userEmail: currentUser.email,
          userName: currentUser.name,
      });

      const botMessage: Message = { id: `bot-${Date.now()}`, text: botResponse.response, isUser: false };
      setMessages(prev => [...prev, botMessage]);

    } catch (error) {
       const errorMessage: Message = { id: `bot-${Date.now()}`, text: "Sorry, I encountered an error. Please try again.", isUser: false };
       setMessages(prev => [...prev, errorMessage]);
       console.error("Chatbot Error:", error);
    } finally {
        setIsBotTyping(false);
    }
  };

  return (
    <>
      <Button
        className="fixed bottom-6 right-6 h-16 w-16 rounded-full shadow-lg z-50 bg-primary hover:bg-primary/90 transition-all duration-300 hover:scale-105 active:scale-100"
        size="icon"
        onClick={() => setIsOpen(true)}
      >
        <HelpCircle className="h-8 w-8" />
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
              Your AI-powered guide for {universityName}.
            </SheetDescription>
          </SheetHeader>
          <ScrollArea className="flex-1 px-4" ref={scrollAreaRef}>
              <div className="space-y-6 py-6">
                {messages.map((message, index) => (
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
                      <ReactMarkdown>{message.text}</ReactMarkdown>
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
                    placeholder="Ask about your requests..."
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
