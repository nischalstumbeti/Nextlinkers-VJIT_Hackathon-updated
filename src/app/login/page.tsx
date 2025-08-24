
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

type Role = keyof typeof roleDetails;

export default function LoginPage() {
  const [email, setEmail] = useState("user@netlink.edu");
  const [password, setPassword] = useState("password");
  const [role, setRole] = useState<Role>("student");
  const [isClient, setIsClient] = useState(false);
  const router = useRouter();
  const { toast } = useToast();

  useEffect(() => {
    setIsClient(true);
    
    // This logic ensures all default users are available for login.
    if (typeof window !== 'undefined' && !localStorage.getItem('users_initialized_v4')) {
        Object.entries(roleDetails).forEach(([roleKey, userDetails]) => {
            if (!getUserByEmail(userDetails.email)) {
                saveUser({
                    name: userDetails.name,
                    email: userDetails.email,
                    password: 'password', 
                    role: roleKey as Role,
                });
            }
        });
        localStorage.setItem('users_initialized_v4', 'true');
    }

  }, []);

  const handleLogin = () => {
      const selectedRoleDetails = roleDetails[role];
      if (!selectedRoleDetails) {
          toast({
              variant: "destructive",
              title: "Login Failed",
              description: "Please select a valid role.",
          });
          return;
      }

      // We use the selected role to find the correct user's email
      const user = getUserByEmail(selectedRoleDetails.email);
      
      if (user && user.password === password) {
          localStorage.setItem("userRole", user.role);
          localStorage.setItem("userEmail", user.email);
          router.push("/");
      } else {
          toast({
              variant: "destructive",
              title: "Login Failed",
              description: "Invalid credentials for the selected role. Please try again.",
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
                <CardDescription>Select a role to access the corresponding dashboard.</CardDescription>
              </CardHeader>
              <CardContent className="grid gap-4">
                 <div className="grid gap-2">
                    <Label htmlFor="email">Email</Label>
                    <Input id="email" type="email" placeholder="user@netlink.edu" value={email} readOnly disabled />
                 </div>
                 <div className="grid gap-2">
                    <Label htmlFor="password">Password</Label>
                    <Input id="password" type="password" value={password} readOnly disabled />
                 </div>
                 <div className="grid gap-2">
                    <Label htmlFor="role">Role</Label>
                     <Select value={role} onValueChange={(value) => setRole(value as Role)}>
                        <FormControl>
                            <SelectTrigger id="role">
                                <SelectValue placeholder="Select your role" />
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
                </div>
              </CardContent>
              <CardFooter>
                <Button onClick={handleLogin} className="w-full" disabled={!role}>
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
