
"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription } from "@/components/ui/sheet";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { MessageSquare, Send, Bot, User, HelpCircle } from "lucide-react";
import { cn } from "@/lib/utils";
import { getBranding, getFaqKnowledgeBase } from "@/lib/storage";
import type { FaqItem } from "@/lib/data";

interface Message {
  text: string;
  isUser: boolean;
}

const getBotResponse = (userInput: string, knowledgeBase: FaqItem[], universityName: string): string => {
    const lowerInput = userInput.toLowerCase();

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
    setPredefinedQuestions(kb.map(item => item.question));
    setMessages([
      { text: `Hello! I'm the FAQ bot for ${branding.name}. How can I help? You can ask a question or choose from the options below.`, isUser: false }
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
    const botResponseText = getBotResponse(text, knowledgeBase, universityName);
    const botMessage: Message = { text: botResponseText, isUser: false };
    
    setMessages(prev => [...prev, userMessage, botMessage]);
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
        className="fixed bottom-6 right-6 h-14 w-14 rounded-full shadow-lg z-50"
        size="icon"
        onClick={() => setIsOpen(true)}
      >
        <MessageSquare className="h-7 w-7" />
        <span className="sr-only">Open FAQ Chatbot</span>
      </Button>
      <Sheet open={isOpen} onOpenChange={setIsOpen}>
        <SheetContent className="flex flex-col">
          <SheetHeader>
            <SheetTitle className="flex items-center gap-2">
                <Bot /> FAQ Chatbot
            </SheetTitle>
            <SheetDescription>
              Ask me anything about {universityName}.
            </SheetDescription>
          </SheetHeader>
          <div className="flex-1 flex flex-col gap-4 py-4 overflow-hidden">
             <ScrollArea className="flex-1 pr-4" ref={scrollAreaRef}>
              <div className="space-y-4">
                {messages.map((message, index) => (
                  <div key={index} className={cn("flex items-start gap-3", message.isUser ? "justify-end" : "")}>
                    {!message.isUser && (
                      <Avatar className="h-8 w-8 bg-primary text-primary-foreground">
                        <AvatarFallback><Bot size={20}/></AvatarFallback>
                      </Avatar>
                    )}
                    <div className={cn("max-w-xs rounded-lg p-3 text-sm", message.isUser ? "bg-primary text-primary-foreground" : "bg-muted")}>
                      {message.text}
                    </div>
                     {message.isUser && (
                      <Avatar className="h-8 w-8">
                         <AvatarFallback><User size={20}/></AvatarFallback>
                      </Avatar>
                    )}
                  </div>
                ))}
              </div>
            </ScrollArea>
             <div className="space-y-2 pt-2 border-t">
                <p className="text-sm font-medium text-muted-foreground">Or choose a common question:</p>
                <ScrollArea className="h-48 pr-4">
                    <div className="flex flex-col gap-2">
                        {predefinedQuestions.map((q, i) => (
                            <Button key={i} variant="outline" size="sm" onClick={() => handlePredefinedQuestionClick(q)} className="w-full justify-start text-left h-auto py-2">
                                <HelpCircle className="mr-2 h-4 w-4 shrink-0" />
                                <span className="flex-1 whitespace-normal">{q}</span>
                            </Button>
                        ))}
                    </div>
                </ScrollArea>
            </div>
          </div>
           <div className="flex items-center gap-2 mt-auto border-t pt-4">
              <Input
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && handleSend()}
                placeholder="Type your question..."
              />
              <Button onClick={handleSend}>
                <Send className="h-4 w-4" />
                <span className="sr-only">Send</span>
              </Button>
            </div>
        </SheetContent>
      </Sheet>
    </>
  );
}
