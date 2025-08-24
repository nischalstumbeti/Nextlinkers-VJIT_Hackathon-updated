
"use client";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { GitBranch, Wrench, Database, Palette, Users, Save, ShieldAlert, CheckSquare } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { useState, useEffect } from "react";
import { loginHistory } from "@/lib/data";
import { Badge } from "@/components/ui/badge";

export default function DeveloperPage() {
  const { toast } = useToast();
  const [universityName, setUniversityName] = useState("");
  const [reportedLogs, setReportedLogs] = useState<string[]>([]);

  useEffect(() => {
    setUniversityName(localStorage.getItem("universityName") || "NetLink University");
    const storedLogs = JSON.parse(localStorage.getItem("reportedLogs") || "[]");
    setReportedLogs(storedLogs);
  }, []);

  const handleSaveBranding = () => {
    localStorage.setItem("universityName", universityName);
    toast({
      title: "Branding Saved",
      description: "The university name has been updated.",
    });
  };

  const handleDismissReport = (logId: string) => {
    const updatedLogs = reportedLogs.filter(id => id !== logId);
    setReportedLogs(updatedLogs);
    localStorage.setItem("reportedLogs", JSON.stringify(updatedLogs));
    toast({
        title: "Report Dismissed",
        description: `Log ID ${logId} has been marked as resolved.`,
    });
  }

  const allReportedLogDetails = loginHistory.filter(log => reportedLogs.includes(log.id));

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold font-headline">Developer Console</h1>
        <p className="text-muted-foreground">Tools and settings for application development and administration.</p>
      </div>

       <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <ShieldAlert className="h-6 w-6 text-destructive" />
            Security Center
          </CardTitle>
          <CardDescription>Review and manage user-reported security logs.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
            {allReportedLogDetails.length > 0 ? (
                allReportedLogDetails.map(log => (
                    <div key={log.id} className="flex items-center justify-between p-4 border border-destructive/20 bg-destructive/5 rounded-lg">
                        <div>
                            <h3 className="font-semibold">Reported Log: <span className="font-mono">{log.id}</span></h3>
                            <p className="text-sm text-muted-foreground">User reported suspicious activity from IP: {log.ip} ({log.location})</p>
                            <p className="text-sm text-muted-foreground">Activity: {log.activity}</p>
                        </div>
                        <Button variant="outline" size="sm" onClick={() => handleDismissReport(log.id)}>
                            <CheckSquare className="mr-2 h-4 w-4" />
                            Mark as Resolved
                        </Button>
                    </div>
                ))
            ) : (
                <p className="text-sm text-muted-foreground text-center p-4">No active security reports.</p>
            )}
        </CardContent>
      </Card>


       <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Palette className="h-6 w-6" />
            Branding &amp; Customization
          </CardTitle>
          <CardDescription>Configure the look and feel of the application.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="universityName">University Name</Label>
              <Input id="universityName" placeholder="e.g., NetLink University" value={universityName} onChange={(e) => setUniversityName(e.target.value)} />
              <p className="text-sm text-muted-foreground">This name will be used on all official documents and headers.</p>
            </div>
            <Button onClick={handleSaveBranding}>
              <Save className="mr-2 h-4 w-4" />
              Save Branding Settings
            </Button>
        </CardContent>
      </Card>
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Wrench className="h-6 w-6" />
            Workflow Management
          </CardTitle>
          <CardDescription>Configure and map the approval workflows for different request types.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between p-4 border rounded-lg">
            <div>
              <h3 className="font-semibold">Leave Request Workflow</h3>
              <p className="text-sm text-muted-foreground">Faculty Advisor &rarr; Head of Department &rarr; Admin</p>
            </div>
            <Button variant="outline">
                <Wrench className="mr-2 h-4 w-4" />
                Configure
            </Button>
          </div>
           <div className="flex items-center justify-between p-4 border rounded-lg">
            <div>
              <h3 className="font-semibold">Medical Claim Workflow</h3>
              <p className="text-sm text-muted-foreground">Admin &rarr; Accounts Department</p>
            </div>
            <Button variant="outline">
                <Wrench className="mr-2 h-4 w-4" />
                Configure
            </Button>
          </div>
           <div className="flex items-center justify-between p-4 border rounded-lg">
            <div>
              <h3 className="font-semibold">On-Duty Request Workflow</h3>
              <p className="text-sm text-muted-foreground">Faculty Advisor &rarr; HOD</p>
            </div>
            <Button variant="outline">
                <Wrench className="mr-2 h-4 w-4" />
                Configure
            </Button>
          </div>
        </CardContent>
      </Card>
      <Card>
        <CardHeader>
            <CardTitle className="flex items-center gap-2">
                <Users className="h-6 w-6" />
                Faculty Advisor Mapping
            </CardTitle>
            <CardDescription>Map faculty advisors to students based on department and section.</CardDescription>
        </CardHeader>
        <CardContent>
            <Button>
                <Users className="mr-2 h-4 w-4" />
                Open Mapping Tool
            </Button>
        </CardContent>
      </Card>
      <div className="grid md:grid-cols-2 gap-6">
        <Card>
            <CardHeader>
                <CardTitle>Database Management</CardTitle>
                <CardDescription>Direct access to application data tables.</CardDescription>
            </CardHeader>
            <CardContent>
                <Button>
                    <Database className="mr-2 h-4 w-4" />
                    Open Database Viewer
                </Button>
            </CardContent>
        </Card>
        <Card>
            <CardHeader>
                <CardTitle>Version Control</CardTitle>
                <CardDescription>Connect to a Git repository to manage code versions.</CardDescription>
            </CardHeader>
            <CardContent>
                <Button>
                    <GitBranch className="mr-2 h-4 w-4" />
                    Connect to Repository
                </Button>
            </CardContent>
        </Card>
      </div>
    </div>
  )
}
