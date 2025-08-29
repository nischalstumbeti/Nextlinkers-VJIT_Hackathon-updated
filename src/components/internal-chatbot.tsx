
"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription } from "@/components/ui/sheet";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Bot, User, Send, Sparkles, Wand2 } from "lucide-react";
import { cn } from "@/lib/utils";
import type { User as UserType, UserRequest, NotificationItem } from "@/lib/data";
import Link from 'next/link';
import { getAllRequests, getWorkflows, saveRequest, getNotificationsForUser, getFeedbackSurveys } from "@/lib/storage";
import { useToast } from "@/hooks/use-toast";

interface Message {
  id: string;
  text: string;
  isUser: boolean;
}

type ConversationState = 'IDLE' | 'COLLECTING_NEW_REQUEST' | 'AWAITING_REQUEST_TYPE' | 'AWAITING_REQUEST_REASON' | 'AWAITING_REQUEST_FROM_DATE' | 'AWAITING_REQUEST_TO_DATE' | 'AWAITING_REQUEST_CONFIRMATION';

interface NewRequestData {
    requestType?: string;
    reason?: string;
    dateFrom?: string;
    dateTo?: string;
    [key: string]: any;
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

  // -- Conversational State --
  const [conversationState, setConversationState] = useState<ConversationState>('IDLE');
  const [newRequestData, setNewRequestData] = useState<NewRequestData>({});
  const { toast } = useToast();
  

  const addMessage = (text: string, isUser: boolean) => {
      const newMessage = { id: `${isUser ? 'user' : 'bot'}-${Date.now()}`, text, isUser };
      setMessages(prev => [...prev, newMessage]);
  }

  const handleStatefulResponse = (message: string) => {
      const lowerMessage = message.toLowerCase();
      
      switch(conversationState) {
          case 'AWAITING_REQUEST_TYPE':
              const validTypes = getWorkflows().map(w => w.id);
              if (validTypes.includes(lowerMessage)) {
                  setNewRequestData({ requestType: lowerMessage });
                  addMessage("Great. What is the reason for this request?", false);
                  setConversationState('AWAITING_REQUEST_REASON');
              } else {
                  addMessage("I don't recognize that request type. Please choose from: " + validTypes.join(', '), false);
              }
              break;
          case 'AWAITING_REQUEST_REASON':
              setNewRequestData(prev => ({ ...prev, reason: message }));
              addMessage("Got it. What's the start date? (YYYY-MM-DD)", false);
              setConversationState('AWAITING_REQUEST_FROM_DATE');
              break;
          case 'AWAITING_REQUEST_FROM_DATE':
              setNewRequestData(prev => ({ ...prev, dateFrom: message }));
              addMessage("And the end date? (YYYY-MM-DD)", false);
              setConversationState('AWAITING_REQUEST_TO_DATE');
              break;
          case 'AWAITING_REQUEST_TO_DATE':
              const finalData = { ...newRequestData, dateTo: message };
              setNewRequestData(finalData);
              addMessage(`Please confirm: You want to submit a **${finalData.requestType}** request for **"${finalData.reason}"** from **${finalData.dateFrom}** to **${finalData.dateTo}**. Is this correct? (yes/no)`, false);
              setConversationState('AWAITING_REQUEST_CONFIRMATION');
              break;
          case 'AWAITING_REQUEST_CONFIRMATION':
               if (lowerMessage === 'yes') {
                  const requestId = `REQ-${Date.now().toString().slice(-6)}`;
                  saveRequest({
                      id: requestId,
                      studentId: user.email,
                      studentName: user.name,
                      status: 'Pending',
                      createdAt: new Date().toISOString(),
                      updatedAt: new Date().toISOString(),
                      requestType: newRequestData.requestType!,
                      reason: newRequestData.reason!,
                      dates: { from: new Date(newRequestData.dateFrom!), to: new Date(newRequestData.dateTo!) },
                      workflow: getWorkflows().find(wf => wf.id === newRequestData.requestType)?.steps.map(step => ({ role: step, status: 'Not Started' })) || [],
                  });
                   addMessage(`Your request **${requestId}** has been submitted!`, false);
                   toast({ title: "Request Submitted!", description: `Your request (${requestId}) has been successfully submitted for approval.`});
              } else {
                   addMessage("Okay, I've cancelled the request. How can I help you?", false);
              }
              setConversationState('IDLE');
              setNewRequestData({});
              break;

          case 'IDLE':
          default:
              getLocalBotResponse(message, user);
              break;
      }
  }


