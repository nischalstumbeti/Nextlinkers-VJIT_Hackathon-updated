
"use client";

import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Briefcase, LogIn } from "lucide-react";
import { useState, useEffect, useMemo } from "react";
import { useToast } from "@/hooks/use-toast";
import { getAllUsers, getBranding, saveLoginHistory } from "@/lib/storage";
import type { Role, User as UserType } from "@/lib/data";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";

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
  const [allUsers, setAllUsers] = useState<UserType[]>([]);
  const router = useRouter();
  const { toast } = useToast();

  useEffect(() => {
    setIsClient(true);
    setAllUsers(getAllUsers()); 
    setBranding(getBranding());
  }, []);

  const handleLogin = (user: UserType) => {
    // This check is removed to allow on-hold users to log in
    // and see the "glass door" overlay.
    // if (user.onHold) {
    //     toast({
    //         variant: "destructive",
    //         title: "Account On Hold",
    //         description: `${user.holdReason || 'Your account is temporarily suspended.'} Please contact your faculty advisor or an admin for more details.`,
    //         duration: 10000,
    //     });
    //     return;
    // }

    const logDetails = generateLogDetails();
    
    localStorage.setItem("userRole", user.role);
    localStorage.setItem("userEmail", user.email);
    setCookie("userEmail", user.email, 7);
    setCookie("userRole", user.role, 7);

    saveLoginHistory({
        ...logDetails,
        status: 'Success',
        activity: `User logged in as ${user.role} via selection.`,
        api: 'POST /api/auth/select',
        userId: user.userId,
        userEmail: user.email,
    });

    router.push("/");
  };
  
  const groupedUsers = useMemo(() => {
    return allUsers.reduce((acc, user) => {
        const role = user.role.replace(/_/g, ' ');
        if (!acc[role]) {
            acc[role] = [];
        }
        acc[role].push(user);
        return acc;
    }, {} as Record<string, UserType[]>);
  }, [allUsers]);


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
      <main className="flex-1 container mx-auto p-4 sm:p-6 lg:p-8">
        <div className="w-full max-w-4xl mx-auto space-y-6">
            <div className="text-center">
                <h1 className="text-3xl font-headline font-bold">Select a User to Log In</h1>
                <p className="text-muted-foreground">For testing purposes, click any user to log in as them.</p>
            </div>
            
            {Object.entries(groupedUsers).map(([role, users]) => (
                <Card key={role}>
                    <CardHeader>
                        <CardTitle className="capitalize font-headline">{role}s</CardTitle>
                    </CardHeader>
                    <CardContent className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                        {users.map(user => {
                            const avatarFallback = user.name.split(' ').map(n => n[0]).join('').toUpperCase() || 'U';
                            return (
                                <button key={user.email} onClick={() => handleLogin(user)} className="text-left w-full p-0 m-0">
                                    <div className={`p-4 border rounded-lg hover:bg-muted/50 transition-colors flex items-center gap-3 w-full h-full ${user.onHold ? 'bg-yellow-50 dark:bg-yellow-900/20 opacity-60' : ''}`}>
                                        <Avatar>
                                            <AvatarImage src={`https://placehold.co/40x40.png?text=${avatarFallback}`} data-ai-hint="person portrait" />
                                            <AvatarFallback>{avatarFallback}</AvatarFallback>
                                        </Avatar>
                                        <div>
                                            <p className="font-semibold">{user.name}</p>
                                            <p className="text-xs text-muted-foreground">{user.email}</p>
                                            {user.onHold && <Badge variant="destructive" className="mt-1">On Hold</Badge>}
                                        </div>
                                    </div>
                                </button>
                            )
                        })}
                    </CardContent>
                </Card>
            ))}
             {allUsers.length === 0 && (
                <Card>
                    <CardContent className="p-8 text-center text-muted-foreground">
                        <p>No users found. The default 'developer' and 'admin' accounts should be created automatically.</p>
                        <p>If they are missing, there might have been an initialization error.</p>
                    </CardContent>
                </Card>
            )}
        </div>
      </main>
      <footer className="p-4 border-t bg-card mt-auto">
        <div className="container mx-auto text-center text-sm text-muted-foreground">
          &copy; {new Date().getFullYear()} {branding.name}. All Rights Reserved.
        </div>
      </footer>
    </div>
  );
}
