
"use client";

import { useState, useEffect } from "react";
import {
  Table,
  TableBody,
  TableCell,
  TableHeader,
  TableRow,
  TableHead,
} from "@/components/ui/table"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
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
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion"
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { ShieldCheck, ShieldAlert, AlertCircle, ThumbsUp, ThumbsDown } from "lucide-react";
import { getLoginHistory } from "@/lib/storage";
import type { LoginHistoryEntry } from "@/lib/data";
import { Badge } from "@/components/ui/badge";

type IncidentStatus = 'reported' | 'resolved' | 'feedback_submitted';

interface StoredIncidents {
  [key: string]: {
    status: IncidentStatus;
    incidentId: string;
    log: LoginHistoryEntry;
  }
}

export default function LoginHistoryPage() {
  const { toast } = useToast();
  const [history, setHistory] = useState<LoginHistoryEntry[]>([]);
  const [incidents, setIncidents] = useState<StoredIncidents>({});
  const [isFeedbackDialogOpen, setIsFeedbackDialogOpen] = useState(false);
  const [currentIncidentId, setCurrentIncidentId] = useState<string | null>(null);
  
  useEffect(() => {
    const storedIncidents = JSON.parse(localStorage.getItem("reportedIncidents") || "{}");
    setIncidents(storedIncidents);
    // Fetch real history
    setHistory(getLoginHistory());
  }, []);

  const handleReportClick = (log: LoginHistoryEntry) => {
    const incidentId = `INC-${log.id.split('-')[1]}`;
    const newIncidents: StoredIncidents = {
      ...incidents,
      [log.id]: { status: 'reported', incidentId, log }
    };
    localStorage.setItem("reportedIncidents", JSON.stringify(newIncidents));
    setIncidents(newIncidents);
    toast({
      title: "Log Reported",
      description: `Thank you for informing us. Your report for incident ${incidentId} has been sent to the security team.`,
    });
  };

  const openFeedbackDialog = (logId: string) => {
    setCurrentIncidentId(logId);
    setIsFeedbackDialogOpen(true);
  }

  const handleFeedbackSubmit = (feedback: 'good' | 'bad') => {
    if (currentIncidentId) {
      const updatedIncidents = { ...incidents };
      updatedIncidents[currentIncidentId].status = 'feedback_submitted';
      
      const adminFeedback = JSON.parse(localStorage.getItem("adminSecurityFeedback") || "[]");
      adminFeedback.push({
          incidentId: updatedIncidents[currentIncidentId].incidentId,
          logId: currentIncidentId,
          feedback,
          timestamp: new Date().toISOString()
      });
      localStorage.setItem("adminSecurityFeedback", JSON.stringify(adminFeedback));
      localStorage.setItem("reportedIncidents", JSON.stringify(updatedIncidents));
      setIncidents(updatedIncidents);
      
      toast({
          title: "Feedback Submitted",
          description: "Thank you for your feedback. The admin team has been notified."
      });
    }
    setIsFeedbackDialogOpen(false);
    setCurrentIncidentId(null);
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold font-headline">Login History</h1>
        <p className="text-muted-foreground">Review recent login activity on your account.</p>
      </div>
      <Card>
        <CardHeader>
          <CardTitle>Recent Activity</CardTitle>
          <CardDescription>A log of recent actions and login attempts. Expand each row for details.</CardDescription>
        </CardHeader>
        <CardContent>
          {history.length > 0 ? (
            <>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="w-1/4">IP Address</TableHead>
                    <TableHead className="w-1/4">Location</TableHead>
                    <TableHead className="w-1/4">Date & Time</TableHead>
                    <TableHead className="w-1/4">Status</TableHead>
                    <TableHead className="w-[100px] text-right"></TableHead>
                  </TableRow>
                </TableHeader>
              </Table>
              <Accordion type="single" collapsible className="w-full">
                {history.map((entry) => (
                  <AccordionItem value={entry.id} key={entry.id} className="border-b">
                    <AccordionTrigger className="hover:no-underline py-0">
                      <div className="w-full">
                        <Table className="bg-transparent hover:bg-transparent">
                            <TableBody>
                                <TableRow className="border-none hover:bg-transparent">
                                  <TableCell className="w-1/4 font-mono">{entry.ip}</TableCell>
                                    <TableCell className="w-1/4">{entry.location}</TableCell>
                                    <TableCell className="w-1/4">{entry.time}</TableCell>
                                    <TableCell className="w-1/4">
                                        <div className="flex items-center gap-2">
                                            {entry.status === 'Success' ? <ShieldCheck className="h-4 w-4 text-green-500" /> : <ShieldAlert className="h-4 w-4 text-red-500" />}
                                            <span>{entry.status}</span>
                                        </div>
                                    </TableCell>
                                  <TableCell className="w-[100px] text-right">
                                      {incidents[entry.id] && (
                                        <Badge variant={incidents[entry.id].status === 'resolved' ? "secondary" : "outline"} className={incidents[entry.id].status === 'resolved' ? 'border-blue-600 bg-blue-50 text-blue-700' : ''}>
                                          {incidents[entry.id].status === 'reported' && 'Reported'}
                                          {incidents[entry.id].status === 'resolved' && 'Resolved'}
                                          {incidents[entry.id].status === 'feedback_submitted' && 'Feedback Sent'}
                                        </Badge>
                                      )}
                                  </TableCell>
                                </TableRow>
                            </TableBody>
                        </Table>
                      </div>
                    </AccordionTrigger>
                    <AccordionContent>
                      <div className="p-4 bg-muted/50 rounded-md ml-4 -mt-2">
                        <h4 className="font-semibold mb-2 text-sm">Log Details (ID: {entry.id})</h4>
                        <div className="grid grid-cols-2 gap-x-4 gap-y-2 text-sm">
                            <p><strong className="text-muted-foreground">User:</strong> {entry.userEmail}</p>
                            <p><strong className="text-muted-foreground">Activity:</strong> {entry.activity}</p>
                            <p><strong className="text-muted-foreground">API Endpoint:</strong> <span className="font-mono text-xs">{entry.api}</span></p>
                        </div>

                          {incidents[entry.id]?.status === 'resolved' ? (
                            <Button variant="secondary" size="sm" className="mt-4" onClick={() => openFeedbackDialog(entry.id)}>
                                Provide Feedback on Resolution
                            </Button>
                          ) : (
                            <AlertDialog>
                              <AlertDialogTrigger asChild>
                                  <Button variant="outline" size="sm" className="mt-4" disabled={!!incidents[entry.id]}>
                                      <AlertCircle className="mr-2 h-4 w-4" />
                                      {incidents[entry.id] ? 'Log Already Reported' : 'Report this Log'}
                                  </Button>
                              </AlertDialogTrigger>
                              <AlertDialogContent>
                                  <AlertDialogHeader>
                                      <AlertDialogTitle>Are you sure you want to report this log?</AlertDialogTitle>
                                      <AlertDialogDescription>
                                          This action will flag this log entry as potentially unauthorized and create a security incident ticket. A developer will review the activity.
                                      </AlertDialogDescription>
                                  </AlertDialogHeader>
                                  <AlertDialogFooter>
                                      <AlertDialogCancel>Cancel</AlertDialogCancel>
                                      <AlertDialogAction onClick={() => handleReportClick(entry)}>
                                          Yes, Report Log
                                      </AlertDialogAction>
                                  </AlertDialogFooter>
                              </AlertDialogContent>
                          </AlertDialog>
                          )}
                      </div>
                    </AccordionContent>
                  </AccordionItem>
                ))}
              </Accordion>
            </>
          ) : (
            <p className="text-center py-12 text-muted-foreground">No login history recorded yet.</p>
          )}
        </CardContent>
      </Card>
      
      <Dialog open={isFeedbackDialogOpen} onOpenChange={setIsFeedbackDialogOpen}>
        <DialogContent>
            <DialogHeader>
                <DialogTitle>Resolution Feedback</DialogTitle>
                <DialogDescription>
                    Please let us know if you were satisfied with the resolution for incident {currentIncidentId && incidents[currentIncidentId]?.incidentId}.
                </DialogDescription>
            </DialogHeader>
            <div className="flex justify-center gap-4 py-4">
                <Button variant="outline" size="lg" onClick={() => handleFeedbackSubmit('good')}>
                    <ThumbsUp className="mr-2 h-5 w-5 text-green-600" />
                    Satisfied
                </Button>
                <Button variant="outline" size="lg" onClick={() => handleFeedbackSubmit('bad')}>
                     <ThumbsDown className="mr-2 h-5 w-5 text-red-600" />
                    Not Satisfied
                </Button>
            </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}
