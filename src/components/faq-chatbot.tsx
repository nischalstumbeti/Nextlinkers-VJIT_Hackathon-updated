
"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription } from "@/components/ui/sheet";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { MessageSquare, Send, Bot, User, HelpCircle } from "lucide-react";
import { cn } from "@/lib/utils";
import { getBranding } from "@/lib/storage";

interface Message {
  text: string;
  isUser: boolean;
}

const getBotResponse = (userInput: string, universityName: string): string => {
    const lowerInput = userInput.toLowerCase();

    // Keywords and their corresponding answers
    const faqMap: { keywords: string[], answer: string }[] = [
        {
            keywords: ["hello", "hi", "hey"],
            answer: `Hello! I'm the FAQ bot for ${universityName}. How can I assist you today? You can ask me about logging in, submitting requests, or other features.`
        },
        {
            keywords: ["login", "log in", "signin", "sign in"],
            answer: "On the login page, you can select your user profile from the dropdown list. This is a simplified login for this prototype version of the application. In a real application, you would use a username and password."
        },
        {
            keywords: ["request", "submit", "apply", "leave", "bonafide"],
            answer: `After logging in, go to "Service Requests" > "New Request". Fill out the form for the type of request you need (like leave, bonafide certificates, etc.). You can even use an AI assistant to help you proofread it before submitting.`
        },
        {
            keywords: ["track", "status"],
            answer: `You can track the status of your submissions by navigating to "Service Requests" > "My Requests" after you log in.`
        },
        {
            keywords: ["password", "reset"],
            answer: `You can change your password by logging in and going to the "Profile" page. You'll find a "Change Password" button there.`
        },
        {
            keywords: ["grades", "marks"],
            answer: "Grades and mark sheets are not available in this portal. Please check the official university website for academic results."
        },
        {
            keywords: ["security", "history", "unauthorized", "incident"],
            answer: `You can view your recent login activity on the "Login History" page. If you see a login attempt you don't recognize, you can click the "Investigate" button and then "Report this Log" to create a security incident.`
        },
        {
            keywords: ["calendar", "academic"],
            answer: "You can find the academic calendar on the university's main website, usually under the 'Academics' section."
        },
        {
            keywords: ["support", "contact", "help"],
            answer: "For technical support with the NetLink portal, please email support@netlink.edu."
        },
        {
            keywords: ["thank", "thanks"],
            answer: "You're welcome! Is there anything else I can help you with?"
        }
    ];

    for (const item of faqMap) {
        if (item.keywords.some(keyword => lowerInput.includes(keyword))) {
            return item.answer;
        }
    }

    return "I'm sorry, I don't have information about that. Please try asking a different question, or contact support if you need further assistance.";
};

const predefinedQuestions = [
    "How do I log in?",
    "How do I submit a service request?",
    "How do I track my request status?",
    "How can I report a security incident?",
    "Where can I change my password?",
    "Who do I contact for help?",
];

export function FaqChatbot() {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const scrollAreaRef = useRef<HTMLDivElement>(null);
  const [universityName, setUniversityName] = useState("NetLink University");

  const initializeChat = useCallback(() => {
    const branding = getBranding();
    setUniversityName(branding.name);
    setMessages([
      { text: `Hello! I'm the FAQ bot for ${branding.name}. How can I help? You can ask a question or choose from the options below.`, isUser: false }
    ]);
  }, []);
  
  useEffect(() => {
    if (isOpen) {
        initializeChat();
    }
  }, [isOpen, initializeChat]);

  useEffect(() => {
    if (scrollAreaRef.current) {
        scrollAreaRef.current.scrollTo({
            top: scrollAreaRef.current.scrollHeight,
            behavior: "smooth"
        });
    }
  }, [messages]);
  
  const sendMessage = (text: string) => {
    if (text.trim() === "") return;

    const userMessage: Message = { text, isUser: true };
    const botResponseText = getBotResponse(text, universityName);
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
          <div className="flex-1 flex flex-col gap-4 py-4 overflow-y-hidden">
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
                <div className="flex flex-wrap gap-2">
                    {predefinedQuestions.map((q, i) => (
                        <Button key={i} variant="outline" size="sm" onClick={() => handlePredefinedQuestionClick(q)}>
                            <HelpCircle className="mr-2 h-4 w-4" />
                            {q}
                        </Button>
                    ))}
                </div>
            </div>
            <div className="flex items-center gap-2">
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
          </div>
        </SheetContent>
      </Sheet>
    </>
  );
}
