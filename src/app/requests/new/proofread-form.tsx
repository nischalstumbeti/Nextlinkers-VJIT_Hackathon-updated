
"use client";

import { useState, useEffect } from "react";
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
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue, SelectGroup, SelectLabel } from "@/components/ui/select";
import { handleProofread } from "./actions";
import type { ProofreadRequestOutput } from "@/ai/flows/proofread-request";
import { Loader2, Sparkles, Wand2, Check, AlertTriangle, Calendar as CalendarIcon, Upload, User as UserIcon, FileText, MapPin, Trophy } from "lucide-react";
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
  eventName: z.string().optional(),
  eventPlace: z.string().optional(),
  // User details fields for manual input if needed
  studentName: z.string().optional(),
  regNo: z.string().optional(),
  facultyAdvisor: z.string().optional(),
  phone: z.string().optional(),
  email: z.string().optional(),
}).refine(data => {
    if (data.requestType === 'leave' || data.requestType === 'medical' || data.requestType === 'on-duty') {
        return !!data.reason && data.reason.length >= 3;
    }
    return !!data.subject && data.subject.length >= 3;
}, {
    message: "Subject or Reason must be filled and be at least 3 characters long.",
    path: ["subject"], // Default path, dynamically adjusted
})
.refine(data => {
    if (data.requestType === 'leave' || data.requestType === 'medical' || data.requestType === 'on-duty') {
        return !!data.dates?.from;
    }
    return true;
}, {
    message: "Start date is required for this request type.",
    path: ["dates"],
})
.refine(data => {
    if (data.requestType === 'medical' || data.requestType === 'on-duty') {
        // Making sure attachment is present and is a FileList-like object
        return !!data.attachment && data.attachment.length > 0;
    }
    return true;
}, {
    message: "A document attachment is required for this request type.",
    path: ["attachment"],
});


