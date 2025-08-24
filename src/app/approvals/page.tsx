
"use client";

import { useEffect, useState } from "react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Check, X } from "lucide-react"
import type { ApprovalItem, UserRequest } from "@/lib/data";
import { getAllRequests, updateRequest } from "@/lib/storage";
import { useToast } from "@/hooks/use-toast";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog"
import { roleDetails } from "@/components/user-nav";

export default function ApprovalsPage() {
  const [approvalQueue, setApprovalQueue] = useState<ApprovalItem[]>([]);
  const [userRole, setUserRole] = useState<keyof typeof roleDetails | null>(null);
  const { toast } = useToast();

  useEffect(() => {
    const role = localStorage.getItem("userRole") as keyof typeof roleDetails;
    setUserRole(role);
    const allRequests = getAllRequests();
    setApprovalQueue(allRequests.filter(req => req.status === 'Pending'));
  }, []);

  const handleAction = (request: UserRequest, action: 'Approved' | 'Rejected') => {
    const approver = userRole ? roleDetails[userRole] : null;
    if (!approver) {
      toast({
        variant: "destructive",
        title: "Error",
        description: "Could not identify approver.",
      });
      return;
    }
    
    const updatedRequest: UserRequest = {
      ...request,
      status: action,
      approverId: userRole!,
      approverName: approver.name,
      approvalTimestamp: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      signatureId: action === 'Approved' ? `SIG-${request.id}-${Date.now()}` : undefined
    };

    updateRequest(updatedRequest);

    // Refresh the queue
    setApprovalQueue(prev => prev.filter(r => r.id !== request.id));

    toast({
      title: `Request ${action}`,
      description: `Request ID ${request.id} has been ${action.toLowerCase()}.`,
    });
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold font-headline">Approval Queue</h1>
        <p className="text-muted-foreground">Review and act on requests pending your approval.</p>
      </div>
      <Card>
        <CardHeader>
          <CardTitle>Pending Requests</CardTitle>
          <CardDescription>
            {approvalQueue.length > 0
              ? "Requests that require your attention are listed below."
              : "There are no pending requests in the queue."}
          </CardDescription>
        </CardHeader>
        <CardContent>
          {approvalQueue.length > 0 ? (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Request ID</TableHead>
                  <TableHead>Student</TableHead>
                  <TableHead>Type</TableHead>
                  <TableHead>Submitted On</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {approvalQueue.map((request) => (
                  <TableRow key={request.id}>
                    <TableCell className="font-medium">{request.id}</TableCell>
                    <TableCell>{request.studentName}</TableCell>
                    <TableCell>{request.requestType}</TableCell>
                    <TableCell>{new Date(request.createdAt).toLocaleDateString()}</TableCell>
                    <TableCell className="text-right space-x-2">
                       <AlertDialog>
                        <AlertDialogTrigger asChild>
                           <Button variant="outline" size="sm" className="bg-green-50 hover:bg-green-100 text-green-700 border-green-200">
                            <Check className="h-4 w-4 mr-1" />
                            Approve
                          </Button>
                        </AlertDialogTrigger>
                        <AlertDialogContent>
                          <AlertDialogHeader>
                            <AlertDialogTitle>Confirm Approval</AlertDialogTitle>
                            <AlertDialogDescription>
                              Are you sure you want to approve this request? This action will generate a signed document and cannot be undone.
                            </AlertDialogDescription>
                          </AlertDialogHeader>
                          <AlertDialogFooter>
                            <AlertDialogCancel>Cancel</AlertDialogCancel>
                            <AlertDialogAction onClick={() => handleAction(request, 'Approved')}>Yes, Approve</AlertDialogAction>
                          </AlertDialogFooter>
                        </AlertDialogContent>
                      </AlertDialog>
                      <AlertDialog>
                        <AlertDialogTrigger asChild>
                          <Button variant="outline" size="sm" className="bg-red-50 hover:bg-red-100 text-red-700 border-red-200">
                            <X className="h-4 w-4 mr-1" />
                            Reject
                          </Button>
                        </AlertDialogTrigger>
                         <AlertDialogContent>
                          <AlertDialogHeader>
                            <AlertDialogTitle>Confirm Rejection</AlertDialogTitle>
                            <AlertDialogDescription>
                              Are you sure you want to reject this request? This action cannot be undone.
                            </AlertDialogDescription>
                          </AlertDialogHeader>
                          <AlertDialogFooter>
                            <AlertDialogCancel>Cancel</AlertDialogCancel>
                            <AlertDialogAction onClick={() => handleAction(request, 'Rejected')} className="bg-destructive text-destructive-foreground">Yes, Reject</AlertDialogAction>
                          </AlertDialogFooter>
                        </AlertDialogContent>
                      </AlertDialog>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
           ) : (
            <div className="text-center text-muted-foreground py-12">
              <p>The approval queue is empty. Great job!</p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
