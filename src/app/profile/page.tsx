
"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { roleDetails } from "@/components/user-nav";

interface User {
    name: string;
    email: string;
    role: string;
}

export default function ProfilePage() {
  const [user, setUser] = useState<User | null>(null);
  const router = useRouter();

  useEffect(() => {
    const userRole = localStorage.getItem("userRole") as keyof typeof roleDetails;
    const userEmail = localStorage.getItem("userEmail");
    if (userRole && userEmail && roleDetails[userRole]) {
      const fetchedUser = roleDetails[userRole];
      setUser({
          ...fetchedUser,
          role: userRole
      });
    } else {
        router.push('/login');
    }
  }, [router]);

  if (!user) {
    return (
       <div className="space-y-6">
        <h1 className="text-3xl font-bold font-headline">My Profile</h1>
        <p className="text-muted-foreground">Loading user data...</p>
      </div>
    )
  }
  
  const avatarFallback = user.name.split(' ').map(n => n[0]).join('').toUpperCase() || 'U';

  return (
    <div className="space-y-6">
       <div>
        <h1 className="text-3xl font-bold font-headline">My Profile</h1>
        <p className="text-muted-foreground">View and manage your personal information.</p>
      </div>
      <Card>
        <CardHeader>
          <CardTitle>User Profile</CardTitle>
          <CardDescription>This is your profile information.</CardDescription>
        </CardHeader>
        <CardContent className="flex items-center gap-6">
            <Avatar className="h-24 w-24">
                <AvatarImage src={`https://placehold.co/100x100.png?text=${avatarFallback}`} alt={user.name} data-ai-hint="person portrait" />
                <AvatarFallback>{avatarFallback}</AvatarFallback>
            </Avatar>
            <div className="space-y-2">
                <h2 className="text-2xl font-bold font-headline">{user.name}</h2>
                <p className="text-muted-foreground">{user.email}</p>
                <p className="text-sm capitalize">Role: {user.role}</p>
            </div>
        </CardContent>
      </Card>
    </div>
  );
}
