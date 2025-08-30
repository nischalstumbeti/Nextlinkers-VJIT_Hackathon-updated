
"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription, SheetFooter } from "@/components/ui/sheet";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Bot, User, MessageSquare, Send, Paperclip, X, Sparkles, Wand2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { useToast } from "@/hooks/use-toast";
import type { UserRequest, LoginHistoryEntry, Role, User as UserType, Student, Staff, Workflow } from "@/lib/data";
import { saveRequest, getLoginHistory, getAllRequests, getUserByEmail, getStudentByEmail, getFacultyMappings, getStaffByEmail, getWorkflows, getRequestById } from "@/lib/storage";
import QRCode from 'qrcode';
import Link from "next/link";
import { useRouter } from "next/navigation";

interface Message {
  id: string;
  type: 'text' | 'action' | 'history' | 'qr';
  text?: string;
  sender: 'bot' | 'user';
  options?: { text: string; action: string; payload?: any }[];
  history?: LoginHistoryEntry[];
  requests?: UserRequest[];
  qrData?: string;
}

type ConversationState = 
  | 'idle'
  | 'creating_request'
  | 'awaiting_request_type'
  | 'awaiting_leave_reason'
  | 'awaiting_leave_from_date'
  | 'awaiting_leave_to_date'
  | 'awaiting_leave_body'
  | 'awaiting_leave_attachment'
  | 'awaiting_medical_reason'
  | 'awaiting_medical_from_date'
  | 'awaiting_medical_to_date'
  | 'awaiting_medical_attachment'
  | 'awaiting_od_body'
  | 'awaiting_bonafide_purpose'
  | 'awaiting_bonafide_parent_name'
  | 'awaiting_bonafide_parent_relation'
  | 'awaiting_bonafide_details';


