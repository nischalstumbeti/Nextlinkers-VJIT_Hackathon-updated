
"use client";

import { useForm, Controller } from "react-hook-form";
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
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { Send } from "lucide-react";
import { saveNotification } from "@/lib/storage";

const notificationSchema = z.object({
  message: z.string().min(10, "Message must be at least 10 characters long."),
  targetType: z.enum(["all", "role", "department", "batch", "section"]),
  targetValue: z.string().optional(),
}).refine(data => {
  if (data.targetType !== 'all' && !data.targetValue) {
    return false;
  }
  return true;
}, {
  message: "Please specify a target value.",
  path: ["targetValue"],
});

export default function SendNotificationPage() {
  const { toast } = useToast();
  const form = useForm<z.infer<typeof notificationSchema>>({
    resolver: zodResolver(notificationSchema),
    defaultValues: {
      message: "",
      targetType: "all",
      targetValue: "",
    },
  });
  
  const targetType = form.watch("targetType");

  function onSubmit(values: z.infer<typeof notificationSchema>) {
    let notification: any = { message: values.message };

    switch(values.targetType) {
        case 'role':
            notification.targetRole = values.targetValue;
            break;
        case 'department':
            notification.targetDepartment = values.targetValue;
            break;
        case 'batch':
            notification.targetBatch = values.targetValue;
            break;
        case 'section':
             notification.targetSection = values.targetValue;
            break;
        case 'all':
        default:
            // No specific target, goes to everyone
            break;
    }

    saveNotification(notification);

    toast({
      title: "Notification Sent!",
      description: "The notification has been dispatched to the targeted users.",
    });
    form.reset();
  }

  const renderTargetValueInput = () => {
    switch (targetType) {
        case 'role':
            return (
                <FormField
                    control={form.control}
                    name="targetValue"
                    render={({ field }) => (
                        <FormItem>
                            <FormLabel>Role</FormLabel>
                            <Select onValueChange={field.onChange} defaultValue={field.value}>
                                <FormControl>
                                <SelectTrigger>
                                    <SelectValue placeholder="Select a role" />
                                </SelectTrigger>
                                </FormControl>
                                <SelectContent>
                                    <SelectItem value="student">Student</SelectItem>
                                    <SelectItem value="faculty">Faculty</SelectItem>
                                    <SelectItem value="admin">Admin</SelectItem>
                                    <SelectItem value="developer">Developer</SelectItem>
                                    <SelectItem value="auditor">Auditor</SelectItem>
                                </SelectContent>
                            </Select>
                            <FormMessage />
                        </FormItem>
                    )}
                />
            );
        case 'department':
            return (
                 <FormField
                    control={form.control}
                    name="targetValue"
                    render={({ field }) => (
                        <FormItem>
                            <FormLabel>Department</FormLabel>
                            <Select onValueChange={field.onChange} defaultValue={field.value}>
                                <FormControl>
                                <SelectTrigger>
                                    <SelectValue placeholder="Select a department" />
                                </SelectTrigger>
                                </FormControl>
                                <SelectContent>
                                    <SelectItem value="cse">Computer Science</SelectItem>
                                    <SelectItem value="ece">Electronics</SelectItem>
                                    <SelectItem value="mech">Mechanical</SelectItem>
                                </SelectContent>
                            </Select>
                            <FormMessage />
                        </FormItem>
                    )}
                />
            );
        case 'batch':
        case 'section':
             return (
                <FormField
                    control={form.control}
                    name="targetValue"
                    render={({ field }) => (
                        <FormItem>
                            <FormLabel>{targetType === 'batch' ? 'Batch (Year)' : 'Section'}</FormLabel>
                            <FormControl>
                                <Input placeholder={targetType === 'batch' ? "e.g., 2021" : "e.g., A1"} {...field} />
                            </FormControl>
                            <FormMessage />
                        </FormItem>
                    )}
                />
            );
        default:
            return null;
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold font-headline">Send Notification</h1>
        <p className="text-muted-foreground">
          Compose and dispatch notifications to users.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Compose Message</CardTitle>
          <CardDescription>
            Use the form below to create and target your notification.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
              <FormField
                control={form.control}
                name="message"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Notification Message</FormLabel>
                    <FormControl>
                      <Textarea
                        placeholder="Enter your message here..."
                        className="min-h-[120px]"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <div className="grid md:grid-cols-2 gap-8">
                <FormField
                    control={form.control}
                    name="targetType"
                    render={({ field }) => (
                        <FormItem>
                            <FormLabel>Target Audience</FormLabel>
                            <Select onValueChange={(value) => {
                                field.onChange(value);
                                form.setValue('targetValue', ''); // Reset target value on type change
                            }} defaultValue={field.value}>
                                <FormControl>
                                <SelectTrigger>
                                    <SelectValue placeholder="Select target criteria" />
                                </SelectTrigger>
                                </FormControl>
                                <SelectContent>
                                    <SelectItem value="all">All Users</SelectItem>
                                    <SelectItem value="role">Specific Role</SelectItem>
                                    <SelectItem value="department">Specific Department</SelectItem>
                                    <SelectItem value="batch">Specific Batch</SelectItem>
                                    <SelectItem value="section">Specific Section</SelectItem>
                                </SelectContent>
                            </Select>
                            <FormDescription>
                                Choose who should receive this notification.
                            </FormDescription>
                            <FormMessage />
                        </FormItem>
                    )}
                />
                
                {renderTargetValueInput()}

              </div>

              <Button type="submit">
                <Send className="mr-2 h-4 w-4" />
                Send Notification
              </Button>
            </form>
          </Form>
        </CardContent>
      </Card>
    </div>
  );
}
