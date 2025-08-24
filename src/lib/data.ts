
import type { LucideIcon } from 'lucide-react';
import { CheckCircle, Clock, FileText, Send, XCircle, UserX, ShieldQuestion } from 'lucide-react';

export interface SlaData {
  name: string;
  value: number;
  fill: string;
}

export interface RequestTypeData {
    name: string;
    value: number;
    fill: string;
}

export interface User {
    name: string;
    email: string;
    role: 'student' | 'faculty' | 'developer' | 'admin' | 'auditor';
    password?: string;
}

// These interfaces are now primarily for type-checking and are no longer the source of data.
export interface UserRequest {
    id: string;
    requestType: string;
    reason?: string;
    subject?: string;
    requestText?: string;
    dates?: { from: Date; to?: Date };
    studentId: string;
    studentName: string;
    status: 'Approved' | 'Pending' | 'Rejected';
    createdAt: string;
    updatedAt: string;
    approverId?: string;
    approverName?: string;
    approvalTimestamp?: string;
    signatureId?: string;
    attachmentUrl?: string; // To store the base64 data URL of the file
    attachmentName?: string; // To store the original file name
    eventName?: string;
    eventPlace?: string;
    dateFrom?: string;
    dateTo?: string;
}

export interface ApprovalItem extends UserRequest {}

export interface NotificationItem {
    id: number;
    icon: LucideIcon;
    message: string;
    time: string;
    read: boolean;
}

export interface LoginHistoryEntry {
    id: string;
    ip: string;
    location: string;
    time: string;
    status: 'Success' | 'Failed';
    activity: string;
    api: string;
    userId: 'student' | 'faculty' | 'developer' | 'admin' | 'auditor'; // To link log to user
}

export interface VerificationLog {
    id: string;
    documentId: string;
    scannerId: string;
    scannerName: string;
    scanTimestamp: string;
}

export const slaComplianceData: SlaData[] = [
  { name: 'On Time', value: 400, fill: 'hsl(var(--chart-2))' },
  { name: 'Near SLA', value: 30, fill: 'hsl(var(--chart-3))' },
  { name: 'Breached', value: 15, fill: 'hsl(var(--chart-5))' },
];

export const requestsByTypeData: RequestTypeData[] = [
  { name: 'Leave', value: 150, fill: 'hsl(var(--chart-1))' },
  { name: 'Medical', value: 80, fill: 'hsl(var(--chart-2))' },
  { name: 'On-Duty', value: 120, fill: 'hsl(var(--chart-3))' },
  { name: 'Certificate', value: 95, fill: 'hsl(var(--chart-4))' },
];

// Dummy notifications are kept for now, but other data is dynamic.
export const notifications: NotificationItem[] = [
  { id: 1, icon: CheckCircle, message: "Your request REQ-001 has been approved.", time: "2 hours ago", read: false },
  { id: 2, icon: XCircle, message: "Your request REQ-003 was rejected by HOD.", time: "1 day ago", read: false },
  { id: 3, icon: Send, message: "New request REQ-005 from Charlie Brown is pending your approval.", time: "3 days ago", read: true },
  { id: 4, icon: Clock, message: "SLA for request REQ-002 is nearing.", time: "4 days ago", read: true },
  { id: 5, icon: FileText, message: "A new policy for Medical Leave has been published.", time: "5 days ago", read: true },
  { id: 6, icon: UserX, message: "Your log report for LOG-e5f6g has been submitted to the security team.", time: "6 days ago", read: true },
  { id: 7, icon: ShieldQuestion, message: "Your reported incident INC-a8b3f has been resolved. Please provide feedback.", time: "1 hour ago", read: false },
];

export const loginHistory: LoginHistoryEntry[] = [
    {
      id: 'LOG-a8b3f',
      ip: '192.168.1.10',
      location: 'New York, USA',
      time: '2024-07-24 10:30 AM',
      status: 'Success',
      activity: 'User logged in successfully.',
      api: 'POST /api/auth/login',
      userId: 'student'
    },
    {
      id: 'LOG-c2d4e',
      ip: '10.0.0.5',
      location: 'London, UK',
      time: '2024-07-23 05:45 PM',
      status: 'Success',
      activity: 'Viewed approvals queue.',
      api: 'GET /api/approvals',
      userId: 'faculty'
     },
    {
      id: 'LOG-e5f6g',
      ip: '172.16.0.20',
      location: 'Tokyo, Japan',
      time: '2024-07-22 09:00 AM',
      status: 'Failed',
      activity: 'Failed login attempt (invalid password).',
      api: 'POST /api/auth/login',
      userId: 'student'
    },
    {
      id: 'LOG-h7i8j',
      ip: '192.168.1.10',
      location: 'New York, USA',
      time: '2024-07-21 11:15 PM',
      status: 'Success',
      activity: 'Submitted new leave request REQ-005.',
      api: 'POST /api/requests',
      userId: 'student'
    },
    {
      id: 'LOG-k9l0m',
      ip: '203.0.113.45',
      location: 'Sydney, Australia',
      time: '2024-07-25 02:00 PM',
      status: 'Success',
      activity: 'Accessed developer console.',
      api: 'GET /developer',
      userId: 'developer'
    }
]

export const getStatusClass = (status: UserRequest['status']) => {
    switch (status) {
      case 'Approved': return 'text-green-700 bg-green-50 border-green-200 dark:text-green-300 dark:bg-green-900/20 dark:border-green-800';
      case 'Pending': return 'text-yellow-700 bg-yellow-50 border-yellow-200 dark:text-yellow-300 dark:bg-yellow-900/20 dark:border-yellow-800';
      case 'Rejected': return 'text-red-700 bg-red-50 border-red-200 dark:text-red-300 dark:bg-red-900/20 dark:border-red-800';
      default: return 'bg-secondary text-secondary-foreground';
    }
};

// This function is no longer needed as SLA is not part of the base request object anymore.
// Keeping it to avoid breaking other components that might still reference it temporarily.
export const getSlaClass = (sla: string) => {
    if (!sla) return 'bg-secondary text-secondary-foreground';
    if (sla.toLowerCase().includes('breached')) return 'text-red-700 bg-red-50 border-red-200 dark:text-red-300 dark:bg-red-900/20 dark:border-red-800';
    if (sla.toLowerCase().includes('hour') || sla.toLowerCase().includes('near')) return 'text-yellow-700 bg-yellow-50 border-yellow-200 dark:text-yellow-300 dark:bg-yellow-900/20 dark:border-yellow-800';
    if (sla.toLowerCase().includes('on time')) return 'text-green-700 bg-green-50 border-green-200 dark:text-green-300 dark:bg-green-900/20 dark:border-green-800';
    return 'bg-secondary text-secondary-foreground';
};

    