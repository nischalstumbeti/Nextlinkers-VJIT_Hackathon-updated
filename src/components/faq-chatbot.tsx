
"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription } from "@/components/ui/sheet";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { MessageSquare, Send, Bot, User, HelpCircle, Sparkles } from "lucide-react";
import { cn } from "@/lib/utils";
import { getBranding, getFaqKnowledgeBase } from "@/lib/storage";
import type { FaqItem } from "@/lib/data";

interface Message {
  text: string;
  isUser: boolean;
}

const getBotResponse = (userInput: string, knowledgeBase: FaqItem[], universityName: string): string => {
    const lowerInput = userInput.toLowerCase().trim();

    // Look for an exact match first for higher accuracy
    const exactMatch = knowledgeBase.find(item => item.question.toLowerCase() === lowerInput);
    if (exactMatch) {
        return exactMatch.answer.replace('{universityName}', universityName);
    }
    
    // Then check for keywords
    for (const item of knowledgeBase) {
        if (item.keywords.some(keyword => lowerInput.includes(keyword.toLowerCase()))) {
            return item.answer.replace('{universityName}', universityName);
        }
    }

    return "I'm sorry, I don't have information about that. Please try asking a different question, or contact support if you need further assistance.";
};

export function FaqChatbot() {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const scrollAreaRef = useRef<HTMLDivElement>(null);
  const [universityName, setUniversityName] = useState("NetLink University");
  const [knowledgeBase, setKnowledgeBase] = useState<FaqItem[]>([]);
  const [predefinedQuestions, setPredefinedQuestions] = useState<string[]>([]);
  const [isClient, setIsClient] = useState(false);
  
  useEffect(() => {
    setIsClient(true);
  }, []);

  const initializeChat = useCallback(() => {
    if (!isClient) return;
    const branding = getBranding();
    const kb = getFaqKnowledgeBase();
    setUniversityName(branding.name);
    setKnowledgeBase(kb);
    setPredefinedQuestions(kb.map(item => item.question).slice(0, 5)); // Show top 5 questions
    setMessages([
      { text: `Welcome to ${branding.name}! I'm your virtual assistant. Ask me anything or pick a common question below.`, isUser: false }
    ]);
  }, [isClient]);
  
  useEffect(() => {
    if (isOpen && isClient) {
        initializeChat();
    }
  }, [isOpen, isClient, initializeChat]);

  useEffect(() => {
    if (scrollAreaRef.current) {
        scrollAreaRef.current.scrollTo({
            top: scrollAreaRef.current.scrollHeight,
            behavior: "smooth"
        });
    }
  }, [messages]);
  
  const sendMessage = (text: string) => {
    if (text.trim() === "" || !isClient) return;

    const userMessage: Message = { text, isUser: true };
    setMessages(prev => [...prev, userMessage]);
    
    setTimeout(() => {
        const botResponseText = getBotResponse(text, knowledgeBase, universityName);
        const botMessage: Message = { text: botResponseText, isUser: false };
        setMessages(prev => [...prev, botMessage]);
    }, 500); // Add a slight delay for a more natural feel
  }

  const handleSend = () => {
    sendMessage(input);
    setInput("");
  };

  const handlePredefinedQuestionClick = (question: string) => {
      sendMessage(question);
  }

  if (!isClient) {
    return null;
  }

  return (
    <>
      <Button
        className="fixed bottom-6 right-6 h-16 w-16 rounded-full shadow-lg z-50 animate-pulse bg-gradient-to-tr from-primary to-accent hover:scale-110 transition-transform duration-300"
        size="icon"
        onClick={() => setIsOpen(true)}
      >
        <Sparkles className="h-8 w-8" />
        <span className="sr-only">Open FAQ Chatbot</span>
      </Button>
      <Sheet open={isOpen} onOpenChange={setIsOpen}>
        <SheetContent className="flex flex-col w-full sm:max-w-md bg-gradient-to-br from-indigo-50/50 via-sky-50/50 to-purple-50/50 dark:from-indigo-950/80 dark:via-sky-950/80 dark:to-purple-950/80 backdrop-blur-xl">
          <SheetHeader>
            <SheetTitle className="flex items-center gap-3 text-xl">
                <div className="p-2 bg-primary/20 rounded-full">
                    <Bot className="text-primary" />
                </div>
                 FAQ Assistant
            </SheetTitle>
            <SheetDescription>
              Your friendly guide to {universityName}.
            </SheetDescription>
          </SheetHeader>
          <div className="flex-1 flex flex-col gap-4 py-4 overflow-hidden">
             <ScrollArea className="flex-1 pr-4 -mr-4" ref={scrollAreaRef}>
              <div className="space-y-6">
                {messages.map((message, index) => (
                  <div key={index} 
                    className={cn(
                        "flex items-start gap-3 max-w-[85%] animate-in fade-in-0 slide-in-from-bottom-4 duration-500", 
                        message.isUser ? "ml-auto flex-row-reverse" : "mr-auto"
                    )}
                  >
                    <Avatar className={cn("h-8 w-8 shadow-sm", message.isUser ? "bg-accent text-accent-foreground" : "bg-primary text-primary-foreground")}>
                        <AvatarFallback>{message.isUser ? <User size={18}/> : <Bot size={18}/>}</AvatarFallback>
                    </Avatar>
                    <div 
                        className={cn(
                            "rounded-2xl p-3 text-sm shadow-md", 
                             message.isUser ? "rounded-br-none bg-primary text-primary-foreground" : "rounded-bl-none bg-card text-card-foreground"
                        )}
                    >
                      {message.text}
                    </div>
                  </div>
                ))}
              </div>
            </ScrollArea>
             <div className="space-y-3 pt-4">
                <p className="text-sm font-semibold text-center text-muted-foreground">Common Questions</p>
                <div className="flex flex-col gap-2">
                    {predefinedQuestions.map((q, i) => (
                        <Button key={i} variant="outline" size="sm" onClick={() => handlePredefinedQuestionClick(q)} className="w-full justify-start text-left h-auto py-2 bg-background/70 hover:bg-background transition-all duration-200 group">
                            <HelpCircle className="mr-3 h-4 w-4 shrink-0 text-primary/80 transition-transform duration-300 group-hover:rotate-12" />
                            <span className="flex-1 whitespace-normal text-muted-foreground group-hover:text-foreground">{q}</span>
                        </Button>
                    ))}
                </div>
            </div>
          </div>
           <div className="flex items-center gap-2 mt-auto border-t pt-4">
              <Input
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && handleSend()}
                placeholder="Ask a question..."
                className="bg-background/80 focus:bg-background"
              />
              <Button onClick={handleSend} size="icon" className="shrink-0">
                <Send className="h-4 w-4" />
                <span className="sr-only">Send</span>
              </Button>
            </div>
        </SheetContent>
      </Sheet>
    </>
  );
}
