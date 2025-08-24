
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

const loginHistory = [
    { 
      id: 'LOG-a8b3f', 
      ip: '192.168.1.10', 
      location: 'New York, USA', 
      time: '2024-07-24 10:30 AM', 
      status: 'Success',
      activity: 'User logged in successfully.',
      api: 'POST /api/auth/login'
    },
    { 
      id: 'LOG-c2d4e', 
      ip: '10.0.0.5', 
      location: 'London, UK', 
      time: '2024-07-23 05:45 PM', 
      status: 'Success',
      activity: 'Viewed approvals queue.',
      api: 'GET /api/approvals'
     },
    { 
      id: 'LOG-e5f6g', 
      ip: '172.16.0.20', 
      location: 'Tokyo, Japan', 
      time: '2024-07-22 09:00 AM', 
      status: 'Failed',
      activity: 'Failed login attempt (invalid password).',
      api: 'POST /api/auth/login'
    },
    { 
      id: 'LOG-h7i8j', 
      ip: '192.168.1.10', 
      location: 'New York, USA', 
      time: '2024-07-21 11:15 PM', 
      status: 'Success',
      activity: 'Submitted new leave request REQ-005.',
      api: 'POST /api/requests'
    },
]

export default function LoginHistoryPage() {
  const { toast } = useToast();
  const [openDialog, setOpenDialog] = useState<string | null>(null);

  const handleReport = (logId: string) => {
    console.log(`Reporting log: ${logId}`);
    setOpenDialog(null);
    toast({
      title: "Report Submitted",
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
                                  Report this activity
                              </Button>
                          </AlertDialogTrigger>
                          <AlertDialogContent>
                              <AlertDialogHeader>
                                  <AlertDialogTitle>Are you sure?</AlertDialogTitle>
                                  <AlertDialogDescription>
                                      This action will flag this activity as potentially unauthorized. A security review will be initiated.
                                  </AlertDialogDescription>
                              </AlertDialogHeader>
                              <AlertDialogFooter>
                                  <AlertDialogCancel>Cancel</AlertDialogCancel>
                                  <AlertDialogAction onClick={() => handleReport(entry.id)}>
                                      Yes, Report Activity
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
