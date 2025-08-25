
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
import { getUserByEmail, saveUser, saveLoginHistory } from "@/lib/storage";

type Role = keyof typeof roleDetails;

// Helper to generate a somewhat realistic IP address and location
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
  const [role, setRole] = useState<Role>("student");
  const [isClient, setIsClient] = useState(false);
  const router = useRouter();
  const { toast } = useToast();

  useEffect(() => {
    setIsClient(true);
    
    // This logic ensures all default users are available for login.
    if (typeof window !== 'undefined' && !localStorage.getItem('users_initialized_v6')) {
        Object.entries(roleDetails).forEach(([roleKey, userDetails]) => {
            if (!getUserByEmail(userDetails.email)) {
                saveUser({
                    name: userDetails.name,
                    email: userDetails.email,
                    password: roleKey === 'admin' ? 'admin' : 'password',
                    role: roleKey as Role,
                });
            }
        });
        localStorage.setItem('users_initialized_v6', 'true');
    }

  }, []);

  useEffect(() => {
    const selectedRoleDetails = roleDetails[role];
    if (selectedRoleDetails) {
        setEmail(selectedRoleDetails.email);
        setPassword(role === 'admin' ? "admin" : "password");
    }
  }, [role]);

  const handleLogin = () => {
      const user = getUserByEmail(email);
      const logDetails = generateLogDetails();
      
      if (user && user.password === password && user.role === role) {
          localStorage.setItem("userRole", user.role);
          localStorage.setItem("userEmail", user.email);
          setCookie("userEmail", user.email, 7); // Set cookie for middleware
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
              activity: `Failed login attempt for role ${role}.`,
              api: 'POST /api/auth/login',
              userId: role,
              userEmail: email,
          });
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
  
  const handleRoleChange = (newRole: Role) => {
    setRole(newRole);
    const selectedRoleDetails = roleDetails[newRole];
    if (selectedRoleDetails) {
        setEmail(selectedRoleDetails.email);
        setPassword(newRole === 'admin' ? "admin" : "password");
    }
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
                     <Select value={role} onValueChange={(value) => handleRoleChange(value as Role)}>
                        <SelectTrigger id="role">
                            <SelectValue placeholder="Select your role" />
                        </SelectTrigger>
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
