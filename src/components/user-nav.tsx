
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
import { LogOut, User as UserIcon, History, Bell, KeyRound } from "lucide-react";
import { getUserByEmail } from "@/lib/storage";

export const roleDetails = {
  student: {
    name: "Student User",
    email: "student.user@netlink.edu",
    avatar: "S"
  },
  faculty: {
    name: "Faculty User",
    email: "faculty.user@netlink.edu",
    avatar: "F"
  },
  developer: {
    name: "Developer User",
    email: "developer.user@netlink.edu",
    avatar: "D"
  },
  admin: {
    name: "Admin User",
    email: "admin.user@netlink.edu",
    avatar: "A"
  },
  auditor: {
    name: "Auditor User",
    email: "auditor.user@netlink.edu",
    avatar: "U"
  }
}

interface CurrentUser {
    name: string;
    email: string;
    avatar: string;
}

function deleteCookie(name: string) {
    document.cookie = name + '=; Path=/; Expires=Thu, 01 Jan 1970 00:00:01 GMT;';
}

export function UserNav() {
  const [currentUser, setCurrentUser] = useState<CurrentUser | null>(null);
  const router = useRouter();

  useEffect(() => {
    const email = localStorage.getItem("userEmail");
    if (email) {
      const user = getUserByEmail(email);
      if (user) {
        setCurrentUser({
            name: user.name,
            email: user.email,
            avatar: user.name.split(' ').map(n => n[0]).join('').toUpperCase() || 'U'
        });
      }
    }
  }, []);

  const handleLogout = () => {
    localStorage.removeItem("userRole");
    localStorage.removeItem("userEmail");
    deleteCookie("userEmail");
    deleteCookie("userRole");
    router.push("/login");
  };

  if (!currentUser) {
    return null;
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
            <AvatarImage src={`https://placehold.co/40x40.png?text=${currentUser.avatar}`} alt={currentUser.name} data-ai-hint="person portrait" />
            <AvatarFallback>{currentUser.avatar}</AvatarFallback>
          </Avatar>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent className="w-56" align="end" forceMount>
        <DropdownMenuLabel className="font-normal">
          <div className="flex flex-col space-y-1">
            <p className="text-sm font-medium leading-none font-headline">{currentUser.name}</p>
            <p className="text-xs leading-none text-muted-foreground">
              {currentUser.email}
            </p>
          </div>
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuGroup>
          <DropdownMenuItem asChild>
            <Link href="/profile">
              <UserIcon className="mr-2 h-4 w-4" />
              <span>Profile</span>
            </Link>
          </DropdownMenuItem>
           <DropdownMenuItem asChild>
            <Link href="/profile/change-password">
              <KeyRound className="mr-2 h-4 w-4" />
              <span>Change Password</span>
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