export function ProofreadForm() {
  const [aiResponse, setAiResponse] = useState<ProofreadRequestOutput | null>(null);
  const [isProofreading, setIsProofreading] = useState(false);
  const [currentUserRole, setCurrentUserRole] = useState<keyof typeof roleDetails | null>(null);
  const { toast } = useToast();
  const router = useRouter();
  
  useEffect(() => {
    const role = localStorage.getItem("userRole") as keyof typeof roleDetails;
    setCurrentUserRole(role);
  }, []);

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema, {
        errorMap: (issue, ctx) => {
            const requestType = form.getValues('requestType');
            if (issue.code === z.ZodIssueCode.custom && issue.path.includes('subject')) {
                 if (requestType === 'leave' || requestType === 'medical' || requestType === 'on-duty') {
                    return { message: issue.message ?? '', path: ['reason'] };
                 }
                 return { message: issue.message ?? '', path: ['subject'] };
            }
            if (issue.code === z.ZodIssueCode.custom && issue.path.includes('dates')) {
                 return { message: issue.message ?? '', path: ['dates'] };
            }
            return { message: ctx.defaultError, path: issue.path };
        }
    }),
    defaultValues: {
      requestType: "",
      subject: "",
      requestText: "",
      reason: "",
      dates: { from: undefined, to: undefined },
      attachment: undefined,
      eventName: "",
      eventPlace: "",
      studentName: "",
      regNo: "",
      facultyAdvisor: "",
      phone: "",
      email: "",
    },
  });
  
  const requestType = form.watch("requestType");

  // Pre-fill user details when role is set
  useEffect(() => {
      if(currentUserRole) {
          const user = roleDetails[currentUserRole];
          form.setValue('studentName', user.name);
          form.setValue('email', user.email);
          // Add dummy data for other fields
          form.setValue('regNo', currentUserRole === 'student' ? '21BCE0001' : 'N/A');
          form.setValue('facultyAdvisor', currentUserRole === 'student' ? 'Dr. Alan Turing' : 'N/A');
          form.setValue('phone', '+91 12345 67890');
      }
  }, [currentUserRole, form]);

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

  const readFileAsDataURL = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result as string);
        reader.onerror = (error) => reject(error);
        reader.readAsDataURL(file);
    });
  };

  async function onSubmit(values: z.infer<typeof formSchema>) {
    const currentUser = currentUserRole ? roleDetails[currentUserRole] : null;
    if (!currentUser) return;
    
    const requestId = `REQ-${Date.now().toString().slice(-6)}`;
    let attachmentUrl, attachmentName;

    if (values.attachment && values.attachment.length > 0) {
        const file = values.attachment[0];
        const fileExtension = file.name.split('.').pop();
        attachmentName = `${requestId}.${fileExtension}`;
        
        try {
            attachmentUrl = await readFileAsDataURL(file);
        } catch (error) {
            console.error("Error converting file to Data URL", error);
            toast({
                variant: "destructive",
                title: "File Upload Failed",
                description: "Could not process the uploaded file. Please try again.",
            });
            return;
        }
    }

    saveRequest({
      ...values,
      id: requestId,
      studentId: currentUser.email,
      studentName: values.studentName || currentUser.name,
      status: 'Pending',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      attachmentUrl,
      attachmentName,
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
  const isMedicalClaim = requestType === 'medical';
  const isOnDutyRequest = requestType === 'on-duty';
  const fileRef = form.register("attachment");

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
                    const currentUser = currentUserRole ? roleDetails[currentUserRole] : null;
                    form.reset({
                        requestType: value,
                        subject: "",
                        requestText: "",
                        reason: "",
                        dates: { from: undefined, to: undefined },
                        attachment: undefined,
                        eventName: "",
                        eventPlace: "",
                        // Repopulate user details on type change
                        studentName: currentUser?.name || "",
                        email: currentUser?.email || "",
                        regNo: (currentUserRole === 'student' ? '21BCE0001' : 'N/A') || "",
                        facultyAdvisor: (currentUserRole === 'student' ? 'Dr. Alan Turing' : 'N/A') || "",
                        phone: '+91 12345 67890' || "",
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

          {(isLeaveRequest || isMedicalClaim || isOnDutyRequest) ? (
            <FormField
              control={form.control}
              name="reason"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Reason</FormLabel>
                  <FormControl>
                    <Input placeholder={
                        isLeaveRequest ? "e.g., Family Function" : 
                        isMedicalClaim ? "e.g., Viral Fever" : 
                        "e.g., Attending Technical Symposium"
                    } {...field} value={field.value ?? ''} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          ) : (
            <FormField
              control={form.control}
              name="subject"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Subject</FormLabel>
                  <FormControl>
                    <Input placeholder="e.g., Request for Bonafide Certificate" {...field} value={field.value ?? ''} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          )}

        </div>
        
        {isOnDutyRequest && (
            <Card className="bg-muted/30">
                <CardHeader>
                    <CardTitle className="flex items-center gap-2 text-base font-headline">
                        <Trophy className="h-5 w-5" />
                        Event Details
                    </CardTitle>
                </CardHeader>
                <CardContent className="grid md:grid-cols-2 gap-6">
                    <FormField control={form.control} name="eventName" render={({ field }) => (
                        <FormItem><FormLabel>Name of the Event</FormLabel><FormControl><Input placeholder="e.g., InnovateFest 2024" {...field} value={field.value ?? ''} /></FormControl><FormMessage /></FormItem>
                    )} />
                     <FormField control={form.control} name="eventPlace" render={({ field }) => (
                        <FormItem><FormLabel>Place of the Event</FormLabel><FormControl><Input placeholder="e.g., Main Auditorium" {...field} value={field.value ?? ''} /></FormControl><FormMessage /></FormItem>
                    )} />
                    <FormField
                        control={form.control}
                        name="dates"
                        render={({ field }) => (
                        <FormItem className="flex flex-col">
                            <FormLabel>Event Dates (From - To)</FormLabel>
                            <Popover>
                                <PopoverTrigger asChild>
                                <FormControl>
                                    <Button
                                    variant={"outline"}
                                    className={cn(
                                        "w-full justify-start text-left font-normal bg-background",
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
                </CardContent>
            </Card>
        )}

         {(isLeaveRequest || isMedicalClaim) && (
             <div className="grid md:grid-cols-2 gap-8">
              <FormField
                control={form.control}
                name="dates"
                render={({ field }) => (
                   <FormItem className="flex flex-col">
                    <FormLabel>Dates (From - To)</FormLabel>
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
                render={() => (
                  <FormItem>
                    <FormLabel>Attachment {isLeaveRequest && '(Optional)'}</FormLabel>
                    <FormControl>
                        <div className="relative">
                            <Input 
                                type="file" 
                                className="pl-12"
                                accept="image/*,application/pdf,.doc,.docx"
                                {...fileRef}
                            />
                            <Upload className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                        </div>
                    </FormControl>
                    {isMedicalClaim && <FormDescription>Please upload all prescriptions and patient discharge summary reports.</FormDescription>}
                    <FormMessage />
                  </FormItem>
                )}
              />
             </div>
         )}
        
        {(isMedicalClaim || isOnDutyRequest) && (
            <Card className="bg-muted/30">
                <CardHeader>
                    <CardTitle className="flex items-center gap-2 text-base font-headline">
                        <UserIcon className="h-5 w-5" />
                        User Details for Document
                    </CardTitle>
                </CardHeader>
                <CardContent className="grid md:grid-cols-2 gap-6">
                    <FormField control={form.control} name="studentName" render={({ field }) => (
                        <FormItem><FormLabel>Student Name</FormLabel><FormControl><Input {...field} value={field.value ?? ''} /></FormControl><FormMessage /></FormItem>
                    )} />
                     <FormField control={form.control} name="regNo" render={({ field }) => (
                        <FormItem><FormLabel>Register Number</FormLabel><FormControl><Input {...field} value={field.value ?? ''} /></FormControl><FormMessage /></FormItem>
                    )} />
                    {currentUserRole === 'student' && (
                        <FormField control={form.control} name="facultyAdvisor" render={({ field }) => (
                            <FormItem><FormLabel>Faculty Advisor Name</FormLabel><FormControl><Input {...field} value={field.value ?? ''} /></FormControl><FormMessage /></FormItem>
                        )} />
                    )}
                     <FormField control={form.control} name="phone" render={({ field }) => (
                        <FormItem><FormLabel>Student Phone Number</FormLabel><FormControl><Input {...field} value={field.value ?? ''} /></FormControl><FormMessage /></FormItem>
                    )} />
                     <FormField control={form.control} name="email" render={({ field }) => (
                        <FormItem><FormLabel>Student Email ID</FormLabel><FormControl><Input {...field} value={field.value ?? ''} /></FormControl><FormMessage /></FormItem>
                    )} />
                </CardContent>
            </Card>
        )}

        {isOnDutyRequest && (
             <FormField
                control={form.control}
                name="attachment"
                render={() => (
                    <FormItem>
                    <FormLabel>Attachment of the event</FormLabel>
                    <FormControl>
                        <div className="relative">
                            <Input 
                                type="file" 
                                className="pl-12"
                                accept="image/*,application/pdf,.doc,.docx"
                                {...fileRef}
                            />
                            <Upload className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                        </div>
                    </FormControl>
                    <FormDescription>Please ensure the document includes: Student Name, Register Number, Faculty Advisor Name (if applicable), Phone Number, and Email ID.</FormDescription>
                    <FormMessage />
                    </FormItem>
                )}
                />
        )}
        
        <FormField
            control={form.control}
            name="requestText"
            render={({ field }) => (
                <FormItem>
                <FormLabel>Request Body {(isLeaveRequest || isMedicalClaim || isOnDutyRequest) && '(Optional)'}</FormLabel>
                <FormControl>
                    <Textarea
                    placeholder="Please describe your request in detail here..."
                    className="min-h-[150px]"
                    {...field}
                    value={field.value ?? ''}
                    />
                </FormControl>
                <FormMessage />
                </FormItem>
            )}
            />
        
        <div className="flex flex-col sm:flex-row gap-4">
            {!(isLeaveRequest || isMedicalClaim || isOnDutyRequest) && (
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

        {aiResponse && !(isLeaveRequest || isMedicalClaim || isOnDutyRequest) && (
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
