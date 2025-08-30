
"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription } from "@/components/ui/sheet";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { MessageSquare, Send, Bot, User, HelpCircle } from "lucide-react";
import { cn } from "@/lib/utils";
import { getBranding, getFaqKnowledgeBase, getUserByEmail } from "@/lib/storage";
import type { FaqItem, User as UserType } from "@/lib/data";

interface Message {
  id: string;
  text: string;
  isUser: boolean;
}

const getBotResponse = (userInput: string, knowledgeBase: FaqItem[], universityName: string): string => {
    const lowerInput = userInput.toLowerCase().trim();

    // 1. Check for greetings
    const greetings = ['hello', 'hi', 'hey', 'good morning', 'good afternoon'];
    if (greetings.some(greeting => lowerInput.startsWith(greeting))) {
        return `Hello! How can I assist you with ${universityName} services today?`;
    }

    // 2. Check for an exact question match (case-insensitive)
    const exactMatch = knowledgeBase.find(item => item.question.toLowerCase() === lowerInput);
    if (exactMatch) {
        return exactMatch.answer.replace('{universityName}', universityName);
    }
    
    // 3. Check for keyword matches
    for (const item of knowledgeBase) {
        if (item.keywords.some(keyword => lowerInput.includes(keyword.toLowerCase()))) {
            return item.answer.replace('{universityName}', universityName);
        }
    }

    // 4. Default response
    return "I'm sorry, I don't have information about that. Please try rephrasing your question or contact support for further assistance.";
};

export function InternalChatbot() {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [isBotTyping, setIsBotTyping] = useState(false);
  const scrollAreaRef = useRef<HTMLDivElement>(null);
  const [universityName, setUniversityName] = useState("NetLink University");
  const [knowledgeBase, setKnowledgeBase] = useState<FaqItem[]>([]);
  const [currentUser, setCurrentUser] = useState<UserType | null>(null);

  useEffect(() => {
    const branding = getBranding();
    const kb = getFaqKnowledgeBase();
    const email = localStorage.getItem("userEmail");
    setUniversityName(branding.name);
    setKnowledgeBase(kb);
    if(email) {
        setCurrentUser(getUserByEmail(email));
    }
  }, []);

  const initializeChat = useCallback(() => {
    if(messages.length === 0) {
        setMessages([
          { id: `bot-${Date.now()}`, text: `Hi ${currentUser?.name || 'there'}! I'm your internal assistant. How can I help you today?`, isUser: false }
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
  
  const handleSend = () => {
    if (input.trim() === "") return;

    const userMessage: Message = { id: `user-${Date.now()}`, text: input, isUser: true };
    setMessages(prev => [...prev, userMessage]);
    
    setIsBotTyping(true);
    const currentInput = input;
    setInput("");

    setTimeout(() => {
      const botResponseText = getBotResponse(currentInput, knowledgeBase, universityName);
      const botMessageId = `bot-${Date.now()}`;
      
      setMessages(prev => [...prev, { id: botMessageId, text: "", isUser: false }]);

      let charIndex = 0;
      const typingInterval = setInterval(() => {
          if(charIndex < botResponseText.length) {
              setMessages(prev => prev.map(msg => 
                  msg.id === botMessageId ? {...msg, text: botResponseText.substring(0, charIndex + 1)} : msg
              ));
              charIndex++;
          } else {
              clearInterval(typingInterval);
              setIsBotTyping(false);
          }
      }, 20);
    }, 500);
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
              Ask me questions about services or your requests.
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
                    style={{animationDelay: `${index * 50}ms`}}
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
                      {message.text}
                       {isBotTyping && !message.isUser && index === messages.length - 1 && (
                        <span className="inline-block w-1 h-4 bg-foreground/70 ml-1 animate-pulse" />
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </ScrollArea>
             <div className="px-6 py-4 border-t bg-background/70">
                <div className="flex items-center gap-2">
                  <Input
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    onKeyPress={(e) => e.key === 'Enter' && handleSend()}
                    placeholder="Ask a question..."
                    className="bg-background focus:bg-white"
                    disabled={isBotTyping}
                  />
                  <Button onClick={() => handleSend()} size="icon" className="shrink-0" disabled={isBotTyping || !input.trim()}>
                    <Send className="h-4 w-4" />
                    <span className="sr-only">Send</span>
                  </Button>
                </div>
            </div>
        </SheetContent>
      </Sheet>
    </>
  );
}
