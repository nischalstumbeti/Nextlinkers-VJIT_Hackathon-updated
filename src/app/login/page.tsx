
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
} from "@/components/ui/select"
import { roleDetails } from "@/components/user-nav";
import { useToast } from "@/hooks/use-toast";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

type Role = keyof typeof roleDetails;

export default function LoginPage() {
  const [selectedRole, setSelectedRole] = useState<Role | "">("");
  const [isClient, setIsClient] = useState(false);
  const router = useRouter();
  const { toast } = useToast();

  useEffect(() => {
    setIsClient(true);
  }, []);

  const handleLogin = () => {
    if (selectedRole) {
      localStorage.setItem("userRole", selectedRole);
      const user = roleDetails[selectedRole];
      localStorage.setItem("userEmail", user.email);
      router.push("/");
    } else {
      toast({
        variant: "destructive",
        title: "Login Failed",
        description: "Please select a role to log in.",
      });
    }
  };

  const handleRoleSelect = (role: Role) => {
    setSelectedRole(role);
    localStorage.setItem("userRole", role);
    const user = roleDetails[role];
    localStorage.setItem("userEmail", user.email);
    router.push("/");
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
                <CardTitle className="text-2xl font-headline">Persona-Based Login</CardTitle>
                <CardDescription>Select a user persona to access the application.</CardDescription>
              </CardHeader>
              <CardContent className="grid gap-4">
                 <div className="grid gap-2">
                    <Label htmlFor="role">Select Persona</Label>
                     <Select value={selectedRole} onValueChange={(role: Role) => handleRoleSelect(role)}>
                        <SelectTrigger id="role">
                            <SelectValue placeholder="Select a persona to log in as" />
                        </SelectTrigger>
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
                 <div className="text-xs text-muted-foreground">
                    This is a simulated login. No actual authentication is performed.
                </div>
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
