

"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription } from "@/components/ui/sheet";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Bot, User, Send, Sparkles, Wand2, Upload, Briefcase, FileText, Bell, AlertOctagon, ShieldQuestion, UserCheck, CheckCircle, XCircle, Users, MessageSquare, Monitor } from "lucide-react";
import { cn } from "@/lib/utils";
import type { User as UserType, GrievanceType, GrievanceField, UserRequest } from "@/lib/data";
import Link from 'next/link';
import { getFacultyMappings, getStaffByEmail, getWorkflows, saveRequest, getNotificationsForUser, getFeedbackSurveys, getRequestById, getLoginHistory, saveGrievance, getGrievanceTypes, getStudentByEmail, saveNotification, updateRequest, getAllGrievances, getAllStudents } from "@/lib/storage";
import { useToast } from "@/hooks/use-toast";
import QRCode from 'qrcode';

interface Message {
  id: string;
  text: string;
  isUser: boolean;
  qrCodeDataUrl?: string;
  actions?: { label: string; action: string }[];
}

type ConversationState = 
    | 'IDLE' 
    | 'AWAITING_REQUEST_TYPE' 
    | 'AWAITING_CONFIRMATION'
    // Leave states
    | 'LEAVE_AWAITING_REASON'
    | 'LEAVE_AWAITING_FROM_DATE'
    | 'LEAVE_AWAITING_TO_DATE'
    | 'LEAVE_AWAITING_BODY'
    | 'LEAVE_AWAITING_ATTACHMENT'
    // Medical states
    | 'MEDICAL_AWAITING_REASON'
    | 'MEDICAL_AWAITING_FROM_DATE'
    | 'MEDICAL_AWAITING_TO_DATE'
    | 'MEDICAL_AWAITING_ATTACHMENT'
    // Bonafide states
    | 'BONAFIDE_AWAITING_PURPOSE'
    | 'BONAFIDE_AWAITING_PARENT_NAME'
    | 'BONAFIDE_AWAITING_PARENT_RELATION'
    | 'BONAFIDE_AWAITING_DETAILS'
    // On-Duty states
    | 'ONDUTY_AWAITING_REASON'
    | 'ONDUTY_AWAITING_EVENT_NAME'
    | 'ONDUTY_AWAITING_EVENT_PLACE'
    | 'ONDUTY_AWAITING_FROM_DATE'
    | 'ONDUTY_AWAITING_TO_DATE'
    | 'ONDUTY_AWAITING_ATTACHMENT'
    // Grievance states
    | 'GRIEVANCE_AWAITING_TYPE'
    | 'GRIEVANCE_AWAITING_FIELD_INPUT'
    | 'CONFIDENTIAL_AWAITING_PERSON'
    | 'CONFIDENTIAL_AWAITING_DESCRIPTION'
    | 'CONFIDENTIAL_AWAITING_EVIDENCE'
    | 'CONFIDENTIAL_AWAITING_ANONYMOUS'
    // Approval states
    | 'APPROVAL_AWAITING_STATUS_TYPE'
    | 'APPROVAL_AWAITING_REQUEST_TYPE_FILTER'
    | 'APPROVAL_AWAITING_ID'
    | 'APPROVAL_AWAITING_ACTION'
    | 'APPROVAL_AWAITING_REJECTION_REASON'
     // HOD states
    | 'HOD_MONITOR_AWAITING_STUDENT'
    | 'HOD_GROUP_MSG_AWAITING_TARGET'
    | 'HOD_GROUP_MSG_AWAITING_TARGET_VALUE'
    | 'HOD_GROUP_MSG_AWAITING_MESSAGE'
    ;

interface NewRequestData {
    requestType?: string;
    attachment?: string | null;
    attachmentName?: string;
    [key: string]: any;
}

interface GrievanceData {
    grievanceType?: GrievanceType;
    fieldIndex?: number;
    answers?: Record<string, any>;
    isConfidential?: boolean;
    confidentialType?: 'harassment' | 'posh' | 'ragging' | 'default';
}

interface ApprovalData {
    requestToActOn?: UserRequest;
    statusFilter?: 'Pending' | 'Approved';
    typeFilter?: string;
}

interface HodData {
    groupMessage?: {
        targetType?: 'all_students' | 'all_faculty' | 'batch' | 'section';
        targetValue?: string;
        message?: string;
    }
}

const initialActions = [
    { id: 'create_request', label: 'Create Service Request', icon: Briefcase, action: () => 'new request' },
    { id: 'view_requests', label: 'View My Requests', icon: FileText, action: () => 'my requests' },
    { id: 'check_notifications', label: 'Check Notifications', icon: Bell, action: () => 'my notifications' },
    { id: 'lodge_grievance', label: 'Lodge a Grievance', icon: AlertOctagon, action: () => 'grievance' },
    { id: 'file_report', label: 'File a Confidential Report', icon: ShieldQuestion, action: () => 'confidential report' },
];

const facultyActions = [
    { id: 'faculty_create_request', label: 'Create Service Request', icon: Briefcase, action: () => 'new request' },
    { id: 'faculty_view_requests', label: 'View My Requests', icon: FileText, action: () => 'my requests' },
    { id: 'faculty_approvals', label: 'Approvals', icon: CheckCircle, action: () => 'approvals' },
    { id: 'faculty_mentees', label: 'My Mentees', icon: UserCheck, action: () => 'mentees' },
    { id: 'faculty_feedback', label: 'Submit Feedback', icon: MessageSquare, action: () => 'feedback' },
    { id: 'faculty_lodge_grievance', label: 'Lodge a Grievance', icon: AlertOctagon, action: () => 'grievance' },
];

const hodActions = [
    { id: 'hod_monitor', label: 'Monitor Students', icon: Monitor, action: () => 'monitor students' },
    { id: 'hod_group_message', label: 'Send Group Message', icon: Send, action: () => 'group message' },
];

const adminActions = [
    { id: 'user_management', label: 'Manage Users', icon: Users, href: '/admin/user-management' },
    { id: 'document_repository', label: 'Document Repository', icon: FileText, href: '/documents' },
    { id: 'send_notification', label: 'Send Notification', icon: Send, href: '/admin/send-notification' }
];


