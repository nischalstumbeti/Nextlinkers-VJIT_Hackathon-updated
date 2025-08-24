
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Avatar,
  AvatarFallback,
  AvatarImage,
} from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { LogOut, User, History, Bell } from "lucide-react";


const roleDetails = {
  student: {
    name: "Student User",
    email: "student.user@netlink.edu",
    avatar: "S"
  },
  faculty: {
    name: "Faculty Member",
    email: "faculty.member@netlink.edu",
    avatar: "F"
  },
  developer: {
    name: "Developer",
    email: "dev.user@netlink.edu",
    avatar: "D"
  },
  admin: {
    name: "Administrator",
    email: "admin.user@netlink.edu",
    avatar: "A"
  },
  auditor: {
    name: "Auditor",
    email: "auditor.user@netlink.edu",
    avatar: "U"
  }
}

export function UserNav() {
  const [userRole, setUserRole] = useState<keyof typeof roleDetails | null>(null);
  const router = useRouter();

  useEffect(() => {
    const role = localStorage.getItem("userRole") as keyof typeof roleDetails | null;
    if (role && roleDetails[role]) {
      setUserRole(role);
    } else {
       // default to student if no role, or invalid role
       setUserRole('student');
    }
  }, []);

  const handleLogout = () => {
    localStorage.removeItem("userRole");
    router.push("/login");
  };

  const details = userRole ? roleDetails[userRole] : null;

  if (!details) {
    return null; // or a loading skeleton
  }

  return (
    <>
    <Link href="/notifications">
      <Button variant="ghost" size="icon">
        <Bell className="h-5 w-5" />
        <span className="sr-only">Notifications</span>
      </Button>
    </Link>
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" className="relative h-9 w-9 rounded-full">
          <Avatar className="h-9 w-9">
            <AvatarImage src={`https://placehold.co/40x40.png?text=${details.avatar}`} alt={`@${userRole}`} data-ai-hint="person portrait" />
            <AvatarFallback>{details.avatar}</AvatarFallback>
          </Avatar>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent className="w-56" align="end" forceMount>
        <DropdownMenuLabel className="font-normal">
          <div className="flex flex-col space-y-1">
            <p className="text-sm font-medium leading-none font-headline">{details.name}</p>
            <p className="text-xs leading-none text-muted-foreground">
              {details.email}
            </p>
          </div>
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuGroup>
          <DropdownMenuItem asChild>
            <Link href="/profile">
              <User className="mr-2 h-4 w-4" />
              <span>Profile</span>
            </Link>
          </DropdownMenuItem>
          <DropdownMenuItem asChild>
             <Link href="/login-history">
              <History className="mr-2 h-4 w-4" />
              <span>Login History</span>
            </Link>
          </DropdownMenuItem>
        </DropdownMenuGroup>
        <DropdownMenuSeparator />
        <DropdownMenuItem onClick={handleLogout}>
          <LogOut className="mr-2 h-4 w-4" />
          <span>Log out</span>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
    </>
  );
}
