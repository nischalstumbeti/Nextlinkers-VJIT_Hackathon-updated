
"use client";

import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Briefcase, LogIn, User, ChevronsUpDown } from "lucide-react";
import { useState, useEffect, useMemo } from "react";
import { useToast } from "@/hooks/use-toast";
import { getAllUsers, getBranding, saveLoginHistory } from "@/lib/storage";
import type { Role, User as UserType } from "@/lib/data";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from "@/components/ui/command";
import { cn } from "@/lib/utils";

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
  const [selectedUser, setSelectedUser] = useState<UserType | null>(null);
  const [isPopoverOpen, setIsPopoverOpen] = useState(false);
  
  const router = useRouter();
  const { toast } = useToast();

  useEffect(() => {
    setIsClient(true);
    const activeUsers = getAllUsers().filter(u => !u.onHold);
    setAllUsers(activeUsers); 
    setBranding(getBranding());
  }, []);

  const handleLogin = () => {
    if (!selectedUser) {
        toast({
            variant: "destructive",
            title: "No User Selected",
            description: "Please select a user from the dropdown to log in.",
        });
        return;
    }

    const logDetails = generateLogDetails();
    
    localStorage.setItem("userRole", selectedUser.role);
    localStorage.setItem("userEmail", selectedUser.email);
    setCookie("userEmail", selectedUser.email, 7);
    setCookie("userRole", selectedUser.role, 7);

    saveLoginHistory({
        ...logDetails,
        status: 'Success',
        activity: `User logged in as ${selectedUser.role} via selection.`,
        api: 'POST /api/auth/select',
        userId: selectedUser.userId,
        userEmail: selectedUser.email,
    });

    router.push("/");
  };
  
  const activeUsers = useMemo(() => allUsers.filter(u => !u.onHold), [allUsers]);
  const avatarFallback = selectedUser ? selectedUser.name.split(' ').map(n => n[0]).join('').toUpperCase() : '?';

  if (!isClient) {
    return null;
  }

  return (
    <div className="flex min-h-screen flex-col bg-background/90 antialiased items-center justify-center p-4 relative overflow-hidden">
        <div className="absolute inset-0 bg-[url('data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20width%3D%2228%22%20height%3D%2228%22%20viewBox%3D%220%200%2028%2028%22%3E%3Cg%20fill-rule%3D%22evenodd%22%3E%3Cg%20id%3D%22ssquare%22%20fill%3D%22%239C92AC%22%20fill-opacity%3D%220.1%22%3E%3Cpath%20d%3D%22M14%202c6.627%200%2012%205.373%2012%2012s-5.373%2012-12%2012S2%2020.627%202%2014%207.373%202%2014%202zM0%2014c0%207.732%206.268%2014%2014%2014s14-6.268%2014-14S21.732%200%2014%200%200%206.268%200%2014z%22%2F%3E%3C%2Fg%3E%3C%2Fg%3E%3C%2Fsvg%3E')] opacity-30"></div>
        <Card className="w-full max-w-md shadow-2xl z-10 animate-in fade-in-50 zoom-in-95 duration-500">
            <CardHeader className="text-center">
                <div className="flex justify-center items-center gap-2 mx-auto mb-4">
                    <Briefcase className="h-10 w-10 text-primary" />
                </div>
                <CardTitle className="text-3xl font-headline font-bold">{branding.name}</CardTitle>
                <CardDescription>Select a user profile to enter the application</CardDescription>
            </CardHeader>
            <CardContent className="flex flex-col items-center gap-6">
                <div className="relative w-32 h-32 transition-all duration-300 ease-in-out">
                     <Avatar className={cn(
                        "w-32 h-32 text-4xl border-4 border-muted transition-all duration-500 ease-out",
                         selectedUser ? "border-primary scale-100 opacity-100" : "scale-90 opacity-50"
                     )}>
                        <AvatarImage src={selectedUser ? `https://placehold.co/128x128.png?text=${avatarFallback}` : ''} alt={selectedUser?.name} data-ai-hint="person portrait" />
                        <AvatarFallback className="bg-muted-foreground/10">{avatarFallback}</AvatarFallback>
                    </Avatar>
                </div>
                <div className="w-full text-center">
                    <h3 className={cn(
                        "text-xl font-semibold transition-opacity duration-300",
                         selectedUser ? "opacity-100" : "opacity-0"
                    )}>
                        {selectedUser?.name || 'Select a User'}
                    </h3>
                    <p className={cn(
                        "text-sm text-muted-foreground transition-opacity duration-300",
                        selectedUser ? "opacity-100" : "opacity-0"
                    )}>
                        {selectedUser ? `Logging in as: ${selectedUser.role.replace(/_/g, ' ')}` : "..."}
                    </p>
                </div>

                <Popover open={isPopoverOpen} onOpenChange={setIsPopoverOpen}>
                    <PopoverTrigger asChild>
                         <Button variant="outline" role="combobox" aria-expanded={isPopoverOpen} className="w-[80%] justify-between text-base py-6">
                            {selectedUser ? (
                                <span className="flex items-center gap-2"> <User className="h-4 w-4" /> {selectedUser.name}</span>
                            ) : "Select user..."}
                            <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                        </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-[300px] p-0">
                        <Command>
                            <CommandInput placeholder="Search user..." />
                            <CommandList>
                                <CommandEmpty>No user found.</CommandEmpty>
                                <CommandGroup>
                                    {activeUsers.map((user) => (
                                        <CommandItem
                                            key={user.email}
                                            value={user.name}
                                            onSelect={() => {
                                                setSelectedUser(user);
                                                setIsPopoverOpen(false);
                                            }}
                                        >
                                            <div className="flex flex-col">
                                                <span>{user.name}</span>
                                                <span className="text-xs text-muted-foreground capitalize">{user.role.replace(/_/g, ' ')}</span>
                                            </div>
                                        </CommandItem>
                                    ))}
                                </CommandGroup>
                            </CommandList>
                        </Command>
                    </PopoverContent>
                </Popover>
            </CardContent>
            <CardFooter>
                 <Button className="w-full text-lg py-6" onClick={handleLogin} disabled={!selectedUser}>
                    <LogIn className="mr-2 h-5 w-5" />
                    Login
                </Button>
            </CardFooter>
        </Card>
         <footer className="absolute bottom-4 text-center text-sm text-muted-foreground z-10">
          &copy; {new Date().getFullYear()} {branding.name}. All Rights Reserved. | Support: {branding.hotline}
        </footer>
    </div>
  );
}

    