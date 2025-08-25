
"use client";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { Send, AlertTriangle } from "lucide-react";

export default function GrievancePage() {
    const { toast } = useToast();

    const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        const formData = new FormData(event.currentTarget);
        const grievanceText = formData.get("grievance") as string;

        if (grievanceText.trim().length > 20) {
             // In a real app, this would be saved and sent to a specific committee.
            console.log("Grievance submitted:", grievanceText);
            toast({
                title: "Grievance Submitted",
                description: "Your grievance has been confidentially submitted. You will be contacted if more information is needed.",
            });
            event.currentTarget.reset();
        } else {
            toast({
                variant: "destructive",
                title: "Grievance too short",
                description: "Please provide a detailed description of your grievance (at least 20 characters).",
            });
        }
    };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold font-headline">Lodge a Grievance</h1>
        <p className="text-muted-foreground">Submit a formal grievance for review by the appropriate committee.</p>
      </div>
      <Card>
        <CardHeader>
          <CardTitle>Grievance Form</CardTitle>
          <CardDescription>
            All submissions are confidential. Please describe your grievance in detail.
          </CardDescription>
        </CardHeader>
        <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
                <Textarea 
                    name="grievance"
                    placeholder="Describe your grievance here..."
                    className="min-h-[150px]"
                />
                <Button type="submit" variant="destructive">
                    <AlertTriangle className="mr-2 h-4 w-4" />
                    Lodge Grievance
                </Button>
            </form>
        </CardContent>
      </Card>
    </div>
  );
}
