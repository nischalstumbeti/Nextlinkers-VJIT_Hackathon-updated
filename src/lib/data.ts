import { CheckCircle, Clock, FileText, Send, XCircle } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';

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

export interface UserRequest {
    id: string;
    type: string;
    status: 'Approved' | 'Pending' | 'Rejected' | 'In Progress';
    sla: string;
    lastAction: string;
}

export interface ApprovalItem {
    id: string;
    student: string;
    type: string;
    submitted: string;
    sla: string;
}

export interface NotificationItem {
    id: number;
    icon: LucideIcon;
    message: string;
    time: string;
    read: boolean;
}

export const slaComplianceData: SlaData[] = [
  { name: 'On Time', value: 400, fill: 'hsl(var(--chart-2))' },
  { name: 'Near SLA', value: 30, fill: 'hsl(var(--chart-4))' },
  { name: 'Breached', value: 15, fill: 'hsl(var(--chart-1))' },
];

export const requestsByTypeData: RequestTypeData[] = [
  { name: 'Leave', value: 150, fill: 'hsl(var(--chart-1))' },
  { name: 'Medical', value: 80, fill: 'hsl(var(--chart-2))' },
  { name: 'On-Duty', value: 120, fill: 'hsl(var(--chart-3))' },
  { name: 'Certificate', value: 95, fill: 'hsl(var(--chart-4))' },
];

export const userRequests: UserRequest[] = [
  { id: 'REQ-001', type: 'Medical Leave', status: 'Approved', sla: 'On Time', lastAction: '2024-07-20' },
  { id: 'REQ-002', type: 'Certificate', status: 'Pending', sla: '2 days left', lastAction: '2024-07-22' },
  { id: 'REQ-003', type: 'On-Duty', status: 'Rejected', sla: 'N/A', lastAction: '2024-07-19' },
  { id: 'REQ-004', type: 'Medical Leave', status: 'Pending', sla: '5 hours left', lastAction: '2024-07-23' },
  { id: 'REQ-007', type: 'Fee Challan', status: 'Approved', sla: 'On Time', lastAction: '2024-07-21' },
];

export const approvalQueue: ApprovalItem[] = [
    { id: 'REQ-002', student: 'Alice Johnson', type: 'Certificate', submitted: '2024-07-22', sla: '2 days left' },
    { id: 'REQ-004', student: 'Bob Williams', type: 'Medical Leave', submitted: '2024-07-23', sla: '5 hours left' },
    { id: 'REQ-005', student: 'Charlie Brown', type: 'ID Card Reissue', submitted: '2024-07-23', sla: '1 day left' },
];

export const notifications: NotificationItem[] = [
  { id: 1, icon: CheckCircle, message: "Your request REQ-001 has been approved.", time: "2 hours ago", read: false },
  { id: 2, icon: XCircle, message: "Your request REQ-003 was rejected by HOD.", time: "1 day ago", read: false },
  { id: 3, icon: Send, message: "New request REQ-005 from Charlie Brown is pending your approval.", time: "3 days ago", read: true },
  { id: 4, icon: Clock, message: "SLA for request REQ-002 is nearing.", time: "4 days ago", read: true },
  { id: 5, icon: FileText, message: "A new policy for Medical Leave has been published.", time: "5 days ago", read: true },
];

export const getStatusClass = (status: UserRequest['status']) => {
    switch (status) {
      case 'Approved': return 'bg-green-100 text-green-800 border-green-200 dark:bg-green-900/50 dark:text-green-300 dark:border-green-800';
      case 'Pending': return 'bg-yellow-100 text-yellow-800 border-yellow-200 dark:bg-yellow-900/50 dark:text-yellow-300 dark:border-yellow-800';
      case 'Rejected': return 'bg-red-100 text-red-800 border-red-200 dark:bg-red-900/50 dark:text-red-300 dark:border-red-800';
      default: return 'bg-secondary text-secondary-foreground';
    }
};

export const getSlaClass = (sla: string) => {
    if (sla.toLowerCase().includes('breached')) return 'bg-red-100 text-red-800 border-red-200 dark:bg-red-900/50 dark:text-red-300 dark:border-red-800';
    if (sla.toLowerCase().includes('hour') || sla.toLowerCase().includes('near')) return 'bg-yellow-100 text-yellow-800 border-yellow-200 dark:bg-yellow-900/50 dark:text-yellow-300 dark:border-yellow-800';
    if (sla.toLowerCase().includes('on time')) return 'bg-green-100 text-green-800 border-green-200 dark:bg-green-900/50 dark:text-green-300 dark:border-green-800';
    return 'bg-secondary text-secondary-foreground';
};
