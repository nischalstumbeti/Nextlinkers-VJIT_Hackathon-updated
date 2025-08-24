
"use client";

import { useState }from "react";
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
import { Loader2, Sparkles, Wand2, Check, AlertTriangle, Calendar as CalendarIcon } from "lucide-react";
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
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { cn } from "@/lib/utils";
import { format } from "date-fns";
import { DateRange } from "react-day-picker";
import { Calendar } from "@/components/ui/calendar";

const formSchema = z.object({
  requestType: z.string().min(1, "Please select a request type."),
  requestText: z.string().optional(),
  reason: z.string().optional(), // For Leave, Medical, On-Duty
  dates: z.any().optional(), // For Leave, Medical, On-Duty
  attachment: z.any().optional(), // For Leave, Medical, On-Duty
  eventName: z.string().optional(), // For On-Duty
  eventPlace: z.string().optional(), // For On-Duty
});

export function ProofreadForm() {
  const [aiResponse, setAiResponse] = useState<ProofreadRequestOutput | null>(null);
  const [isProofreading, setIsProofreading] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [attachmentName, setAttachmentName] = useState("");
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

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => {
        const fileDataUrl = e.target?.result as string;
        form.setValue("attachment", fileDataUrl);
        setAttachmentName(file.name);
      };
      reader.readAsDataURL(file);
    }
  };

  function onSubmit(values: z.infer<typeof formSchema>) {
    setIsSubmitting(true);
    const userRole = localStorage.getItem("userRole") as keyof typeof roleDetails;
    const currentUser = roleDetails[userRole];
    const requestId = `REQ-${Date.now().toString().slice(-6)}`;

    // Create a new file name with the request ID
    const fileExtension = attachmentName.split('.').pop();
    const newAttachmentName = attachmentName ? `${requestId}_${attachmentName.replace(/ /g, '_')}` : "";
    
    let requestToSave: any = {
      id: requestId,
      requestType: values.requestType,
      studentId: currentUser.email,
      studentName: currentUser.name,
      status: 'Pending',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      attachmentUrl: values.attachment,
      attachmentName: newAttachmentName,
      ...values
    };
    
    saveRequest(requestToSave);

    toast({
      title: "Request Submitted!",
      description: `Your request (${requestId}) has been successfully submitted for approval.`,
      variant: "default",
    });
    
    router.push(`/requests`);

    form.reset();
    setAiResponse(null);
    setAttachmentName("");
    setIsSubmitting(false);
  }

  const GeneralRequestForm = () => (
    <>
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
                <Button type="button" onClick={() => form.trigger()} disabled={isSubmitting}>Submit Request</Button>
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
                  <AlertDialogAction onClick={form.handleSubmit(onSubmit)} disabled={isSubmitting}>
                    {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                    Yes, Submit Request
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
        </div>
    </>
  );
  
  const FormSubmitButton = () => (
    <AlertDialog>
        <AlertDialogTrigger asChild>
        <Button type="button" onClick={() => form.trigger()} disabled={isSubmitting}>Submit Request</Button>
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
            <AlertDialogAction onClick={form.handleSubmit(onSubmit)} disabled={isSubmitting}>
            {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            Yes, Submit Request
            </AlertDialogAction>
        </AlertDialogFooter>
        </AlertDialogContent>
    </AlertDialog>
  );

  const CommonDateAndAttachmentFields = () => (
    <>
        <FormField
          control={form.control}
          name="dates"
          render={({ field }) => (
            <FormItem className="flex flex-col">
              <FormLabel>Dates Requested</FormLabel>
              <Popover>
                <PopoverTrigger asChild>
                  <FormControl>
                    <Button
                      variant={"outline"}
                      className={cn(
                        "w-full pl-3 text-left font-normal",
                        !field.value && "text-muted-foreground"
                      )}
                    >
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
                      <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                    </Button>
                  </FormControl>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0" align="start">
                  <Calendar
                    initialFocus
                    mode="range"
                    defaultMonth={field.value?.from}
                    selected={field.value}
                    onSelect={field.onChange}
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
                  <Input type="file" onChange={handleFileChange} />
              </FormControl>
              {attachmentName && <FormDescription>File attached: {attachmentName}</FormDescription>}
              <FormMessage />
            </FormItem>
          )}
        />
    </>
  );

  const LeaveRequestForm = () => (
    <div className="space-y-8">
        <FormField
            control={form.control}
            name="reason"
            render={({ field }) => (
                <FormItem>
                    <FormLabel>Reason</FormLabel>
                    <FormControl>
                        <Input placeholder="e.g., Family event, Personal vacation" {...field} />
                    </FormControl>
                    <FormMessage />
                </FormItem>
            )}
        />
        <CommonDateAndAttachmentFields />
         <FormField
            control={form.control}
            name="requestText"
            render={({ field }) => (
                <FormItem>
                <FormLabel>Request Body (Optional)</FormLabel>
                <FormControl>
                    <Textarea
                    placeholder="Provide any additional details..."
                    className="min-h-[100px]"
                    {...field}
                    />
                </FormControl>
                <FormMessage />
                </FormItem>
            )}
        />
        <FormSubmitButton />
    </div>
  )

  const MedicalRequestForm = () => (
    <div className="space-y-8">
        <FormField
            control={form.control}
            name="reason"
            render={({ field }) => (
                <FormItem>
                    <FormLabel>Reason for Medical Claim</FormLabel>
                    <FormControl>
                        <Input placeholder="e.g., Hospitalization, Medical Checkup" {...field} />
                    </FormControl>
                    <FormMessage />
                </FormItem>
            )}
        />
        <CommonDateAndAttachmentFields />
        <FormDescription>
            <p className="font-bold">Required Document Information:</p>
            Please ensure uploaded documents (prescriptions, discharge summaries) clearly mention: Student Name, Register Number, Faculty Advisor Name, Student Phone Number, and Student Mail ID.
        </FormDescription>
        <FormSubmitButton />
    </div>
  )

  const OnDutyRequestForm = () => (
     <div className="space-y-8">
        <FormField
            control={form.control}
            name="eventName"
            render={({ field }) => (
                <FormItem>
                    <FormLabel>Name of the Event</FormLabel>
                    <FormControl>
                        <Input placeholder="e.g., Tech Fest 2024" {...field} />
                    </FormControl>
                    <FormMessage />
                </FormItem>
            )}
        />
         <FormField
            control={form.control}
            name="eventPlace"
            render={({ field }) => (
                <FormItem>
                    <FormLabel>Place of the Event</FormLabel>
                    <FormControl>
                        <Input placeholder="e.g., University Auditorium" {...field} />
                    </FormControl>
                    <FormMessage />
                </FormItem>
            )}
        />
        <CommonDateAndAttachmentFields />
         <FormDescription>
            <p className="font-bold">Required Document Information:</p>
            Please ensure the event attachment clearly mentions: Student Name, Register Number, Faculty Advisor Name, Student Phone Number, and Student Mail ID.
        </FormDescription>
        <FormSubmitButton />
    </div>
  )


  return (
    <Form {...form}>
      <form className="space-y-8">
        <div className="grid md:grid-cols-2 gap-8">
          <FormField
            control={form.control}
            name="requestType"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Request Type</FormLabel>
                <Select onValueChange={(value) => {
                    field.onChange(value);
                    form.reset({ requestType: value });
                    setAiResponse(null);
                }} defaultValue={field.value}>
                  <FormControl>
                    <SelectTrigger>
                      <SelectValue placeholder="Select a request type" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    <SelectItem value="leave">Leave Request</SelectItem>
                    <SelectItem value="medical">Medical Claim</SelectItem>
                    <SelectItem value="on-duty">On-Duty Claim</SelectItem>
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
        
        {requestType === 'leave' && <LeaveRequestForm />}
        {requestType === 'medical' && <MedicalRequestForm />}
        {requestType === 'on-duty' && <OnDutyRequestForm />}
        {requestType && !['leave', 'medical', 'on-duty'].includes(requestType) && <GeneralRequestForm />}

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

    