// A simple markdown to React component converter
const MarkdownContent: React.FC<{ content: string }> = ({ content }) => {
    const parts = content.split(/(\[.*?\]\(.*?\)|`.*?`|\*\*.*?\*\*)/g);
    return (
        <>
            {parts.map((part, index) => {
                const linkMatch = part.match(/\[(.*?)\]\((.*?)\)/);
                if (linkMatch) {
                    const [, text, href] = linkMatch;
                    return <a key={index} href={href} className="text-primary underline hover:text-primary/80" target="_blank" rel="noopener noreferrer">{text}</a>;
                }
                if (part.startsWith('`') && part.endsWith('`')) {
                    return <code key={index} className="px-1 py-0.5 bg-muted text-muted-foreground rounded-sm font-mono text-xs">{part.slice(1, -1)}</code>
                }
                 if (part.startsWith('**') && part.endsWith('**')) {
                    return <strong key={index}>{part.slice(2, -2)}</strong>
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
  const fileInputRef = useRef<HTMLInputElement>(null);

  // -- Conversational State --
  const [conversationState, setConversationState] = useState<ConversationState>('IDLE');
  const [newRequestData, setNewRequestData] = useState<NewRequestData>({});
  const [grievanceData, setGrievanceData] = useState<GrievanceData>({});
  const [approvalData, setApprovalData] = useState<ApprovalData>({});
  const [hodData, setHodData] = useState<HodData>({});
  const [lastOptions, setLastOptions] = useState<string[]>([]);
  const { toast } = useToast();
  

  const addMessage = (text: string, isUser: boolean, options?: { qrCodeDataUrl?: string; actions?: { label: string; action: string }[] }) => {
      const newMessage = { id: `${isUser ? 'user' : 'bot'}-${Date.now()}-${Math.random()}`, text, isUser, ...options };
      setMessages(prev => [...prev, newMessage]);
  }
  
  const resetConversation = () => {
        setConversationState('IDLE');
        setNewRequestData({});
        setGrievanceData({});
        setApprovalData({});
        setHodData({});
        setLastOptions([]);
        // After a small delay, show the initial options again
        setTimeout(() => {
            addMessage("How else can I help you?", false);
        }, 500)
  }
  
  const proceedToConfirmation = (data: NewRequestData) => {
      let summary = `- **Type**: ${data.requestType}\n`;
      if (data.reason) summary += `- **Reason**: ${data.reason}\n`;
      if (data.dateFrom) summary += `- **From**: ${data.dateFrom}\n`;
      if (data.dateTo) summary += `- **To**: ${data.dateTo}\n`;
      if (data.requestText) summary += `- **Details**: ${data.requestText}\n`;
      if (data.purpose) summary += `- **Purpose**: ${data.purpose}\n`;
      if (data.parentName) summary += `- **Parent/Guardian**: ${data.parentName} (${data.parentRelation})\n`;
      if (data.bonafideRequestBody) summary += `- **Details**: ${data.bonafideRequestBody}\n`;
      if (data.eventName) summary += `- **Event**: ${data.eventName} at ${data.eventPlace}\n`;
      if (data.attachmentName) summary += `- **Attachment**: ${data.attachmentName}\n`;
      if (data.isConfidential) {
          summary = `- **Report Type**: ${data.grievanceTypeName}\n`
          summary += `- **Person(s) Involved**: ${data.personInvolved}\n`;
          summary += `- **Description**: ${data.description}\n`;
          if(data.attachmentName) summary += `- **Evidence**: ${data.attachmentName}\n`;
          summary += `- **Submitted Anonymously**: ${data.isAnonymous ? 'Yes' : 'No'}\n`;
      } else if (data.grievanceType) {
          summary = `- **Grievance Type**: ${data.grievanceType.name}\n`;
          for(const [key, value] of Object.entries(data.answers || {})) {
              summary += `- **${grievanceData.grievanceType?.fields.find(f=>f.id === key)?.label}**: ${value}\n`;
          }
      } else if (data.groupMessage) {
           summary = `- **Target**: ${data.groupMessage.targetType.replace(/_/g, ' ')}\n`;
           if(data.groupMessage.targetValue) summary += `- **Target Value**: ${data.groupMessage.targetValue}\n`;
           summary += `- **Message**: ${data.groupMessage.message}\n`;
      }
      
      addMessage(`Please confirm:\n${summary}\nIs this correct?`, false, { actions: [ { label: 'Yes, Submit', action: 'yes' }, { label: 'No, Cancel', action: 'no' } ]});
      setConversationState('AWAITING_CONFIRMATION');
  }

  const confirmAndSubmit = (data: NewRequestData) => {
    // For requests without mandatory attachments, submit directly
    const requestId = `REQ-${Date.now().toString().slice(-6)}`;
    const newAttachmentName = data.attachmentName ? `${requestId}_${data.attachmentName.replace(/ /g, '_')}` : "";

    const requestToSave: any = {
        id: requestId,
        studentId: user.email,
        studentName: user.name,
        status: 'Pending' as const,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        requestType: data.requestType!,
        workflow: getWorkflows().find(wf => wf.id === data.requestType)?.steps.map(step => ({ role: step, status: 'Not Started' as const })) || [],
        attachmentUrl: data.attachment,
        attachmentName: newAttachmentName,
        ...data
    };
    if(data.dateFrom && data.dateTo) {
        requestToSave.dates = { from: new Date(data.dateFrom), to: new Date(data.dateTo) };
    }
    if(data.bonafideRequestBody) {
        requestToSave.requestText = data.bonafideRequestBody;
    }

    saveRequest(requestToSave);
    addMessage(`Your request **${requestId}** has been submitted! You can check its status by asking "what's the status of my requests?".`, false);
    toast({ title: "Request Submitted!", description: `Your request (${requestId}) has been successfully submitted for approval.`});
    resetConversation();
  }

   const confirmAndSubmitGrievance = (data: GrievanceData) => {
       if (data.isConfidential) {
            const reportTypes:any = {
                harassment: { grievanceTypeName: 'Harassment Report', severity: 'critical' as const },
                posh: { grievanceTypeName: 'POSH Report', severity: 'critical' as const },
                ragging: { grievanceTypeName: 'Ragging Report', severity: 'critical' as const },
                default: { grievanceTypeName: 'Confidential Report', severity: 'high' as const }
            }
            const reportDetails = reportTypes[data.confidentialType || 'default'];
            const grievanceData: any = {
                description: data.answers?.description,
                personInvolved: data.answers?.personInvolved,
            };
            if (data.answers?.evidence) {
                grievanceData.evidence = data.attachmentName;
            }
            saveGrievance({
                id: `GRV-${Date.now()}`,
                userId: data.answers?.isAnonymous ? undefined : user?.email,
                userName: data.answers?.isAnonymous ? 'Anonymous' : user?.name,
                grievanceTypeId: data.confidentialType || 'default',
                grievanceTypeName: reportDetails.grievanceTypeName,
                severity: reportDetails.severity,
                status: "Submitted",
                submittedAt: new Date().toISOString(),
                data: grievanceData,
                isAnonymous: data.answers?.isAnonymous,
            });
             toast({ title: "Report Submitted", description: "Your confidential report has been submitted."});
             addMessage("Thank you. Your confidential report has been submitted.", false);

       } else if (data.grievanceType) {
            saveGrievance({
                id: `GRV-${Date.now()}`,
                userId: user.email,
                userName: user.name,
                grievanceTypeId: data.grievanceType.id,
                grievanceTypeName: data.grievanceType.name,
                severity: data.grievanceType.severity,
                status: "Submitted",
                submittedAt: new Date().toISOString(),
                data: data.answers || {},
                isAnonymous: false,
            });
            toast({ title: "Grievance Submitted", description: "Your grievance has been submitted for review."});
            addMessage(`Your grievance regarding "${data.grievanceType.name}" has been submitted.`, false);
       }
       resetConversation();
   }
   
    const confirmAndSubmitHodMessage = (data: HodData) => {
        if (!data.groupMessage) return;
        const department = user.department;
        let notification: any = {
            message: data.groupMessage.message,
            targetDepartment: department,
            senderName: user.name,
        };
        switch (data.groupMessage.targetType) {
            case 'all_faculty':
                notification.targetRole = 'faculty';
                break;
            case 'all_students':
                notification.targetRole = 'student';
                break;
            case 'batch':
                notification.targetBatch = data.groupMessage.targetValue;
                notification.targetRole = 'student';
                break;
            case 'section':
                notification.targetSection = data.groupMessage.targetValue;
                notification.targetRole = 'student';
                break;
        }
        saveNotification(notification);
        toast({ title: "Message Sent!", description: "The group message has been dispatched." });
        addMessage("Your group message has been sent.", false);
        resetConversation();
    }


  const askNextGrievanceQuestion = (data: GrievanceData) => {
        const { grievanceType, fieldIndex = 0 } = data;
        if (grievanceType && fieldIndex < grievanceType.fields.length) {
            const field = grievanceType.fields[fieldIndex];
            let question = field.label;
            if(field.type === 'select' && field.options) {
                const numberedOptions = field.options.map((opt, i) => `${i + 1}. ${opt}`).join('\n');
                question += `\n\nPlease choose one of the following by name or number:\n${numberedOptions}`;
                setLastOptions(field.options);
            } else {
                setLastOptions([]);
            }
            addMessage(question, false);
            setConversationState('GRIEVANCE_AWAITING_FIELD_INPUT');
        } else {
            // All questions asked, proceed to confirmation
            proceedToConfirmation({ ...data });
        }
    };


  const handleStatefulResponse = async (rawMessage: string) => {
      let message = rawMessage;

      if (message.toLowerCase().trim() === 'exit') {
        addMessage("The current operation has been cancelled.", false);
        resetConversation();
        return;
      }

      // Check if the user entered a number for a selection
      const num = parseInt(message, 10);
      if (!isNaN(num) && num > 0 && num <= lastOptions.length) {
          message = lastOptions[num - 1]; // Use the option text
      }
      
      const lowerMessage = message.toLowerCase();
      
      let updatedRequestData = { ...newRequestData };
      let updatedGrievanceData = { ...grievanceData };
      let updatedApprovalData = { ...approvalData };
      let updatedHodData = { ...hodData };
      
      const isRequestID = message.toUpperCase().startsWith("REQ-");

      // Check for QR code or approval request at any state
      if (isRequestID) {
            const request = getRequestById(message.toUpperCase());

            if (conversationState === 'APPROVAL_AWAITING_ID' && request && request.status === 'Pending') {
                 updatedApprovalData.requestToActOn = request;
                 setApprovalData(updatedApprovalData);
                 let details = `You have selected request **${request.id}** from **${request.studentName}**.\n\n`
                 details += `**Type**: ${request.requestType}\n`;
                 details += `**Reason**: ${request.reason || request.purpose || 'N/A'}\n`;
                 if (request.dates) {
                     details += `**Dates**: ${new Date(request.dates.from).toLocaleDateString()} to ${request.dates.to ? new Date(request.dates.to).toLocaleDateString() : ''}\n`;
                 }
                 if(request.attachmentUrl) {
                    details += `[View Attachment](${request.attachmentUrl})\n\n`;
                 }
                 details += "What action would you like to take?"
                 addMessage(details, false, { actions: [ { label: 'Approve', action: 'approve' }, { label: 'Reject', action: 'reject' } ] });
                 setConversationState('APPROVAL_AWAITING_ACTION');
                 return;
            }

            if (request && request.status === 'Approved' && request.signatureId) {
                const qrData = JSON.stringify({
                    requestId: request.id,
                    approverName: request.approverName,
                    approvalTimestamp: request.approvalTimestamp,
                    signatureId: request.signatureId,
                });
                const dataUrl = await QRCode.toDataURL(qrData);
                addMessage(`Here is the QR code for your approved request **${request.id}**:`, false, { qrCodeDataUrl: dataUrl });
            } else if (request) {
                addMessage(`Sorry, a QR code is not available for request **${request.id}** because its status is **${request.status}**.`, false);
            } else {
                addMessage(`Sorry, I could not find a request with the ID **${message.toUpperCase()}**.`, false);
            }
            return;
      }
      
      switch(conversationState) {
          case 'AWAITING_REQUEST_TYPE':
              const validTypes = getWorkflows().map(w => w.id);
              if (validTypes.includes(lowerMessage)) {
                  updatedRequestData = { requestType: lowerMessage };
                  setNewRequestData(updatedRequestData);
                  // Branch based on type
                  if (lowerMessage === 'leave') {
                      addMessage("Okay, a leave request. What's the reason for your leave?", false);
                      setConversationState('LEAVE_AWAITING_REASON');
                  } else if (lowerMessage === 'bonafide') {
                      const options = ['Education Loan', 'Passport Application', 'Visa Application', 'Travel Concession', 'Other'];
                      const numberedOptions = options.map((opt, i) => `${i + 1}. ${opt}`).join('\n');
                      addMessage(`For a bonafide certificate, what is the purpose? You can reply with the name or number.\n${numberedOptions}`, false);
                      setLastOptions(options);
                      setConversationState('BONAFIDE_AWAITING_PURPOSE');
                  } else if (lowerMessage === 'on-duty') {
                      addMessage("Got it, an on-duty request. What is the reason for this request?", false);
                      setConversationState('ONDUTY_AWAITING_REASON');
                  } else if (lowerMessage === 'medical') {
                      addMessage("Understood, a medical leave request. What is the reason?", false);
                      setConversationState('MEDICAL_AWAITING_REASON');
                  }
              } else {
                  addMessage("I don't recognize that request type. Please choose from the list or enter a number.", false);
              }
              break;

          // --- LEAVE FLOW ---
          case 'LEAVE_AWAITING_REASON':
              updatedRequestData.reason = message;
              setNewRequestData(updatedRequestData);
              addMessage("Thanks. What's the start date for your leave? (YYYY-MM-DD)", false);
              setConversationState('LEAVE_AWAITING_FROM_DATE');
              break;
          case 'LEAVE_AWAITING_FROM_DATE':
              updatedRequestData.dateFrom = message;
              setNewRequestData(updatedRequestData);
              addMessage("And the end date? (YYYY-MM-DD)", false);
              setConversationState('LEAVE_AWAITING_TO_DATE');
              break;
          case 'LEAVE_AWAITING_TO_DATE':
              updatedRequestData.dateTo = message;
              setNewRequestData(updatedRequestData);
              addMessage("Would you like to add any other details or a message? (optional, you can say 'skip')", false);
              setLastOptions(['skip']);
              setConversationState('LEAVE_AWAITING_BODY');
              break;
          case 'LEAVE_AWAITING_BODY':
              updatedRequestData.requestText = lowerMessage === 'skip' ? '' : message;
              setNewRequestData(updatedRequestData);
              addMessage("Would you like to add an attachment? This is optional.", false, { actions: [ { label: 'Yes, Upload', action: 'yes' }, { label: 'No, Skip', action: 'no' } ]});
              setConversationState('LEAVE_AWAITING_ATTACHMENT');
              break;
          case 'LEAVE_AWAITING_ATTACHMENT':
              if (lowerMessage === 'yes') {
                 addMessage("Please use the button below to upload your file.", false);
              } else {
                 handleSkipAttachment();
              }
              break;
        
        // --- MEDICAL FLOW ---
          case 'MEDICAL_AWAITING_REASON':
              updatedRequestData.reason = message;
              setNewRequestData(updatedRequestData);
              addMessage("Okay. What is the start date of your medical leave? (YYYY-MM-DD)", false);
              setConversationState('MEDICAL_AWAITING_FROM_DATE');
              break;
          case 'MEDICAL_AWAITING_FROM_DATE':
              updatedRequestData.dateFrom = message;
              setNewRequestData(updatedRequestData);
              addMessage("And the end date? (YYYY-MM-DD)", false);
              setConversationState('MEDICAL_AWAITING_TO_DATE');
              break;
           case 'MEDICAL_AWAITING_TO_DATE':
              updatedRequestData.dateTo = message;
              setNewRequestData(updatedRequestData);
              addMessage("A medical certificate is usually required. Do you want to upload one now?", false, { actions: [ { label: 'Yes, Upload', action: 'yes' }, { label: 'No, Skip', action: 'no' } ]});
              setConversationState('MEDICAL_AWAITING_ATTACHMENT');
              break;
           case 'MEDICAL_AWAITING_ATTACHMENT':
               if (lowerMessage === 'yes') {
                 addMessage("Please use the button below to upload your medical document.", false);
              } else {
                 handleSkipAttachment();
              }
              break;

        // --- BONAFIDE FLOW ---
          case 'BONAFIDE_AWAITING_PURPOSE':
              updatedRequestData.purpose = message;
              setNewRequestData(updatedRequestData);
              addMessage("Got it. What is your parent/guardian's full name?", false);
              setConversationState('BONAFIDE_AWAITING_PARENT_NAME');
              break;
          case 'BONAFIDE_AWAITING_PARENT_NAME':
              updatedRequestData.parentName = message;
              setNewRequestData(updatedRequestData);
              const relationOptions = ['S/o', 'D/o', 'M/o', 'G/o'];
              const numberedRelationOptions = relationOptions.map((opt, i) => `${i + 1}. ${opt}`).join('\n');
              addMessage(`And what is their relation to you? You can reply with the text or number.\n${numberedRelationOptions}`, false);
              setLastOptions(relationOptions);
              setConversationState('BONAFIDE_AWAITING_PARENT_RELATION');
              break;
          case 'BONAFIDE_AWAITING_PARENT_RELATION':
              updatedRequestData.parentRelation = message;
              setNewRequestData(updatedRequestData);
              addMessage("Finally, are there any other specific details to include in the certificate? (optional, say 'skip')", false);
              setLastOptions(['skip']);
              setConversationState('BONAFIDE_AWAITING_DETAILS');
              break;
          case 'BONAFIDE_AWAITING_DETAILS':
              updatedRequestData.bonafideRequestBody = lowerMessage === 'skip' ? '' : message;
              setNewRequestData(updatedRequestData);
              proceedToConfirmation(updatedRequestData);
              break;

        // --- ON-DUTY FLOW ---
          case 'ONDUTY_AWAITING_REASON':
              updatedRequestData.reason = message;
              setNewRequestData(updatedRequestData);
              addMessage("Okay. What is the name of the event you attended/will attend?", false);
              setConversationState('ONDUTY_AWAITING_EVENT_NAME');
              break;
          case 'ONDUTY_AWAITING_EVENT_NAME':
              updatedRequestData.eventName = message;
              setNewRequestData(updatedRequestData);
              addMessage("And where is the event taking place?", false);
              setConversationState('ONDUTY_AWAITING_EVENT_PLACE');
              break;
          case 'ONDUTY_AWAITING_EVENT_PLACE':
              updatedRequestData.eventPlace = message;
              setNewRequestData(updatedRequestData);
              addMessage("What is the start date of the event? (YYYY-MM-DD)", false);
              setConversationState('ONDUTY_AWAITING_FROM_DATE');
              break;
          case 'ONDUTY_AWAITING_FROM_DATE':
              updatedRequestData.dateFrom = message;
              setNewRequestData(updatedRequestData);
              addMessage("And the end date? (YYYY-MM-DD)", false);
              setConversationState('ONDUTY_AWAITING_TO_DATE');
              break;
          case 'ONDUTY_AWAITING_TO_DATE':
              updatedRequestData.dateTo = message;
              setNewRequestData(updatedRequestData);
              addMessage("An attachment (like an event brochure or invitation) is often required. Do you want to upload one now?", false, { actions: [ { label: 'Yes, Upload', action: 'yes' }, { label: 'No, Skip', action: 'no' } ]});
              setConversationState('ONDUTY_AWAITING_ATTACHMENT');
              break;
          case 'ONDUTY_AWAITING_ATTACHMENT':
              if (lowerMessage === 'yes') {
                 addMessage("Please use the button below to upload your file.", false);
              } else {
                 handleSkipAttachment();
              }
              break;
        
        // --- GRIEVANCE FLOW ---
            case 'GRIEVANCE_AWAITING_TYPE':
                const types = getGrievanceTypes();
                const selectedType = types.find(t => t.name.toLowerCase() === lowerMessage);
                if (selectedType) {
                    updatedGrievanceData.grievanceType = selectedType;
                    updatedGrievanceData.fieldIndex = 0;
                    updatedGrievanceData.answers = {};
                    setGrievanceData(updatedGrievanceData);
                    askNextGrievanceQuestion(updatedGrievanceData);
                } else {
                    addMessage("Sorry, I don't recognize that grievance type. Please select one from the list by name or number.", false);
                }
                break;
            case 'GRIEVANCE_AWAITING_FIELD_INPUT':
                const { grievanceType, fieldIndex = 0, answers = {} } = updatedGrievanceData;
                if (grievanceType && fieldIndex < grievanceType.fields.length) {
                    const field = grievanceType.fields[fieldIndex];
                    answers[field.id] = message;
                    const newIndex = fieldIndex + 1;
                    const newData = { ...updatedGrievanceData, answers, fieldIndex: newIndex };
                    setGrievanceData(newData);
                    askNextGrievanceQuestion(newData);
                }
                break;

        // --- CONFIDENTIAL REPORT FLOW ---
            case 'CONFIDENTIAL_AWAITING_PERSON':
                updatedGrievanceData.answers = { ...(updatedGrievanceData.answers || {}), personInvolved: message };
                setGrievanceData(updatedGrievanceData);
                addMessage("Thank you. Please describe the incident in detail, including date, time, and location if possible.", false);
                setConversationState('CONFIDENTIAL_AWAITING_DESCRIPTION');
                break;
            case 'CONFIDENTIAL_AWAITING_DESCRIPTION':
                updatedGrievanceData.answers = { ...(updatedGrievanceData.answers || {}), description: message };
                setGrievanceData(updatedGrievanceData);
                addMessage("Do you have any evidence (like a screenshot or document) to upload?", false, { actions: [ { label: 'Yes, Upload', action: 'yes' }, { label: 'No, Skip', action: 'no' } ]});
                setConversationState('CONFIDENTIAL_AWAITING_EVIDENCE');
                break;
             case 'CONFIDENTIAL_AWAITING_EVIDENCE':
                if (lowerMessage === 'yes') {
                    addMessage("Please use the button below to upload your file.", false);
                } else {
                    handleSkipAttachment(true); // isGrievance = true
                }
                break;
            case 'CONFIDENTIAL_AWAITING_ANONYMOUS':
                 updatedGrievanceData.answers = { ...(updatedGrievanceData.answers || {}), isAnonymous: lowerMessage === 'yes' };
                 setGrievanceData(updatedGrievanceData);
                 proceedToConfirmation({ ...updatedGrievanceData, isConfidential: true });
                 break;

        // --- APPROVAL FLOW ---
            case 'APPROVAL_AWAITING_STATUS_TYPE':
                if (lowerMessage === 'pending' || lowerMessage === 'approved') {
                    updatedApprovalData.statusFilter = lowerMessage as 'Pending' | 'Approved';
                    if (lowerMessage === 'approved') {
                        const approvedRequests = getAllRequests().filter(r => r.status === 'Approved');
                        if (approvedRequests.length === 0) {
                            addMessage("There are no approved requests to show.", false);
                            resetConversation();
                        } else {
                            const list = approvedRequests.map((r, i) => `${i + 1}. **${r.id}**: ${r.requestType} from ${r.studentName}`).join('\n');
                            addMessage(`Here are the recently approved requests:\n${list}`, false);
                            resetConversation();
                        }
                    } else { // Pending
                        const requestTypes = ['Leave', 'Medical', 'On-Duty', 'Bonafide', 'Other', 'All'];
                         const numberedOptions = requestTypes.map((opt, i) => `${i + 1}. ${opt}`).join('\n');
                        addMessage(`Which type of pending requests do you want to see?\n${numberedOptions}`, false);
                        setLastOptions(requestTypes);
                        setConversationState('APPROVAL_AWAITING_REQUEST_TYPE_FILTER');
                    }
                     setApprovalData(updatedApprovalData);
                } else {
                     addMessage("Please choose either 'Pending' or 'Approved'.", false, { actions: [ { label: 'Pending', action: 'pending' }, { label: 'Approved', action: 'approved' } ] });
                }
                break;
            
            case 'APPROVAL_AWAITING_REQUEST_TYPE_FILTER':
                let requests = getAllRequests().filter(r => r.status === 'Pending');
                if (lowerMessage !== 'all') {
                    updatedApprovalData.typeFilter = lowerMessage;
                    requests = requests.filter(r => r.requestType.toLowerCase() === lowerMessage);
                }
                if (requests.length === 0) {
                     addMessage(`There are no pending requests of type "${message}".`, false);
                     resetConversation();
                } else {
                    const list = requests.map((r, i) => `${i + 1}. **${r.id}**: ${r.requestType} from ${r.studentName}`).join('\n');
                    addMessage(`Here are the pending requests:\n${list}\n\nTo take action, please type the Request ID or its number.`, false);
                    setLastOptions(requests.map(r => r.id));
                    setConversationState('APPROVAL_AWAITING_ID');
                }
                 setApprovalData(updatedApprovalData);
                break;
            
            case 'APPROVAL_AWAITING_ID':
                // This is now handled by the general REQ- ID check, but we keep a fallback.
                addMessage("Please provide a valid Request ID (e.g., REQ-123456) or a number from the list to take action.", false);
                break;
            case 'APPROVAL_AWAITING_ACTION':
                if (!approvalData.requestToActOn) {
                    addMessage("Something went wrong. Please start over.", false);
                    resetConversation();
                    break;
                }
                if (lowerMessage === 'approve') {
                    updateRequest({ ...approvalData.requestToActOn, status: 'Approved' });
                    saveNotification({
                        message: `Your request ${approvalData.requestToActOn.id} (${approvalData.requestToActOn.requestType}) has been approved.`,
                        targetUser: approvalData.requestToActOn.studentId,
                        type: 'request_approved'
                    });
                    addMessage(`Request **${approvalData.requestToActOn.id}** has been approved.`, false);
                    toast({ title: 'Request Approved' });
                    resetConversation();
                } else if (lowerMessage === 'reject') {
                    addMessage("Please provide a reason for the rejection.", false);
                    setConversationState('APPROVAL_AWAITING_REJECTION_REASON');
                } else {
                    addMessage("Please choose either 'Approve' or 'Reject'.", false, { actions: [ { label: 'Approve', action: 'approve' }, { label: 'Reject', action: 'reject' } ] });
                }
                break;
            case 'APPROVAL_AWAITING_REJECTION_REASON':
                if (!approvalData.requestToActOn) {
                    addMessage("Something went wrong. Please start over.", false);
                    resetConversation();
                    break;
                }
                updateRequest({ ...approvalData.requestToActOn, status: 'Rejected', rejectionReason: message });
                saveNotification({
                    message: `Your request ${approvalData.requestToActOn.id} (${approvalData.requestToActOn.requestType}) has been rejected. Reason: ${message}`,
                    targetUser: approvalData.requestToActOn.studentId,
                    type: 'request_rejected'
                });
                addMessage(`Request **${approvalData.requestToActOn.id}** has been rejected.`, false);
                toast({ title: 'Request Rejected' });
                resetConversation();
                break;
            
             // --- HOD FLOW ---
            case 'HOD_MONITOR_AWAITING_STUDENT':
                const studentsInDept = getAllStudents().filter(s => s.current && s.current.department === user.department);
                const selectedStudent = studentsInDept.find(s => s.current.username.toLowerCase() === lowerMessage || s.current.regNo.toLowerCase() === lowerMessage);
                if (selectedStudent && selectedStudent.current) {
                    const requests = getAllRequests().filter(r => r.studentId === selectedStudent.email);
                    const grievances = getAllGrievances().filter(g => g.userId === selectedStudent.email);
                    let details = `Details for **${selectedStudent.current.username}** (${selectedStudent.current.regNo}):\n`;
                    details += `- **Requests**: ${requests.length}\n`;
                    details += `- **Grievances**: ${grievances.length}\n\n`;
                    details += `You can view full details on the [Student Monitoring page](/hod/monitoring).`;
                    addMessage(details, false);
                } else {
                    addMessage("I couldn't find that student in your department. Please enter their full name or registration number, or choose a number from the list.", false);
                }
                break;
            case 'HOD_GROUP_MSG_AWAITING_TARGET':
                 const targetOptions = ['all_students', 'all_faculty', 'batch', 'section'];
                 const target = targetOptions.find(t => t.replace(/_/g, ' ') === lowerMessage);
                 if (target) {
                    updatedHodData.groupMessage = { targetType: target as any };
                    if (target === 'batch' || target === 'section') {
                        addMessage(`Okay, messaging a specific ${target}. What is the ${target} name/year? (e.g., A1 or 2021)`, false);
                        setConversationState('HOD_GROUP_MSG_AWAITING_TARGET_VALUE');
                    } else {
                        addMessage(`Okay, I will send a message to **${target.replace(/_/g, ' ')}**. What is the message?`, false);
                        setConversationState('HOD_GROUP_MSG_AWAITING_MESSAGE');
                    }
                    setHodData(updatedHodData);
                 } else {
                    addMessage("Please select a valid target group by name or number.", false);
                 }
                break;
            case 'HOD_GROUP_MSG_AWAITING_TARGET_VALUE':
                updatedHodData.groupMessage!.targetValue = message;
                setHodData(updatedHodData);
                addMessage(`Okay, targeting **${hodData.groupMessage?.targetType} ${message}**. What is your message?`, false);
                setConversationState('HOD_GROUP_MSG_AWAITING_MESSAGE');
                break;
            case 'HOD_GROUP_MSG_AWAITING_MESSAGE':
                 updatedHodData.groupMessage!.message = message;
                 setHodData(updatedHodData);
                 proceedToConfirmation({ groupMessage: updatedHodData.groupMessage });
                 break;


        // --- FINAL CONFIRMATION ---
          case 'AWAITING_CONFIRMATION':
               if (lowerMessage === 'yes') {
                   if (newRequestData.requestType) {
                       confirmAndSubmit(newRequestData);
                   } else if (grievanceData.grievanceType || grievanceData.isConfidential) {
                       confirmAndSubmitGrievance(grievanceData);
                   } else if (hodData.groupMessage) {
                       confirmAndSubmitHodMessage(hodData);
                   }
              } else {
                   addMessage("Okay, I've cancelled the operation. How can I help you?", false);
                   resetConversation();
              }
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
    if(lowerMessage.includes('new request') || lowerMessage.includes('submit request') || lowerMessage === '1') {
        const requestTypes = getWorkflows();
        const numberedOptions = requestTypes.map((w, i) => `${i + 1}. ${w.title} (\`${w.id}\`)`).join('\n');
        addMessage(`Sure, I can help with that. What type of request would you like to submit? You can say one of the following or enter the number:\n${numberedOptions}`, false);
        setLastOptions(requestTypes.map(w => w.id));
        setConversationState('AWAITING_REQUEST_TYPE');
        return;
    }
    
    // Check for grievance/report
    if (lowerMessage.includes('grievance') || lowerMessage === '4' || lowerMessage === '6') {
        const grievanceTypes = getGrievanceTypes();
        const numberedOptions = grievanceTypes.map((g, i) => `${i + 1}. ${g.name}`).join('\n');
        addMessage(`I can help with that. Which type of grievance would you like to file? You can reply with the name or number.\n${numberedOptions}`, false);
        setLastOptions(grievanceTypes.map(g => g.name));
        setConversationState('GRIEVANCE_AWAITING_TYPE');
        return;
    }
    if (lowerMessage.includes('confidential') || lowerMessage === '5') {
        let type: GrievanceData['confidentialType'] = 'default';
        if(lowerMessage.includes('harassment')) type = 'harassment';
        if(lowerMessage.includes('posh')) type = 'posh';
        if(lowerMessage.includes('ragging')) type = 'ragging';
        
        setGrievanceData({ isConfidential: true, confidentialType: type, answers: {} });
        addMessage(`I understand this is a sensitive matter. Your report will be confidential. First, please provide the name(s) of the person(s) involved.`, false);
        setConversationState('CONFIDENTIAL_AWAITING_PERSON');
        return;
    }

    // Check for notifications
    if (lowerMessage.includes('notification') || lowerMessage === '3') {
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
    if (lowerMessage.includes('feedback') || lowerMessage === 'feedback') {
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
    if (lowerMessage.includes('status') || lowerMessage.includes('my request') || lowerMessage === '2') {
        const myRequests = getAllRequests().filter(req => req.studentId === user.email);
        if (myRequests.length === 0) {
            addMessage("You haven't submitted any requests yet.", false);
        } else {
            const statusList = myRequests.map(req => `- Your request **${req.id}** (${req.requestType}) is currently **${req.status}**.`).join('\n');
            addMessage(`Here is the status of your recent requests:\n${statusList}\n\nTo get the QR code for an approved request, please type its ID (e.g., REQ-123456).`, false);
        }
        return;
    }
    
    // Check for workflow questions
    if (lowerMessage.includes('workflow') || lowerMessage.includes('process')) {
        const workflows = getWorkflows();
        const requestType = workflows.find(wf => lowerMessage.includes(wf.id));

        if (requestType) {
            addMessage(`The approval workflow for a **${requestType.title}** is: ${requestType.steps.join(' → ')}. The SLA for this request is ${requestType.sla} days.`, false);
        } else {
            const workflowList = workflows.map(wf => `- **${wf.title}**: ${wf.steps.join(' → ')}`).join('\n');
            addMessage(`I can provide details about specific workflows. Which one are you interested in?\nHere are the available workflows:\n${workflowList}`, false);
        }
        return;
    }
    
    // Check for login history
    if (lowerMessage.includes('login history') || lowerMessage.includes('activity') || lowerMessage.includes('security')) {
        const history = getLoginHistory().filter(h => h.userEmail === user.email);
        if (history.length === 0) {
            addMessage("I couldn't find any login history for your account.", false);
        } else {
            const historyList = history.slice(0, 5).map(h => `- **${h.time}**: Login from ${h.location} (${h.ip}). ID: \`${h.id}\``).join('\n');
            addMessage(`Here is your recent login history:\n${historyList}\n\nIf you see any suspicious activity, you can report it by sending me the **Log ID** (e.g., LOG-123456).`, false);
        }
        return;
    }
    
    // Check if user is reporting a log
    if (lowerMessage.startsWith('log-')) {
        const history = getLoginHistory();
        const logToReport = history.find(h => h.id.toLowerCase() === lowerMessage);
        if (logToReport) {
            const incidents = JSON.parse(localStorage.getItem("reportedIncidents") || "{}");
            const incidentId = `INC-${logToReport.id.split('-')[1]}`;
            incidents[logToReport.id] = { status: 'reported', incidentId, log: logToReport };
            localStorage.setItem("reportedIncidents", JSON.stringify(incidents));
            addMessage(`Thank you. I have reported log \`${logToReport.id}\` as a security incident with ID **${incidentId}**. You can track its status on the 'My Reported Incidents' page.`, false);
        } else {
            addMessage(`I couldn't find a login log with that ID. Please double-check and try again.`, false);
        }
        return;
    }

    // Faculty-specific commands
    if(user.role === 'faculty' || user.allowedRoles?.includes('faculty')) {
        if(lowerMessage.includes('approval') || lowerMessage.includes('approvals')) {
            const options = ['Pending', 'Approved'];
            const numberedOptions = options.map((opt, i) => `${i + 1}. ${opt}`).join('\n');
            addMessage(`Sure, I can show you the approval queue. Do you want to see pending or approved requests?\n${numberedOptions}`, false);
            setLastOptions(options);
            setConversationState('APPROVAL_AWAITING_STATUS_TYPE');
            return;
        }

        if(lowerMessage.includes('mentees') || lowerMessage.includes('my mentees')) {
            const mappings = getFacultyMappings();
            const myMentees = Object.entries(mappings).filter(([, mapping]) => mapping.facultyId === user.email).map(([groupKey]) => groupKey);
            if(myMentees.length === 0) {
                addMessage("You are not currently assigned as an advisor to any student groups.", false);
            } else {
                const students = getAllStudents();
                const menteeList = students.filter(s => s.current && myMentees.includes(`${s.current.department.toUpperCase()}-${s.current.section}`));
                if(menteeList.length === 0) {
                    addMessage("You are assigned to groups, but no students from those groups are currently onboarded.", false);
                } else {
                    const studentNames = menteeList.map(s => `- ${s.current.username} (${s.current.regNo})`).join('\n');
                    addMessage(`Here are your assigned mentees:\n${studentNames}\n\nYou can see more details on the [My Mentees page](/faculty/my-mentees).`, false);
                }
            }
            return;
        }
    }

    // HOD-specific commands
     if(user.role === 'hod' || user.allowedRoles?.includes('hod')) {
        if(lowerMessage.includes('monitor student') || lowerMessage === '1') {
            const studentsInDept = getAllStudents().filter(s => s.current && s.current.department === user.department);
            if (studentsInDept.length === 0) {
                addMessage("There are no students currently onboarded in your department.", false);
            } else {
                const list = studentsInDept.map((s, i) => `${i+1}. ${s.current.username} (${s.current.regNo})`).join('\n');
                addMessage(`Here are the students in your department. To see details, please reply with the student's name, registration number, or their number from this list.\n${list}`, false);
                setLastOptions(studentsInDept.map(s => s.current.username));
                setConversationState('HOD_MONITOR_AWAITING_STUDENT');
            }
            return;
        }
        if(lowerMessage.includes('group message') || lowerMessage === '2') {
             const options = ['All Students', 'All Faculty', 'Batch', 'Section'];
             const numberedOptions = options.map((opt, i) => `${i + 1}. ${opt}`).join('\n');
             addMessage(`Who would you like to send a message to?\n${numberedOptions}`, false);
             setLastOptions(options.map(o => o.toLowerCase()));
             setConversationState('HOD_GROUP_MSG_AWAITING_TARGET');
             return;
        }
    }


    // Greeting
    if (lowerMessage.includes('hello') || lowerMessage.includes('hi')) {
        addMessage("Hello! How can I assist you with your service requests, notifications, or feedback today?", false);
        return;
    }

    addMessage("I'm sorry, I can only help with submitting requests, checking notifications, or asking about workflows. Please try asking something like 'Submit a new request' or 'Do I have any notifications?'.", false);
}

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => {
        const fileDataUrl = e.target?.result as string;
        
        if(grievanceData.isConfidential) {
             const updatedGrievanceData = {
                ...grievanceData,
                attachmentName: file.name,
                answers: { ...grievanceData.answers, evidence: fileDataUrl }
            };
            setGrievanceData(updatedGrievanceData);
            addMessage(`Attachment "${file.name}" has been added.`, false);
            addMessage("Would you like to submit this report anonymously? This means your name and user ID will not be attached to the report.", false, { actions: [ { label: 'Yes, Submit Anonymously', action: 'yes' }, { label: 'No, Submit with My Name', action: 'no' } ] });
            setConversationState('CONFIDENTIAL_AWAITING_ANONYMOUS');
        } else {
            const updatedData = {
              ...newRequestData,
              attachment: fileDataUrl,
              attachmentName: file.name,
            };
            setNewRequestData(updatedData);
            addMessage(`Attachment "${file.name}" has been added.`, false);
            // Move to final confirmation
            proceedToConfirmation(updatedData);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSkipAttachment = (isGrievance = false) => {
       if (isGrievance) {
            const updatedData = { ...grievanceData, attachment: null, attachmentName: "" };
            setGrievanceData(updatedData);
            addMessage("Okay, skipping the attachment.", false);
            addMessage("Would you like to submit this report anonymously? This means your name and user ID will not be attached to the report.", false, { actions: [ { label: 'Yes, Submit Anonymously', action: 'yes' }, { label: 'No, Submit with My Name', action: 'no' } ] });
            setConversationState('CONFIDENTIAL_AWAITING_ANONYMOUS');
       } else {
            const updatedData = {
                ...newRequestData,
                attachment: null,
                attachmentName: "",
                };
            setNewRequestData(updatedData);
            addMessage("Okay, skipping the attachment.", false);
            proceedToConfirmation(updatedData);
       }
  };

  const handleActionClick = (action: string) => {
    handleSend(action);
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
  
  const handleSend = async (textOverride?: string) => {
    const messageToSend = textOverride || input;
    if (messageToSend.trim() === "") return;

    if (!textOverride) {
        addMessage(messageToSend, true);
    }
    
    setIsBotTyping(true);
    setInput("");

    // Simulate thinking time
    setTimeout(() => {
        handleStatefulResponse(messageToSend);
        setIsBotTyping(false);
    }, 500);
  };

  const isAwaitingAttachment = conversationState.endsWith('_AWAITING_ATTACHMENT') || conversationState === 'CONFIDENTIAL_AWAITING_EVIDENCE';
  
  const isFaculty = user.role === 'faculty' || user.allowedRoles?.includes('faculty');
  const isAdmin = user.role === 'admin' || user.allowedRoles?.includes('admin');
  const isStudent = user.role === 'student' || user.allowedRoles?.includes('student');
  const isHod = user.role === 'hod' || user.allowedRoles?.includes('hod');

  let currentActions = [];
    if(isStudent && !isFaculty && !isAdmin) currentActions.push(...initialActions);
    if(isFaculty) currentActions.push(...facultyActions);
    if(isAdmin) currentActions.push(...adminActions);
    if(isHod) currentActions.push(...hodActions);
    
    // De-duplicate actions based on href or action function
    const uniqueActions = [];
    const seenActions = new Set();
    for (const action of currentActions) {
        const identifier = (action as any).href || (action as any).action().toString();
        if (!seenActions.has(identifier)) {
            uniqueActions.push(action);
            seenActions.add(identifier);
        }
    }
    currentActions = uniqueActions;

  const showInitialActions = conversationState === 'IDLE' && messages.length > 0;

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
              Your helper for service requests & workflows.
            </SheetDescription>
          </SheetHeader>
          <ScrollArea className="flex-1 px-4" ref={scrollAreaRef}>
              <div className="space-y-6 py-6">
                {messages.map((message, index) => (
                  <div key={message.id} 
                    className={cn(
                        "flex flex-col items-start gap-3 max-w-[85%] animate-in fade-in-25 slide-in-from-bottom-4 duration-300", 
                        message.isUser ? "ml-auto items-end" : "mr-auto"
                    )}
                    style={{animationDelay: `${index * 50}ms`}}
                  >
                    <div className={cn("flex items-start gap-3", message.isUser ? "flex-row-reverse" : "flex-row")}>
                        <Avatar className={cn("h-8 w-8 shadow-sm shrink-0", message.isUser ? "bg-accent text-accent-foreground" : "bg-primary text-primary-foreground")}>
                            <AvatarFallback>{message.isUser ? <User size={18}/> : <Bot size={18}/>}</AvatarFallback>
                        </Avatar>
                        <div 
                            className={cn(
                                "rounded-2xl p-3 text-sm shadow-md whitespace-pre-wrap", 
                                 message.isUser ? "rounded-br-none bg-primary text-primary-foreground" : "rounded-bl-none bg-card text-card-foreground border"
                            )}
                        >
                        <MarkdownContent content={message.text} />
                        {message.qrCodeDataUrl && <img src={message.qrCodeDataUrl} alt="QR Code" className="mt-2 rounded-lg bg-white p-1" />}
                        </div>
                    </div>
                     {message.actions && (
                        <div className="flex flex-wrap gap-2 mt-2" style={{marginLeft: message.isUser ? 'auto' : '2.75rem'}}>
                            {message.actions.map((action, i) => (
                                <Button key={i} size="sm" variant="outline" onClick={() => handleActionClick(action.action)} className="bg-background/80">
                                    {action.action === 'approve' && <CheckCircle className="mr-2 h-4 w-4 text-green-500" />}
                                    {action.action === 'reject' && <XCircle className="mr-2 h-4 w-4 text-red-500" />}
                                    {action.label}
                                </Button>
                            ))}
                        </div>
                    )}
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
                 {showInitialActions && !isBotTyping && (
                    <div className="space-y-2 animate-in fade-in-50 duration-500">
                        {currentActions.map((action, index) => (
                            <Button 
                                key={(action as any).id} 
                                variant="outline" 
                                className="w-full justify-start h-auto py-2"
                                onClick={() => (action as any).href ? window.location.href = (action as any).href : handleActionClick((action as any).action())}
                            >
                                <((action as any).icon) className="mr-3 h-4 w-4 text-primary/80" />
                                {`${index + 1}. ${(action as any).label}`}
                            </Button>
                        ))}
                    </div>
                 )}
              </div>
            </ScrollArea>
             <div className="px-6 py-4 border-t bg-background/70">
                {isAwaitingAttachment ? (
                    <div className="flex items-center gap-2">
                        <Button className="w-full" onClick={() => fileInputRef.current?.click()}>
                            <Upload className="mr-2 h-4 w-4" />
                            Upload File
                        </Button>
                        <Button variant="outline" className="w-full" onClick={() => handleSkipAttachment(grievanceData.isConfidential)}>
                            Skip
                        </Button>
                        <input
                            type="file"
                            ref={fileInputRef}
                            onChange={handleFileChange}
                            className="hidden"
                        />
                    </div>
                ) : (
                    <div className="flex items-center gap-2">
                    <Input
                        value={input}
                        onChange={(e) => setInput(e.target.value)}
                        onKeyPress={(e) => e.key === 'Enter' && handleSend()}
                        placeholder="Ask about your requests..."
                        className="bg-background focus:bg-white"
                        disabled={isBotTyping || showInitialActions}
                    />
                    <Button onClick={() => handleSend()} size="icon" className="shrink-0" disabled={isBotTyping || !input.trim()}>
                        <Send className="h-4 w-4" />
                        <span className="sr-only">Send</span>
                    </Button>
                    </div>
                )}
            </div>
        </SheetContent>
      </Sheet>
    </>
  );
}
