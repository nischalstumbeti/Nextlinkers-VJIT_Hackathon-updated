
"use client";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { Send } from "lucide-react";

export default function FeedbackPage() {
    const { toast } = useToast();

    const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        const formData = new FormData(event.currentTarget);
        const feedbackText = formData.get("feedback") as string;

        if (feedbackText.trim().length > 10) {
             // In a real app, you'd save this to a backend.
            console.log("Feedback submitted:", feedbackText);
            toast({
                title: "Feedback Submitted",
                description: "Thank you for your feedback. We appreciate your input.",
            });
            event.currentTarget.reset();
        } else {
            toast({
                variant: "destructive",
                title: "Feedback too short",
                description: "Please provide at least 10 characters.",
            });
        }
    };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold font-headline">Submit Feedback</h1>
        <p className="text-muted-foreground">Share your thoughts to help us improve.</p>
      </div>
      <Card>
        <CardHeader>
          <CardTitle>Feedback Form</CardTitle>
          <CardDescription>
            We value your opinion. Please let us know what you think.
          </CardDescription>
        </CardHeader>
        <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
                <Textarea 
                    name="feedback"
                    placeholder="Enter your feedback here..."
                    className="min-h-[150px]"
                />
                <Button type="submit">
                    <Send className="mr-2 h-4 w-4" />
                    Submit Feedback
                </Button>
            </form>
        </CardContent>
      </Card>
    </div>
  );
}
