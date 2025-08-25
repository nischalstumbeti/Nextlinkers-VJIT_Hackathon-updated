
"use client";

import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Briefcase } from "lucide-react";
import { useState, useEffect } from "react";
import { roleDetails } from "@/components/user-nav";
import { useToast } from "@/hooks/use-toast";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { getUserByEmail, saveUser, saveLoginHistory } from "@/lib/storage";

type Role = keyof typeof roleDetails;

const generateLogDetails = () => {
    const ips = ['192.168.1.10', '10.0.0.5', '172.16.0.20', '203.0.113.45', '198.51.100.1'];
    const locations = ['New York, USA', 'London, UK', 'Tokyo, Japan', 'Sydney, Australia', 'Berlin, Germany'];
    const randomIndex = Math.floor(Math.random() * ips.length);
    return {
        ip: ips[randomIndex],
        location: locations[randomIndex]
    }
}

function setCookie(name: string, value: string, days: number) {
    let expires = "";
    if (days) {
        const date = new Date();
        date.setTime(date.getTime() + (days*24*60*60*1000));
        expires = "; expires=" + date.toUTCString();
    }
    document.cookie = name + "=" + (value || "")  + expires + "; path=/";
}

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isClient, setIsClient] = useState(false);
  const router = useRouter();
  const { toast } = useToast();

  useEffect(() => {
    setIsClient(true);
    
    if (typeof window !== 'undefined' && !localStorage.getItem('users_initialized_v8')) {
        Object.entries(roleDetails).forEach(([roleKey, userDetails]) => {
            if (!getUserByEmail(userDetails.email)) {
                const userRole = roleKey as Role;
                const isDeveloper = userRole === 'developer';
                saveUser({
                    name: userDetails.name,
                    email: userDetails.email,
                    password: userRole === 'admin' ? 'admin' : 'password',
                    role: userRole,
                    defaultRole: userRole,
                    allowedRoles: isDeveloper ? Object.keys(roleDetails) : [userRole],
                });
            }
        });
        localStorage.setItem('users_initialized_v8', 'true');
    }

  }, []);

  const handleLogin = () => {
      const user = getUserByEmail(email);
      const logDetails = generateLogDetails();
      
      if (user && user.password === password) {
          localStorage.setItem("userRole", user.role);
          localStorage.setItem("userEmail", user.email);
          setCookie("userEmail", user.email, 7);
          setCookie("userRole", user.role, 7);

          saveLoginHistory({
              ...logDetails,
              status: 'Success',
              activity: 'User logged in successfully.',
              api: 'POST /api/auth/login',
              userId: user.role,
              userEmail: user.email,
          });

          router.push("/");
      } else {
          saveLoginHistory({
              ...logDetails,
              status: 'Failed',
              activity: `Failed login attempt for email ${email}.`,
              api: 'POST /api/auth/login',
              userId: 'unknown',
              userEmail: email,
          });
          toast({
              variant: "destructive",
              title: "Login Failed",
              description: "Invalid email or password. Please try again.",
          });
      }
  };
  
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
                <CardTitle className="text-2xl font-headline">Login</CardTitle>
                <CardDescription>Enter your credentials to access your dashboard.</CardDescription>
              </CardHeader>
              <CardContent className="grid gap-4">
                 <div className="grid gap-2">
                    <Label htmlFor="email">Email</Label>
                    <Input id="email" type="email" placeholder="user@netlink.edu" value={email} onChange={(e) => setEmail(e.target.value)} />
                 </div>
                 <div className="grid gap-2">
                    <Label htmlFor="password">Password</Label>
                    <Input id="password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} />
                 </div>
              </CardContent>
              <CardFooter>
                <Button onClick={handleLogin} className="w-full">
                    Sign In
                </Button>
              </CardFooter>
            </Card>
            <Card>
                <CardHeader>
                    <CardTitle className="text-lg">Test Accounts</CardTitle>
                    <CardDescription>Use these accounts for testing different roles.</CardDescription>
                </CardHeader>
                <CardContent className="text-sm space-y-2">
                    <p><strong>Admin:</strong> admin.user@netlink.edu / `admin`</p>
                    <p><strong>Developer:</strong> developer.user@netlink.edu / `password` (can switch roles)</p>
                    <p><strong>Faculty:</strong> faculty.user@netlink.edu / `password`</p>
                    <p><strong>Student:</strong> student.user@netlink.edu / `password`</p>
                    <p><strong>Auditor:</strong> auditor.user@netlink.edu / `password`</p>
                </CardContent>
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
