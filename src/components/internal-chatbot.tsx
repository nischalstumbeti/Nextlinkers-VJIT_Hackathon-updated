
"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription } from "@/components/ui/sheet";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { MessageSquare, Send, Bot, User, HelpCircle, Sparkles, X, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { getBranding, getUserByEmail, getAllStudents, getFacultyMappings, getStaffByEmail, saveNotification } from "@/lib/storage";
import type { User as UserType, Student, Staff, StudentProfile } from "@/lib/data";
import { Card, CardContent, CardHeader } from "./ui/card";
import { chatWithInternalAssistant } from "@/ai/flows/internal-assistant-flow";
import ReactMarkdown from 'react-markdown';
import Link from "next/link";
import { useToast } from "@/hooks/use-toast";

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
  const [isClient, setIsClient] = useState(false);

  useEffect(() => {
    setIsClient(true);
    const branding = getBranding();
    setUniversityName(branding.name);
    const userEmail = localStorage.getItem("userEmail");
    if (userEmail) {
      setCurrentUser(getUserByEmail(userEmail));
    }
  }, []);

  const initializeChat = useCallback(() => {
    if (messages.length === 0) {
      setMessages([
        { id: `bot-${Date.now()}`, text: `Hello ${currentUser?.name}! I'm your internal assistant. How can I help you today? You can ask about your requests, workflows, or other university services.`, isUser: false }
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
  
  const handleSend = async (textOverride?: string) => {
    const textToSend = textOverride || input;
    if (textToSend.trim() === "" || !isClient || !currentUser) return;

    const userMessage: Message = { id: `user-${Date.now()}`, text: textToSend, isUser: true };
    setMessages(prev => [...prev, userMessage]);
    
    setIsBotTyping(true);
    setInput("");

    try {
      const history = messages.map(msg => ({
        role: msg.isUser ? 'user' : 'model',
        parts: [{ text: msg.text }],
      }));

      const botResponseText = await chatWithInternalAssistant({
        userId: currentUser.email,
        message: textToSend,
        history,
      });

      const botMessage: Message = { id: `bot-${Date.now()}`, text: botResponseText, isUser: false };
      setMessages(prev => [...prev, botMessage]);
    } catch (error) {
      console.error("Chatbot Error:", error);
      const errorMessage: Message = { id: `bot-error-${Date.now()}`, text: "I'm sorry, I encountered an error. Please try again later.", isUser: false };
      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setIsBotTyping(false);
    }
  };

  if (!isClient) {
    return null;
  }

  return (
    <>
      <Button
        className="fixed bottom-6 right-6 h-16 w-16 rounded-full shadow-lg z-50 bg-primary hover:bg-primary/90 transition-all duration-300 hover:scale-105 active:scale-100"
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
              Your personal guide to {universityName}.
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
                      <ReactMarkdown
                        components={{
                          a: ({node, ...props}) => <Link {...props} href={props.href || ''} className="text-primary underline hover:text-primary/80" />,
                          p: ({node, ...props}) => <p {...props} className="m-0" />
                        }}
                      >
                        {message.text}
                      </ReactMarkdown>
                    </div>
                  </div>
                ))}
                {isBotTyping && (
                  <div className="flex items-start gap-3 mr-auto">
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
