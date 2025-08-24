
"use client";

import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Briefcase } from "lucide-react";
import { useState, useEffect } from "react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { getUserByEmail } from "@/lib/storage";
import { useToast } from "@/hooks/use-toast";
import { differenceInDays } from 'date-fns';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { roleDetails } from "@/components/user-nav";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isClient, setIsClient] = useState(false);
  const router = useRouter();
  const { toast } = useToast();

  useEffect(() => {
    setIsClient(true);
    const defaultAdmin = getUserByEmail("admin.user@netlink.edu");
    if (!defaultAdmin) {
        localStorage.setItem('netlink_users', JSON.stringify([{
            name: 'Administrator',
            email: 'admin.user@netlink.edu',
            password: 'password',
            role: 'admin',
            passwordCreatedAt: new Date(0).toISOString()
        }]));
    }
     const studentUser = getUserByEmail("student.user@netlink.edu");
    if (!studentUser) {
        const users = JSON.parse(localStorage.getItem('netlink_users') || '[]');
        users.push({
            name: 'Student User',
            email: 'student.user@netlink.edu',
            password: 'password',
            role: 'student',
            passwordCreatedAt: new Date(0).toISOString()
        });
        localStorage.setItem('netlink_users', JSON.stringify(users));
    }
     const facultyUser = getUserByEmail("faculty.member@netlink.edu");
    if (!facultyUser) {
        const users = JSON.parse(localStorage.getItem('netlink_users') || '[]');
        users.push({
            name: 'Faculty Member',
            email: 'faculty.member@netlink.edu',
            password: 'password',
            role: 'faculty',
            passwordCreatedAt: new Date(0).toISOString()
        });
        localStorage.setItem('netlink_users', JSON.stringify(users));
    }
      const devUser = getUserByEmail("dev.user@netlink.edu");
    if (!devUser) {
        const users = JSON.parse(localStorage.getItem('netlink_users') || '[]');
        users.push({
            name: 'Developer',
            email: 'dev.user@netlink.edu',
            password: 'password',
            role: 'developer',
            passwordCreatedAt: new Date(0).toISOString()
        });
        localStorage.setItem('netlink_users', JSON.stringify(users));
    }
  }, []);

  const handleLogin = () => {
    const user = getUserByEmail(email);

    if (user && user.password === password) {
      localStorage.setItem("userRole", user.role);
      localStorage.setItem("userEmail", user.email);

      const passwordAge = differenceInDays(new Date(), new Date(user.passwordCreatedAt));

      if (passwordAge > 30) {
        toast({
          variant: "destructive",
          title: "Password Expired",
          description: "For security, you must change your temporary password.",
        });
        router.push("/profile/change-password");
      } else {
        router.push("/");
      }

    } else {
      toast({
        variant: "destructive",
        title: "Login Failed",
        description: "Invalid email or password. Please try again.",
      });
    }
  };
  
  const handleRoleSelect = (role: keyof typeof roleDetails) => {
    const user = roleDetails[role];
    setEmail(user.email);
    setPassword('password');
  }


  if (!isClient) {
    return null;
  }

  return (
    <div className="flex min-h-screen flex-col bg-background">
      <header className="p-4 border-b bg-card">
        <div className="container mx-auto flex justify-between items-center">
          <div className="flex items-center gap-2">
            <Briefcase className="h-8 w-8 text-primary" />
            <span className="text-xl font-headline font-bold">NetLink</span>
          </div>
          <span className="text-sm font-body text-muted-foreground">Support Hotline: 1-800-123-4567</span>
        </div>
      </header>
      <main className="flex-1 flex items-center justify-center p-4">
        <div className="w-full max-w-md space-y-6">
             <Card>
                <CardHeader>
                    <CardTitle className="text-2xl font-headline">Select Persona</CardTitle>
                    <CardDescription>Choose a role to log in as a test user. Use the form below for specific user accounts.</CardDescription>
                </CardHeader>
                <CardContent>
                     <Select onValueChange={(role: keyof typeof roleDetails) => handleRoleSelect(role)}>
                        <SelectTrigger>
                            <SelectValue placeholder="Select a role to login..." />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="student">Student</SelectItem>
                            <SelectItem value="faculty">Faculty</SelectItem>
                            <SelectItem value="admin">Administrator</SelectItem>
                            <SelectItem value="developer">Developer</SelectItem>
                            <SelectItem value="auditor">Auditor</SelectItem>
                        </SelectContent>
                    </Select>
                </CardContent>
            </Card>
            <Card>
              <CardHeader>
                <CardTitle className="text-xl font-headline">Specific User Login</CardTitle>
                <CardDescription>Enter credentials for a specific account, like one created by an admin.</CardDescription>
              </CardHeader>
              <CardContent className="grid gap-4">
                <div className="grid gap-2">
                  <Label htmlFor="email">Email</Label>
                  <Input id="email" type="email" placeholder="user@netlink.edu" required value={email} onChange={(e) => setEmail(e.target.value)} />
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="password">Password</Label>
                  <Input id="password" type="password" required value={password} onChange={(e) => setPassword(e.target.value)} />
                </div>
              </CardContent>
              <CardFooter className="flex flex-col items-start gap-4">
                <Button className="w-full" onClick={handleLogin} disabled={!email || !password}>
                  Login
                </Button>
              </CardFooter>
            </Card>
        </div>
      </main>
      <footer className="p-4 border-t bg-card">
        <div className="container mx-auto text-center text-sm text-muted-foreground">
          &copy; {new Date().getFullYear()} NetLink University. All Rights Reserved.
        </div>
      </footer>
    </div>
  );
}
