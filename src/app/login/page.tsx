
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

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isClient, setIsClient] = useState(false);
  const router = useRouter();
  const { toast } = useToast();

  useEffect(() => {
    setIsClient(true);
    // On mount, create a default admin if one doesn't exist.
    const defaultAdmin = getUserByEmail("admin.user@netlink.edu");
    if (!defaultAdmin) {
        localStorage.setItem('netlink_users', JSON.stringify([{
            name: 'Administrator',
            email: 'admin.user@netlink.edu',
            password: 'password',
            role: 'admin',
            passwordCreatedAt: new Date(0).toISOString() // A very old date
        }]));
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
            <Alert>
              <AlertTitle>Default Admin Login</AlertTitle>
              <AlertDescription>
                <p>You can log in as the default admin:</p>
                <p>Email: <strong>admin.user@netlink.edu</strong></p>
                <p>Password: <strong>password</strong></p>
              </AlertDescription>
            </Alert>
            <Card>
              <CardHeader>
                <CardTitle className="text-2xl font-headline">Login</CardTitle>
                <CardDescription>Enter your credentials to access your account.</CardDescription>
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
                <p className="text-xs text-muted-foreground text-center w-full">
                  Your IP and device info are recorded for security.
                </p>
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
