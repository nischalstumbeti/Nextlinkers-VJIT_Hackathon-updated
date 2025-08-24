
"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { handleProofread } from "./actions";
import type { ProofreadRequestOutput } from "@/ai/flows/proofread-request";
import { Loader2, Sparkles, Wand2, Check, AlertTriangle } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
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
} from "@/components/ui/alert-dialog";
import { useRouter } from "next/navigation";
import { saveRequest } from "@/lib/storage";
import { roleDetails } from "@/components/user-nav";

const formSchema = z.object({
  requestType: z.string().min(1, "Please select a request type."),
  requestText: z.string().min(10, "Request text must be at least 10 characters."),
});

export function ProofreadForm() {
  const [aiResponse, setAiResponse] = useState<ProofreadRequestOutput | null>(null);
  const [isProofreading, setIsProofreading] = useState(false);
  const { toast } = useToast();
  const router = useRouter();

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      requestType: "",
      requestText: "",
    },
  });
  
  const requestType = form.watch("requestType");

  async function onProofread() {
    const { requestType, requestText } = form.getValues();
    if (!requestType || !requestText) {
      form.trigger(["requestType", "requestText"]);
      return;
    }
    setIsProofreading(true);
    setAiResponse(null);
    const result = await handleProofread({ requestType, requestText });
    setAiResponse(result);
    setIsProofreading(false);
  }

  function applySuggestion() {
    if (aiResponse) {
      form.setValue("requestText", aiResponse.proofreadText, { shouldValidate: true });
      toast({
        title: "Suggestion Applied",
        description: "The proofread text has been applied to your request.",
      });
    }
  }

  function onSubmit(values: z.infer<typeof formSchema>) {
    const userRole = localStorage.getItem("userRole") as keyof typeof roleDetails;
    const currentUser = roleDetails[userRole];
    const requestId = `REQ-${Date.now().toString().slice(-6)}`;

    saveRequest({
      id: requestId,
      requestType: values.requestType,
      requestText: values.requestText,
      studentId: currentUser.email,
      studentName: currentUser.name,
      status: 'Pending',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    });

    toast({
      title: "Request Submitted!",
      description: `Your request (${requestId}) has been successfully submitted for approval.`,
      variant: "default",
    });
    
    router.push(`/documents/${requestId}`);

    form.reset();
    setAiResponse(null);
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
        <div className="grid md:grid-cols-2 gap-8">
          <FormField
            control={form.control}
            name="requestType"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Request Type</FormLabel>
                <Select onValueChange={field.onChange} defaultValue={field.value}>
                  <FormControl>
                    <SelectTrigger>
                      <SelectValue placeholder="Select a request type" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    <SelectItem value="leave">Leave Request</SelectItem>
                    <SelectItem value="medical">Medical Claim</SelectItem>
                    <SelectItem value="feedback">Feedback</SelectItem>
                    <SelectItem value="grievance">Grievance</SelectItem>
                  </SelectContent>
                </Select>
                <FormDescription>
                  This helps categorize your request and apply the correct policy.
                </FormDescription>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>
        
        <FormField
            control={form.control}
            name="requestText"
            render={({ field }) => (
                <FormItem>
                <FormLabel>Request Body</FormLabel>
                <FormControl>
                    <Textarea
                    placeholder="Please describe your request in detail here..."
                    className="min-h-[150px]"
                    {...field}
                    />
                </FormControl>
                <FormMessage />
                </FormItem>
            )}
            />
        
        <div className="flex flex-col sm:flex-row gap-4">
            <Button type="button" onClick={onProofread} disabled={isProofreading || !requestType} variant="outline">
                {isProofreading ? (
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                ) : (
                    <Sparkles className="mr-2 h-4 w-4" />
                )}
                Proofread with AI
            </Button>
            <AlertDialog>
              <AlertDialogTrigger asChild>
                <Button type="button" onClick={() => form.trigger()}>Submit Request</Button>
              </AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>Confirm Submission</AlertDialogTitle>
                  <AlertDialogDescription>
                    Are you sure you want to submit this request? Once submitted, it will be sent for approval.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>Cancel</AlertDialogCancel>
                  <AlertDialogAction onClick={form.handleSubmit(onSubmit)}>
                    Yes, Submit Request
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
        </div>

        {isProofreading && (
            <div className="flex items-center justify-center rounded-lg border border-dashed p-8">
                <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
            </div>
        )}

        {aiResponse && (
          <Card className="bg-background/50">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 font-headline">
                <Wand2 className="text-primary" /> AI Suggestions
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <h4 className="font-semibold mb-2">Proofread Version</h4>
                <div className="p-4 border rounded-md bg-white dark:bg-muted/50 max-h-48 overflow-y-auto">
                    <p className="text-sm">{aiResponse.proofreadText}</p>
                </div>
                <Button variant="link" onClick={applySuggestion} className="px-0">Apply this version</Button>
              </div>
              <Separator />
              <div>
                <h4 className="font-semibold mb-2">Suggestions & Compliance</h4>
                <ul className="space-y-2 text-sm">
                    {aiResponse.suggestions.map((suggestion, index) => (
                        <li key={index} className="flex items-start gap-2">
                            <Check className="h-4 w-4 mt-1 text-green-500 flex-shrink-0" />
                            <span>{suggestion}</span>
                        </li>
                    ))}
                    <li className="flex items-start gap-2">
                        {aiResponse.policyCompliance ? (
                            <Check className="h-4 w-4 mt-1 text-green-500 flex-shrink-0" />
                        ) : (
                            <AlertTriangle className="h-4 w-4 mt-1 text-yellow-500 flex-shrink-0" />
                        )}
                        <span>
                            <strong>Policy Compliance:</strong> {aiResponse.complianceExplanation || (aiResponse.policyCompliance ? 'Complies with policy.' : 'Does not comply with policy.')}
                        </span>
                    </li>
                </ul>
              </div>
            </CardContent>
          </Card>
        )}
      </form>
    </Form>
  );
}
