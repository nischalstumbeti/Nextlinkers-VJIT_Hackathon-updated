
"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription } from "@/components/ui/sheet";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Bot, User, Send, Sparkles, Wand2 } from "lucide-react";
import { cn } from "@/lib/utils";
import type { User as UserType } from "@/lib/data";
import { chatWithInternalAssistant } from "@/ai/flows/internal-assistant-flow";
import Link from 'next/link';

interface Message {
  id: string;
  text: string;
  isUser: boolean;
}

// A simple markdown to React component converter
const MarkdownContent = ({ content }: { content: string }) => {
    const parts = content.split(/(\[.*?\]\(.*?\))/g);
    return (
        <>
            {parts.map((part, index) => {
                const match = part.match(/\[(.*?)\]\((.*?)\)/);
                if (match) {
                    const [, text, href] = match;
                    return <Link key={index} href={href} className="text-primary underline hover:text-primary/80">{text}</Link>;
                }
                return part;
            })}
        </>
    );
};

export function InternalChatbot({ user }: { user: UserType }) {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [isBotTyping, setIsBotTyping] = useState(false);
  const scrollAreaRef = useRef<HTMLDivElement>(null);

  const initializeChat = useCallback(() => {
    if(messages.length === 0) {
        setMessages([
          { id: `bot-${Date.now()}`, text: `Hi ${user.name}! I'm your personal assistant. How can I help you today? You can ask me things like "What's the status of my requests?" or "How does the leave approval process work?"`, isUser: false }
        ]);
    }
  }, [messages.length, user.name]);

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
  
  const handleSend = async () => {
    if (input.trim() === "") return;

    const userMessage: Message = { id: `user-${Date.now()}`, text: input, isUser: true };
    setMessages(prev => [...prev, userMessage]);
    
    setIsBotTyping(true);
    setInput("");

    // Create chat history for the AI model
    const history = messages.map(msg => ({
        role: msg.isUser ? 'user' : 'model',
        parts: [{ text: msg.text }],
    }));

    try {
      const botResponseText = await chatWithInternalAssistant({ 
          userId: user.email, 
          message: input, 
          history: history 
      });

      setMessages(prev => [...prev, { id: `bot-${Date.now()}`, text: botResponseText, isUser: false }]);
    } catch(e) {
        console.error(e);
        setMessages(prev => [...prev, { id: `bot-${Date.now()}`, text: "Sorry, I encountered an error. Please try again later.", isUser: false }]);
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
        <Wand2 className="h-8 w-8" />
        <span className="sr-only">Open Internal Assistant</span>
      </Button>
      <Sheet open={isOpen} onOpenChange={setIsOpen}>
        <SheetContent className="flex flex-col w-full sm:max-w-md bg-background/95 backdrop-blur-sm p-0">
          <SheetHeader className="p-6 pb-4 border-b">
            <SheetTitle className="flex items-center gap-3 text-xl">
                <div className="p-2 bg-primary/20 rounded-full">
                    <Sparkles className="text-primary" />
                </div>
                 Internal Assistant
            </SheetTitle>
            <SheetDescription>
              Your AI-powered helper for service requests.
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
                      <MarkdownContent content={message.text} />
                    </div>
                  </div>
                ))}
                 {isBotTyping && (
                    <div className="flex items-start gap-3 mr-auto animate-in fade-in duration-300">
                        <Avatar className="h-8 w-8 shadow-sm shrink-0 bg-primary text-primary-foreground">
                            <AvatarFallback><Bot size={18}/></AvatarFallback>
                        </Avatar>
                        <div className="rounded-2xl p-3 text-sm shadow-md rounded-bl-none bg-card text-card-foreground border">
                           <div className="flex items-center gap-2">
                                <span className="h-2 w-2 rounded-full bg-muted-foreground animate-pulse delay-0"></span>
                                <span className="h-2 w-2 rounded-full bg-muted-foreground animate-pulse delay-150"></span>
                                <span className="h-2 w-2 rounded-full bg-muted-foreground animate-pulse delay-300"></span>
                            </div>
                        </div>
                    </div>
                )}
              </div>
            </ScrollArea>
             <div className="px-6 py-4 border-t bg-background/70">
                <div className="flex items-center gap-2">
                  <Input
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    onKeyPress={(e) => e.key === 'Enter' && handleSend()}
                    placeholder="Ask about your requests..."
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
