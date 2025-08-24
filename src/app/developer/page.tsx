import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { GitBranch, Wrench, Database } from "lucide-react";

export default function DeveloperPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold font-headline">Developer Console</h1>
        <p className="text-muted-foreground">Tools and settings for application development.</p>
      </div>
      <Card>
        <CardHeader>
          <CardTitle>Workflow Management</CardTitle>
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
