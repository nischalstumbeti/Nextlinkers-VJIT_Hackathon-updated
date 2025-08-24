
"use client";

import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Briefcase } from "lucide-react";
import { useState, useEffect } from "react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  FormControl,
} from "@/components/ui/select"
import { roleDetails } from "@/components/user-nav";
import { useToast } from "@/hooks/use-toast";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { getUserByEmail, saveUser } from "@/lib/storage";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Terminal } from "lucide-react";

type Role = keyof typeof roleDetails;

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState<Role | "">("");
  const [isClient, setIsClient] = useState(false);
  const router = useRouter();
  const { toast } = useToast();

  useEffect(() => {
    setIsClient(true);
    
    // Create default users if they don't exist
    if (typeof window !== 'undefined' && !localStorage.getItem('users_initialized')) {
        Object.entries(roleDetails).forEach(([roleKey, userDetails]) => {
            if (!getUserByEmail(userDetails.email)) {
                saveUser({
                    name: userDetails.name,
                    email: userDetails.email,
                    password: 'password', // Default password
                    role: roleKey as Role,
                });
            }
        });
        localStorage.setItem('users_initialized', 'true');
    }

  }, []);

  const handleLogin = () => {
      const user = getUserByEmail(email);
      if (user && user.password === password && user.role === role) {
          localStorage.setItem("userRole", user.role);
          localStorage.setItem("userEmail", user.email);

          const passwordCreatedAt = user.passwordCreatedAt ? new Date(user.passwordCreatedAt) : new Date(0);
          const thirtyDaysAgo = new Date();
          thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

          if (passwordCreatedAt < thirtyDaysAgo) {
               toast({
                    title: "Password Expired",
                    description: "Please change your password before continuing.",
                    variant: "destructive",
               });
               router.push('/profile/change-password');
          } else {
              router.push("/");
          }

      } else {
          toast({
              variant: "destructive",
              title: "Login Failed",
              description: "Invalid email, password, or role. Please try again.",
          });
      }
  };

  const handleRoleSelect = (selectedRole: Role) => {
    setRole(selectedRole);
    const user = roleDetails[selectedRole];
    if (user) {
        setEmail(user.email);
        setPassword('password');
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
              <Terminal className="h-4 w-4" />
              <AlertTitle>Default Credentials</AlertTitle>
              <AlertDescription>
                Select a role from the dropdown to auto-fill with the default credentials. The password for all default users is: <code className="font-mono bg-muted px-1 py-0.5 rounded">password</code>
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
                    <Input id="email" type="email" placeholder="user@netlink.edu" value={email} onChange={(e) => setEmail(e.target.value)} />
                 </div>
                 <div className="grid gap-2">
                    <Label htmlFor="password">Password</Label>
                    <Input id="password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} />
                 </div>
                 <div className="grid gap-2">
                    <Label htmlFor="role">Role</Label>
                     <Select value={role} onValueChange={handleRoleSelect}>
                        <FormControl>
                            <SelectTrigger id="role">
                                <SelectValue placeholder="Select the role you are logging in as" />
                            </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                            <SelectItem value="student">Student</SelectItem>
                            <SelectItem value="faculty">Faculty</SelectItem>
                            <SelectItem value="admin">Administrator</SelectItem>
                            <SelectItem value="developer">Developer</SelectItem>
                            <SelectItem value="auditor">Auditor</SelectItem>
                        </SelectContent>
                    </Select>
                </div>
              </CardContent>
              <CardFooter className="flex flex-col items-start gap-4">
                <Button onClick={handleLogin} className="w-full" disabled={!email || !password || !role}>
                    Sign In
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
