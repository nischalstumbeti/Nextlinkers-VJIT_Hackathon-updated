
"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue, SelectGroup, SelectLabel } from "@/components/ui/select";
import { handleProofread } from "./actions";
import type { ProofreadRequestOutput } from "@/ai/flows/proofread-request";
import { Loader2, Sparkles, Wand2, Check, AlertTriangle, Calendar as CalendarIcon, Upload } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { useToast } from "@/hooks/use-toast";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Calendar } from "@/components/ui/calendar";
import { format } from "date-fns";
import { cn } from "@/lib/utils";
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
  subject: z.string().optional(),
  reason: z.string().optional(),
  requestText: z.string().optional(),
  dates: z.object({
    from: z.date().optional(),
    to: z.date().optional(),
  }).optional(),
  attachment: z.any().optional(),
}).refine(data => {
    // For leave requests, reason is required. For others, subject is required.
    if (data.requestType === 'leave') {
        return !!data.reason && data.reason.length >= 3;
    }
    // All other types currently require a subject.
    return !!data.subject && data.subject.length >= 3;
}, {
    message: "Subject or Reason must be filled and be at least 3 characters long.",
    // Show error on the relevant field based on request type
    path: ["subject"], // Default path, will be dynamically adjusted
})
.refine(data => {
    if (data.requestType === 'leave') {
        return !!data.dates?.from;
    }
    return true;
}, {
    message: "Start date is required for leave requests.",
    path: ["dates.from"],
});


export function ProofreadForm() {
  const [aiResponse, setAiResponse] = useState<ProofreadRequestOutput | null>(null);
  const [isProofreading, setIsProofreading] = useState(false);
  const { toast } = useToast();
  const router = useRouter();

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema, {
        errorMap: (issue, ctx) => {
            if (issue.code === z.ZodIssueCode.custom && issue.path.includes('subject')) {
                const requestType = form.getValues('requestType');
                return { message: issue.message ?? '', path: [requestType === 'leave' ? 'reason' : 'subject'] };
            }
            return { message: ctx.defaultError };
        }
    }),
    defaultValues: {
      requestType: "",
      subject: "",
      requestText: "",
      reason: "",
      dates: { from: undefined, to: undefined },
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
    // In a real app, you would get user details from auth context
    const currentUserRole = localStorage.getItem("userRole") as keyof typeof roleDetails;
    const currentUser = roleDetails[currentUserRole];

    const requestId = `REQ-${Date.now().toString().slice(-6)}`;
    
    saveRequest({
      ...values,
      id: requestId,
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

  const isLeaveRequest = requestType === 'leave';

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
                <Select onValueChange={(value) => {
                    field.onChange(value);
                    form.reset({
                        requestType: value,
                        subject: "",
                        requestText: "",
                        reason: "",
                        dates: { from: undefined, to: undefined },
                    });
                    setAiResponse(null);
                }} defaultValue={field.value}>
                  <FormControl>
                    <SelectTrigger>
                      <SelectValue placeholder="Select a request type" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    <SelectGroup>
                      <SelectLabel>Service Requests</SelectLabel>
                      <SelectItem value="leave">Leave Request</SelectItem>
                      <SelectItem value="medical">Medical Claim</SelectItem>
                      <SelectItem value="on-duty">On-Duty Request</SelectItem>
                      <SelectItem value="certificate">Certificate Issuance</SelectItem>
                    </SelectGroup>
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />

          {isLeaveRequest ? (
            <>
             <FormField
                control={form.control}
                name="reason"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Reason</FormLabel>
                    <FormControl>
                      <Input placeholder="e.g., Family Function" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="dates"
                render={({ field }) => (
                   <FormItem className="flex flex-col">
                    <FormLabel>Leave Dates (From - To)</FormLabel>
                    <Popover>
                        <PopoverTrigger asChild>
                        <FormControl>
                            <Button
                            variant={"outline"}
                            className={cn(
                                "w-full justify-start text-left font-normal",
                                !field.value?.from && "text-muted-foreground"
                            )}
                            >
                            <CalendarIcon className="mr-2 h-4 w-4" />
                            {field.value?.from ? (
                                field.value.to ? (
                                <>
                                    {format(field.value.from, "LLL dd, y")} -{" "}
                                    {format(field.value.to, "LLL dd, y")}
                                </>
                                ) : (
                                format(field.value.from, "LLL dd, y")
                                )
                            ) : (
                                <span>Pick a date range</span>
                            )}
                            </Button>
                        </FormControl>
                        </PopoverTrigger>
                        <PopoverContent className="w-auto p-0" align="start">
                        <Calendar
                            initialFocus
                            mode="range"
                            defaultMonth={field.value?.from}
                            selected={{from: field.value?.from!, to: field.value?.to}}
                            onSelect={(range) => field.onChange({from: range?.from, to: range?.to})}
                            numberOfMonths={2}
                        />
                        </PopoverContent>
                    </Popover>
                    <FormMessage />
                    </FormItem>
                )}
                />
               <FormField
                control={form.control}
                name="attachment"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Attachment (Optional)</FormLabel>
                    <FormControl>
                        <div className="relative">
                            <Input type="file" className="pl-12" onChange={(e) => field.onChange(e.target.files)} />
                            <Upload className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                        </div>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </>
          ) : (
            <FormField
              control={form.control}
              name="subject"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Subject</FormLabel>
                  <FormControl>
                    <Input placeholder="e.g., Request for Medical Claim" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          )}

        </div>
        
        <FormField
            control={form.control}
            name="requestText"
            render={({ field }) => (
                <FormItem>
                <FormLabel>Request Body {isLeaveRequest && '(Optional)'}</FormLabel>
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
            {!isLeaveRequest && (
              <Button type="button" onClick={onProofread} disabled={isProofreading || !requestType} variant="outline">
                  {isProofreading ? (
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  ) : (
                      <Sparkles className="mr-2 h-4 w-4" />
                  )}
                  Proofread with AI
              </Button>
            )}
            <AlertDialog>
              <AlertDialogTrigger asChild>
                <Button type="button" disabled={!form.formState.isValid}>Submit Request</Button>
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

        {aiResponse && !isLeaveRequest && (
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