  const getLocalBotResponse = (message: string, user: UserType) => {
    const lowerMessage = message.toLowerCase();
    
    // Check for new request
    if(lowerMessage.includes('new request') || lowerMessage.includes('submit request')) {
        const requestTypes = getWorkflows().map(w => w.id).join(', ');
        addMessage(`Sure, I can help with that. What type of request would you like to submit? (${requestTypes})`, false);
        setConversationState('AWAITING_REQUEST_TYPE');
        return;
    }
    
    // Check for notifications
    if (lowerMessage.includes('notification')) {
        const notifications = getNotificationsForUser(user.email);
        const unread = notifications.filter(n => !n.read);
        if (unread.length === 0) {
            addMessage("You have no new notifications.", false);
        } else {
            const notifList = unread.map(n => `- ${n.message} (from ${n.senderName || 'System'})`).join('\n');
            addMessage(`You have ${unread.length} new notifications:\n${notifList}`, false);
        }
        return;
    }
    
    // Check for feedback
    if (lowerMessage.includes('feedback')) {
        const surveys = getFeedbackSurveys();
        if(surveys.length === 0) {
            addMessage("There are no active feedback surveys right now.", false);
            return;
        }
        const surveyLinks = surveys.map(s => `- **${s.title}** [Start Survey](/feedback/${s.id})`).join('\n');
        addMessage(`You can provide feedback by completing one of the available surveys:\n${surveyLinks}`, false);
        return;
    }

    // Check for request status
    if (lowerMessage.includes('status') || lowerMessage.includes('requests')) {
        const myRequests = getAllRequests().filter(req => req.studentId === user.email);
        if (myRequests.length === 0) {
            addMessage("You haven't submitted any requests yet.", false);
        } else {
            const statusList = myRequests.map(req => `- Your request **${req.id}** (${req.requestType}) is currently **${req.status}**. [View Request](/documents/${req.id})`).join('\n');
            addMessage(`Here is the status of your recent requests:\n${statusList}`, false);
        }
        return;
    }
    
    // Check for workflow questions
    if (lowerMessage.includes('workflow') || lowerMessage.includes('process') || lowerMessage.includes('approval')) {
        const workflows = getWorkflows();
        const requestType = workflows.find(wf => lowerMessage.includes(wf.id));

        if (requestType) {
            addMessage(`The approval workflow for a **${requestType.title}** is: ${requestType.steps.join(' -> ')}. The SLA for this request is ${requestType.sla} days.`, false);
        } else {
            const workflowList = workflows.map(wf => `- **${wf.title}**: ${wf.steps.join(' -> ')}`).join('\n');
            addMessage(`I can provide details about specific workflows. Which one are you interested in?\nHere are the available workflows:\n${workflowList}`, false);
        }
        return;
    }
    
    // Greeting
    if (lowerMessage.includes('hello') || lowerMessage.includes('hi')) {
        addMessage("Hello! How can I assist you with your service requests, notifications, or feedback today?", false);
        return;
    }

    addMessage("I'm sorry, I can only help with submitting requests, checking notifications, or asking about workflows. Please try asking something like 'Submit a new request' or 'Do I have any notifications?'.", false);
}


  const initializeChat = useCallback(() => {
    if(messages.length === 0) {
        setMessages([
          { id: `bot-${Date.now()}`, text: `Hi ${user.name}! I'm your personal assistant. How can I help you today? You can ask me things like "Submit a new request" or "Check my notifications."`, isUser: false }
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

    addMessage(input, true);
    
    setIsBotTyping(true);
    const messageToSend = input;
    setInput("");

    // Simulate thinking time
    setTimeout(() => {
        handleStatefulResponse(messageToSend);
        setIsBotTyping(false);
    }, 500);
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
              Your helper for service requests & workflows.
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
