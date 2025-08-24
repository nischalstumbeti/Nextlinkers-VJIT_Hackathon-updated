
"use client";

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
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { getUserByEmail, saveUser } from "@/lib/storage";
import { useRouter } from "next/navigation";
import { KeyRound } from "lucide-react";
import { useEffect, useState } from "react";
import type { User } from "@/lib/data";


const passwordFormSchema = z.object({
  currentPassword: z.string().min(1, "Current password is required."),
  newPassword: z.string().min(8, "New password must be at least 8 characters."),
  confirmPassword: z.string(),
}).refine(data => data.newPassword === data.confirmPassword, {
  message: "New passwords do not match.",
  path: ["confirmPassword"],
});


export default function ChangePasswordPage() {
  const { toast } = useToast();
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);

  useEffect(() => {
    const userEmail = localStorage.getItem('userEmail');
    if (userEmail) {
      setUser(getUserByEmail(userEmail));
    } else {
      router.push('/login'); // Redirect if not logged in
    }
  }, [router]);

  const form = useForm<z.infer<typeof passwordFormSchema>>({
    resolver: zodResolver(passwordFormSchema),
    defaultValues: {
      currentPassword: "",
      newPassword: "",
      confirmPassword: "",
    },
  });

  function onSubmit(values: z.infer<typeof passwordFormSchema>) {
    if (!user) {
        toast({ variant: "destructive", title: "Error", description: "No user is logged in."});
        return;
    }

    if (user.password !== values.currentPassword) {
        form.setError("currentPassword", { type: "manual", message: "Incorrect current password." });
        return;
    }

    if (values.newPassword === values.currentPassword) {
        form.setError("newPassword", { type: "manual", message: "New password cannot be the same as the old one." });
        return;
    }
    
    const updatedUser: User = {
        ...user,
        password: values.newPassword,
        passwordCreatedAt: new Date().toISOString(),
    };

    saveUser(updatedUser);

    toast({
      title: "Password Updated",
      description: "Your password has been changed successfully.",
    });

    router.push("/profile");
  }

  return (
    <div className="space-y-6">
       <div>
        <h1 className="text-3xl font-bold font-headline">Change Password</h1>
        <p className="text-muted-foreground">Update your account's password below.</p>
      </div>
      <Card className="max-w-2xl mx-auto">
        <CardHeader>
          <CardTitle>Set a New Password</CardTitle>
          <CardDescription>
            Choose a strong, new password for your account.
          </CardDescription>
        </CardHeader>
        <CardContent>
            <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                <FormField
                    control={form.control}
                    name="currentPassword"
                    render={({ field }) => (
                        <FormItem>
                        <FormLabel>Current Password</FormLabel>
                        <FormControl>
                            <Input type="password" placeholder="Enter your current password" {...field} />
                        </FormControl>
                        <FormMessage />
                        </FormItem>
                    )}
                />
                 <FormField
                    control={form.control}
                    name="newPassword"
                    render={({ field }) => (
                        <FormItem>
                        <FormLabel>New Password</FormLabel>
                        <FormControl>
                            <Input type="password" placeholder="Enter your new password" {...field} />
                        </FormControl>
                        <FormMessage />
                        </FormItem>
                    )}
                />
                 <FormField
                    control={form.control}
                    name="confirmPassword"
                    render={({ field }) => (
                        <FormItem>
                        <FormLabel>Confirm New Password</FormLabel>
                        <FormControl>
                            <Input type="password" placeholder="Confirm your new password" {...field} />
                        </FormControl>
                        <FormMessage />
                        </FormItem>
                    )}
                />
                <Button type="submit">
                    <KeyRound className="mr-2 h-4 w-4" />
                    Update Password
                </Button>
            </form>
            </Form>
        </CardContent>
      </Card>
    </div>
  );
}
