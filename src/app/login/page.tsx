
"use client";

import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Briefcase, User, KeyRound, LogIn } from "lucide-react";
import { useState, useEffect } from "react";
import { useToast } from "@/hooks/use-toast";
import { getUserById, saveLoginHistory, getAllUsers, getBranding } from "@/lib/storage";
import type { Role } from "@/lib/data";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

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
  const [userId, setUserId] = useState("");
  const [password, setPassword] = useState("");
  const router = useRouter();
  const { toast } = useToast();

  useEffect(() => {
    setIsClient(true);
    getAllUsers(); 
    setBranding(getBranding());
  }, []);

  const handleLogin = () => {
      const user = getUserById(userId);
      const logDetails = generateLogDetails();
      
      if (user && user.password === password) {
          localStorage.setItem("userRole", user.role);
          localStorage.setItem("userEmail", user.email);
          setCookie("userEmail", user.email, 7);
          setCookie("userRole", user.role, 7);

          saveLoginHistory({
              ...logDetails,
              status: 'Success',
              activity: `User logged in as ${user.role}.`,
              api: 'POST /api/auth/login',
              userId: user.userId,
              userEmail: user.email,
          });

          router.push("/");
      } else {
           saveLoginHistory({
              ...logDetails,
              status: 'Failed',
              activity: `Failed login attempt for user ID: ${userId}.`,
              api: 'POST /api/auth/login',
              userId: 'unknown',
              userEmail: userId,
          });
          toast({
              variant: "destructive",
              title: "Login Failed",
              description: "Invalid User ID or password.",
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
        <div className="w-full max-w-sm space-y-6">
            <Card className="animate-in fade-in-50 duration-500">
              <CardHeader className="text-center">
                <CardTitle className="text-3xl font-headline">Welcome Back</CardTitle>
                <CardDescription>Enter your credentials to sign in.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                  <div className="space-y-2">
                      <Label htmlFor="userId"><User className="inline-block mr-2 h-4 w-4" />User ID</Label>
                      <Input 
                        id="userId" 
                        type="text" 
                        placeholder="e.g., developer.user@netlink.edu" 
                        value={userId}
                        onChange={(e) => setUserId(e.target.value)}
                      />
                  </div>
                   <div className="space-y-2">
                      <Label htmlFor="password"><KeyRound className="inline-block mr-2 h-4 w-4" />Password</Label>
                      <Input 
                        id="password" 
                        type="password" 
                        placeholder="********"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        onKeyPress={(e) => e.key === 'Enter' && handleLogin()}
                      />
                  </div>
              </CardContent>
              <CardFooter>
                  <Button className="w-full" onClick={handleLogin}>
                    <LogIn className="mr-2 h-4 w-4" />
                    Sign In
                  </Button>
              </CardFooter>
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

    