export function InternalChatbot() {
  const router = useRouter();
  const { toast } = useToast();
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [isBotTyping, setIsBotTyping] = useState(false);
  const [currentUser, setCurrentUser] = useState<UserType | null>(null);

  // State for conversation flow
  const [conversationState, setConversationState] = useState<ConversationState>('idle');
  const [requestData, setRequestData] = useState<Partial<UserRequest>>({});
  
  const scrollAreaRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const addMessage = (message: Omit<Message, 'id'>) => {
    setMessages(prev => [...prev, { ...message, id: `msg-${Date.now()}` }]);
  };

  const initializeChat = useCallback(() => {
    if (messages.length === 0) {
      addMessage({
        sender: 'bot',
        type: 'text',
        text: `Hello, ${currentUser?.name}! I'm your internal assistant. How can I help you today?`,
      });
      addMessage({
        sender: 'bot',
        type: 'action',
        options: [
          { text: 'Create a New Request', action: 'start_create_request' },
          { text: 'View My Requests', action: 'view_requests' },
          { text: 'View Login History', action: 'view_login_history' },
        ],
      });
    }
  }, [currentUser, messages.length]);

  useEffect(() => {
    const email = localStorage.getItem("userEmail");
    if (email) {
      setCurrentUser(getUserByEmail(email));
    }
  }, [isOpen]);

  useEffect(() => {
    if (isOpen && currentUser && messages.length === 0) {
      initializeChat();
    }
  }, [isOpen, currentUser, messages.length, initializeChat]);

  useEffect(() => {
    if (scrollAreaRef.current) {
        const scrollEl = scrollAreaRef.current.querySelector("div");
        if(scrollEl) {
            scrollEl.scrollTo({ top: scrollEl.scrollHeight, behavior: "smooth" });
        }
    }
  }, [messages, isBotTyping]);


  const handleAction = async (action: string, payload?: any) => {
    if (action === 'start_create_request') {
      setConversationState('awaiting_request_type');
      addMessage({
        sender: 'bot',
        type: 'action',
        text: 'Of course. What type of request would you like to create?',
        options: [
          { text: 'Leave Request', action: 'select_request_type', payload: 'leave' },
          { text: 'Medical Leave', action: 'select_request_type', payload: 'medical' },
          { text: 'On-Duty (OD)', action: 'select_request_type', payload: 'on-duty' },
          { text: 'Bonafide Certificate', action: 'select_request_type', payload: 'bonafide' },
        ],
      });
    } else if (action === 'select_request_type') {
        setRequestData({ requestType: payload });
        switch(payload) {
            case 'leave':
                setConversationState('awaiting_leave_reason');
                addMessage({ sender: 'bot', type: 'text', text: 'Got it. What is the reason for your leave?' });
                break;
            case 'medical':
                 setConversationState('awaiting_medical_reason');
                addMessage({ sender: 'bot', type: 'text', text: 'Understood. What is the reason for your medical leave?' });
                break;
            case 'on-duty':
                 setConversationState('awaiting_od_body');
                addMessage({ sender: 'bot', type: 'text', text: 'Okay. Please describe the details of your on-duty request.' });
                break;
            case 'bonafide':
                 setConversationState('awaiting_bonafide_purpose');
                addMessage({ sender: 'bot', type: 'action', text: 'Certainly. What is the purpose of this certificate?',
                    options: [
                        { text: 'Education Loan', action: 'select_bonafide_purpose', payload: 'Loan' },
                        { text: 'Passport', action: 'select_bonafide_purpose', payload: 'Passport' },
                        { text: 'Visa', action: 'select_bonafide_purpose', payload: 'Visa' },
                        { text: 'Travel Concession', action: 'select_bonafide_purpose', payload: 'Travel' },
                        { text: 'Other', action: 'select_bonafide_purpose', payload: 'Other' },
                    ]});
                break;
        }
    } else if(action === 'select_bonafide_purpose') {
        setRequestData(prev => ({ ...prev, purpose: payload }));
        setConversationState('awaiting_bonafide_parent_name');
        addMessage({ sender: 'bot', type: 'text', text: 'Great. What is your parent or guardian\'s full name?' });
    } else if (action === 'view_requests') {
        const userRequests = getAllRequests().filter(r => r.studentId === currentUser?.email);
        if(userRequests.length === 0) {
            addMessage({ sender: 'bot', type: 'text', text: "You haven't submitted any requests yet." });
            return;
        }
        addMessage({ sender: 'bot', type: 'requests', requests: userRequests });
    } else if (action === 'view_login_history') {
        const history = getLoginHistory().filter(h => h.userEmail === currentUser?.email);
        addMessage({ sender: 'bot', type: 'history', history: history });
    } else if (action === 'investigate_log') {
        toast({ title: 'Log Reported', description: 'The security team has been notified.' });
        // In a real app, this would trigger a more formal process.
    } else if (action === 'view_qr') {
        const request = getRequestById(payload);
        if (request?.signatureId) {
            const qrString = JSON.stringify({
                requestId: request.id,
                approverName: request.approverName,
                approvalTimestamp: request.approvalTimestamp,
                signatureId: request.signatureId,
            });
            const qrDataUrl = await QRCode.toDataURL(qrString);
            addMessage({ sender: 'bot', type: 'qr', qrData: qrDataUrl, text: `QR Code for Request ID: ${payload}` });
        } else {
             addMessage({ sender: 'bot', type: 'text', text: "Sorry, a valid QR code is not available for this request." });
        }
    }
  };
  
  const handleUserInput = (text: string, attachment?: { name: string; dataUrl: string }) => {
    if(attachment) {
      addMessage({ sender: 'user', type: 'text', text: `Uploaded: ${attachment.name}` });
    } else {
      addMessage({ sender: 'user', type: 'text', text: text });
    }

    let nextState: ConversationState = 'idle';
    let botMessage = '';

    switch(conversationState) {
        case 'awaiting_leave_reason':
            setRequestData(prev => ({ ...prev, reason: text }));
            nextState = 'awaiting_leave_from_date';
            botMessage = 'Thanks. What is the start date for your leave? (YYYY-MM-DD)';
            break;
        case 'awaiting_leave_from_date':
            setRequestData(prev => ({ ...prev, dateFrom: text }));
            nextState = 'awaiting_leave_to_date';
            botMessage = 'And the end date? (YYYY-MM-DD)';
            break;
        case 'awaiting_leave_to_date':
            setRequestData(prev => ({ ...prev, dateTo: text }));
            nextState = 'awaiting_leave_body';
            botMessage = 'Please provide any additional details for your request. (Optional: type "skip")';
            break;
        case 'awaiting_leave_body':
            setRequestData(prev => ({ ...prev, requestText: text === 'skip' ? '' : text }));
            nextState = 'awaiting_leave_attachment';
            botMessage = 'Would you like to add an attachment? (Optional)';
             addMessage({ sender: 'bot', type: 'text', text: botMessage });
             // No further input needed, file button is used
            return;
        case 'awaiting_medical_reason':
            setRequestData(prev => ({ ...prev, reason: text }));
            nextState = 'awaiting_medical_from_date';
            botMessage = 'Thanks. What is the start date for your medical leave? (YYYY-MM-DD)';
            break;
        case 'awaiting_medical_from_date':
            setRequestData(prev => ({ ...prev, dateFrom: text }));
            nextState = 'awaiting_medical_to_date';
            botMessage = 'And the end date? (YYYY-MM-DD)';
            break;
        case 'awaiting_medical_to_date':
            setRequestData(prev => ({ ...prev, dateTo: text }));
            nextState = 'awaiting_medical_attachment';
            botMessage = 'Please attach your medical document (e.g., doctor\'s note). This is required.';
            addMessage({ sender: 'bot', type: 'text', text: botMessage });
            return; // Wait for attachment
        case 'awaiting_od_body':
            setRequestData(prev => ({ ...prev, requestText: text }));
            finalizeRequest(prev => ({ ...prev, requestText: text }));
            return;
         case 'awaiting_bonafide_parent_name':
            setRequestData(prev => ({ ...prev, parentName: text }));
            nextState = 'awaiting_bonafide_parent_relation';
            addMessage({ sender: 'bot', type: 'action', text: 'Thank you. What is your relationship?', options: [
                { text: 'Son of', action: 'select_parent_relation', payload: 'S/o' },
                { text: 'Daughter of', action: 'select_parent_relation', payload: 'D/o' },
                { text: 'Guardian of', action: 'select_parent_relation', payload: 'G/o' },
            ]});
            return; // Wait for button click
        case 'awaiting_bonafide_details':
             finalizeRequest(prev => ({...prev, requestText: text === 'skip' ? '' : text }));
             return;
    }
    
    setConversationState(nextState);
    if(botMessage) {
        addMessage({ sender: 'bot', type: 'text', text: botMessage });
    }
  };

  const handleAttachment = (attachment: { name: string, dataUrl: string }) => {
    const updatedRequestData = { ...requestData, attachmentName: attachment.name, attachmentUrl: attachment.dataUrl };
    if (conversationState === 'awaiting_leave_attachment') {
        finalizeRequest(updatedRequestData);
    } else if (conversationState === 'awaiting_medical_attachment') {
        finalizeRequest(updatedRequestData);
    }
  }
  
  const finalizeRequest = (finalData: Partial<UserRequest>) => {
     if (!currentUser) return;
     const requestId = `REQ-${Date.now().toString().slice(-6)}`;
     const requestToSave = {
        ...finalData,
        id: requestId,
        studentId: currentUser.email,
        studentName: currentUser.name,
        status: 'Pending',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
     }
     saveRequest(requestToSave as UserRequest);
     addMessage({ sender: 'bot', type: 'text', text: `Your request (${requestId}) has been submitted successfully! I'll reset our conversation now.` });
     resetConversation();
  }
  
  const resetConversation = () => {
    setConversationState('idle');
    setRequestData({});
    setTimeout(() => {
       setMessages([]);
       initializeChat();
    }, 2000);
  }

  const handleSend = () => {
    if(input.trim() === "") return;
    handleUserInput(input.trim());
    setInput("");
  }
  
  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => {
        const dataUrl = e.target?.result as string;
        handleAttachment({ name: file.name, dataUrl });
      };
      reader.readAsDataURL(file);
    }
  };

   const handleActionWrapper = (action: string, payload?: any) => {
    if (payload) {
      addMessage({ sender: 'user', type: 'text', text: `Selected: ${payload}` });
    }
    handleAction(action, payload);
  };
  
  // Specific action handler for parent relation to avoid double messages
  const handleRelationSelect = (action: string, payload: any) => {
      setRequestData(prev => ({...prev, parentRelation: payload}));
      addMessage({ sender: 'user', type: 'text', text: `Selected relation: ${payload}` });
      setConversationState('awaiting_bonafide_details');
      addMessage({ sender: 'bot', type: 'text', text: 'Any additional details for the certificate? (Optional: type "skip")'});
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
          <SheetHeader className="p-4 pb-2 border-b">
            <SheetTitle className="flex items-center gap-3">
                <div className="p-2 bg-primary/20 rounded-full">
                    <Bot className="text-primary" />
                </div>
                 Internal Assistant
            </SheetTitle>
          </SheetHeader>
          <ScrollArea className="flex-1 px-4" ref={scrollAreaRef}>
              <div className="space-y-6 py-6">
                {messages.map((message) => (
                  <div key={message.id} 
                    className={cn(
                        "flex items-start gap-3 max-w-[85%]", 
                        message.sender === 'user' ? "ml-auto flex-row-reverse" : "mr-auto"
                    )}
                  >
                    <Avatar className={cn("h-8 w-8 shadow-sm shrink-0", message.sender === 'user' ? "bg-accent text-accent-foreground" : "bg-primary text-primary-foreground")}>
                        <AvatarFallback>{message.sender === 'user' ? <User size={18}/> : <Bot size={18}/>}</AvatarFallback>
                    </Avatar>
                    <div 
                        className={cn(
                            "rounded-2xl p-3 text-sm shadow-md", 
                             message.sender === 'user' ? "rounded-br-none bg-primary text-primary-foreground" : "rounded-bl-none bg-card text-card-foreground border"
                        )}
                    >
                      {message.type === 'text' && message.text}
                      {message.type === 'action' && (
                        <div className="space-y-2">
                            {message.text && <p className="mb-2">{message.text}</p>}
                            {message.options?.map(opt => (
                                <Button key={opt.action + opt.payload} variant="secondary" size="sm" className="w-full justify-start" onClick={() => handleActionWrapper(opt.action, opt.payload)}>
                                    {opt.text}
                                </Button>
                            ))}
                        </div>
                      )}
                      {message.type === 'history' && (
                        <div className="space-y-2">
                          <p>Here is your recent login history:</p>
                          {message.history?.map(h => (
                            <div key={h.id} className="p-2 border rounded-md text-xs">
                                <p><strong>{h.time}:</strong> {h.activity} from {h.ip} ({h.location})</p>
                                <Button variant="link" size="sm" className="p-0 h-auto" onClick={() => handleActionWrapper('investigate_log', h.id)}>Investigate</Button>
                            </div>
                          ))}
                        </div>
                      )}
                       {message.type === 'requests' && (
                        <div className="space-y-2">
                          <p>Here are your requests:</p>
                          {message.requests?.map(r => (
                            <div key={r.id} className="p-2 border rounded-md text-xs">
                                <p><strong>{r.id} ({r.requestType}):</strong> Status: {r.status}</p>
                                {r.status === 'Approved' && <Button variant="link" size="sm" className="p-0 h-auto" onClick={() => handleActionWrapper('view_qr', r.id)}>View QR</Button>}
                            </div>
                          ))}
                        </div>
                      )}
                      {message.type === 'qr' && (
                          <div className="space-y-2 text-center">
                            <p className="text-xs">{message.text}</p>
                            <img src={message.qrData} alt="QR Code" className="rounded-md mx-auto" />
                          </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </ScrollArea>
             <SheetFooter className="p-4 border-t bg-background/70">
                <div className="flex items-center gap-2 w-full">
                  <input type="file" ref={fileInputRef} onChange={handleFileSelect} className="hidden" />
                  {(conversationState === 'awaiting_leave_attachment' || conversationState === 'awaiting_medical_attachment') && (
                     <Button variant="outline" size="icon" onClick={() => fileInputRef.current?.click()}><Paperclip /></Button>
                  )}
                  {conversationState === 'awaiting_bonafide_parent_relation' ? (
                     <div className="flex gap-2 w-full">
                         <Button className="flex-1" size="sm" variant="secondary" onClick={() => handleRelationSelect('select_parent_relation', 'S/o')}>Son of</Button>
                         <Button className="flex-1" size="sm" variant="secondary" onClick={() => handleRelationSelect('select_parent_relation', 'D/o')}>Daughter of</Button>
                         <Button className="flex-1" size="sm" variant="secondary" onClick={() => handleRelationSelect('select_parent_relation', 'G/o')}>Guardian of</Button>
                     </div>
                  ) : (
                    <Input
                        value={input}
                        onChange={(e) => setInput(e.target.value)}
                        onKeyPress={(e) => e.key === 'Enter' && handleSend()}
                        placeholder="Type your message..."
                        className="bg-background focus:bg-white"
                        disabled={isBotTyping || conversationState.includes('attachment')}
                    />
                  )}
                    <Button onClick={handleSend} size="icon" className="shrink-0" disabled={isBotTyping || !input.trim() && !conversationState.includes('relation')}>
                        <Send className="h-4 w-4" />
                        <span className="sr-only">Send</span>
                    </Button>
                </div>
            </SheetFooter>
        </SheetContent>
      </Sheet>
    </>
  );
}
