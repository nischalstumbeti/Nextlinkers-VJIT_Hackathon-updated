

"use client";

import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Briefcase, User, KeyRound, ArrowRight, LogIn, Shield } from "lucide-react";
import { useState, useEffect } from "react";
import { useToast } from "@/hooks/use-toast";
import { getUserByEmail, saveLoginHistory, getAllUsers, getBranding } from "@/lib/storage";
import { roleDetails } from "@/components/user-nav";
import { cn } from "@/lib/utils";
import type { Role } from "@/lib/data";


const generateLogDetails = () => {
    const ips = ['192.168.1.10', '10.0.0.5', '172.16.0.20', '203.0.113.45', '198.51.100.1'];
    const locations = ['New York, USA', 'London, UK', 'Tokyo, Japan', 'Sydney, Australia', 'Berlin, Germany'];
    const randomIndex = Math.floor(Math.random() * ips.length);

    let browser = "Unknown";
    let device = "Unknown";
    if (typeof window !== 'undefined') {
        const ua = navigator.userAgent;
        if (ua.includes("Firefox")) browser = "Firefox";
        else if (ua.includes("Chrome")) browser = "Chrome";
        else if (ua.includes("Safari")) browser = "Safari";
        else if (ua.includes("MSIE") || ua.includes("Trident/")) browser = "Internet Explorer";

        if (/Mobi|Android/i.test(ua)) device = "Mobile";
        else if (/Tablet/i.test(ua)) device = "Tablet";
        else device = "Desktop";
    }

    return {
        ip: ips[randomIndex],
        location: locations[randomIndex],
        browser,
        device,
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
  const [isClient, setIsClient] = useState(false);
  const [branding, setBranding] = useState({ name: 'NetLink', hotline: '1-800-123-4567' });
  const router = useRouter();
  const { toast } = useToast();

  useEffect(() => {
    setIsClient(true);
    // This triggers the default user creation in storage if it hasn't happened yet.
    getAllUsers(); 
    setBranding(getBranding());
  }, []);

  const handleLogin = (role: Role) => {
      const userDetails = roleDetails[role];
      const user = getUserByEmail(userDetails.email);
      const logDetails = generateLogDetails();
      
      if (user) {
          localStorage.setItem("userRole", role);
          localStorage.setItem("userEmail", user.email);
          setCookie("userEmail", user.email, 7);
          setCookie("userRole", role, 7);

          saveLoginHistory({
              ...logDetails,
              status: 'Success',
              activity: `User logged in as ${role}.`,
              api: 'POST /api/auth/login',
              userId: user.role,
              userEmail: user.email,
          });

          router.push("/");
      } else {
           saveLoginHistory({
              ...logDetails,
              status: 'Failed',
              activity: `Failed login attempt for role: ${role}.`,
              api: 'POST /api/auth/login',
              userId: 'unknown',
              userEmail: userDetails.email,
          });
          toast({
              variant: "destructive",
              title: "Login Failed",
              description: `Could not find user data for role: ${role}.`,
          });
      }
  };

  if (!isClient) {
    return null;
  }

  return (
    <div className="flex min-h-screen flex-col bg-background antialiased">
      <header className="p-4 border-b bg-card">
        <div className="container mx-auto flex justify-between items-center">
          <div className="flex items-center gap-2">
            <Briefcase className="h-8 w-8 text-primary" />
            <span className="text-xl font-headline font-bold">{branding.name}</span>
          </div>
          <span className="text-sm font-body text-muted-foreground">Support Hotline: {branding.hotline}</span>
        </div>
      </header>
      <main className="flex-1 flex items-center justify-center p-4">
        <div className="w-full max-w-md space-y-6">
            <Card className="animate-in fade-in-50 duration-500">
              <CardHeader className="text-center">
                <CardTitle className="text-3xl font-headline">One-Click Login</CardTitle>
                <CardDescription>Select a role to instantly log in for testing.</CardDescription>
              </CardHeader>
              <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {Object.entries(roleDetails).map(([role, details]) => (
                     <Button 
                        key={role} 
                        variant="outline" 
                        className="p-6 justify-start text-base hover:bg-accent hover:shadow-lg hover:-translate-y-1 transition-all duration-200"
                        onClick={() => handleLogin(role as Role)}
                     >
                        <Shield className="mr-3 h-5 w-5" />
                        <div className="flex flex-col items-start">
                            <span className="font-semibold capitalize">{role.replace(/_/g, ' ')}</span>
                        </div>
                    </Button>
                  ))}
              </CardContent>
            </Card>
        </div>
      </main>
      <footer className="p-4 border-t bg-card">
        <div className="container mx-auto text-center text-sm text-muted-foreground">
          &copy; {new Date().getFullYear()} {branding.name}. All Rights Reserved.
        </div>
      </footer>
    </div>
  );
}
