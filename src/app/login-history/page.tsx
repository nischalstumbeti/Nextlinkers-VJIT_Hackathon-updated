
"use client";

import { useState } from "react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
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
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion"
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { ShieldCheck, ShieldAlert, AlertCircle } from "lucide-react";
import { loginHistory } from "@/lib/data";

export default function LoginHistoryPage() {
  const { toast } = useToast();

  const handleReport = (logId: string) => {
    // In a real app, this would be a server action.
    // For this prototype, we'll use localStorage to track reported logs.
    const reportedLogs = JSON.parse(localStorage.getItem("reportedLogs") || "[]");
    if (!reportedLogs.includes(logId)) {
      reportedLogs.push(logId);
      localStorage.setItem("reportedLogs", JSON.stringify(reportedLogs));
    }

    toast({
      title: "Log Reported",
      description: "Thank you for informing us. Your report has been sent to the security team for review.",
    });
  };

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
          <Accordion type="single" collapsible className="w-full">
            {loginHistory.map((entry) => (
              <AccordionItem value={entry.id} key={entry.id} className="border-b">
                <AccordionTrigger className="hover:no-underline">
                   <div className="w-full">
                     <Table>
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
                            </TableRow>
                        </TableBody>
                     </Table>
                   </div>
                </AccordionTrigger>
                <AccordionContent>
                  <div className="p-4 bg-muted/50 rounded-md ml-4 -mt-2">
                     <h4 className="font-semibold mb-2 text-sm">Log Details (ID: {entry.id})</h4>
                     <div className="grid grid-cols-2 gap-x-4 gap-y-2 text-sm">
                        <p><strong className="text-muted-foreground">Activity:</strong> {entry.activity}</p>
                        <p><strong className="text-muted-foreground">API Endpoint:</strong> <span className="font-mono text-xs">{entry.api}</span></p>
                     </div>
                      <AlertDialog>
                          <AlertDialogTrigger asChild>
                              <Button variant="outline" size="sm" className="mt-4">
                                  <AlertCircle className="mr-2 h-4 w-4" />
                                  Report this log
                              </Button>
                          </AlertDialogTrigger>
                          <AlertDialogContent>
                              <AlertDialogHeader>
                                  <AlertDialogTitle>Are you sure you want to report this log?</AlertDialogTitle>
                                  <AlertDialogDescription>
                                      This action will flag this log entry as potentially unauthorized. A security review will be initiated by the developer team.
                                  </AlertDialogDescription>
                              </AlertDialogHeader>
                              <AlertDialogFooter>
                                  <AlertDialogCancel>Cancel</AlertDialogCancel>
                                  <AlertDialogAction onClick={() => handleReport(entry.id)}>
                                      Yes, Report Log
                                  </AlertDialogAction>
                              </AlertDialogFooter>
                          </AlertDialogContent>
                      </AlertDialog>
                  </div>
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </CardContent>
      </Card>
    </div>
  )
}
