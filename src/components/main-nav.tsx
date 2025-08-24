
"use client"

import Link from "next/link";
import { usePathname } from "next/navigation";
import React, { useEffect, useState } from "react";
import {
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
} from "@/components/ui/sidebar";
import {
  LayoutDashboard,
  FilePlus,
  ClipboardList,
  CheckCircle,
  Bell,
  FileText,
  Code,
  Users,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";

interface MenuItem {
  href: string;
  label: string;
  icon: LucideIcon;
  roles: ('student' | 'faculty' | 'developer' | 'admin' | 'auditor')[];
}

const allMenuItems: MenuItem[] = [
  { href: "/", label: "Dashboard", icon: LayoutDashboard, roles: ['student', 'faculty', 'developer', 'admin', 'auditor'] },
  { href: "/requests/new", label: "New Request", icon: FilePlus, roles: ['student', 'faculty'] },
  { href: "/requests", label: "My Requests", icon: ClipboardList, roles: ['student', 'faculty'] },
  { href: "/approvals", label: "Approvals", icon: CheckCircle, roles: ['faculty', 'admin'] },
  { href: "/documents", label: "Documents", icon: FileText, roles: ['student', 'faculty', 'developer', 'admin', 'auditor'] },
  { href: "/notifications", label: "Notifications", icon: Bell, roles: ['student', 'faculty', 'developer', 'admin', 'auditor'] },
  { href: "/admin/user-management", label: "User Management", icon: Users, roles: ['admin'] },
  { href: "/developer", label: "Developer", icon: Code, roles: ['developer'] },
];

export function MainNav() {
  const pathname = usePathname();
  const [userRole, setUserRole] = useState<string | null>(null);

  useEffect(() => {
    // On the client, read the role from localStorage.
    const role = localStorage.getItem("userRole");
    setUserRole(role);
  }, []);

  const menuItems = userRole
    ? allMenuItems.filter(item => item.roles.includes(userRole as any))
    : [];

  // Don't render anything on the server or until the role is loaded.
  if (!userRole) {
    return null;
  }

  return (
    <SidebarMenu>
      {menuItems.map((item) => (
        <SidebarMenuItem key={item.href}>
          <SidebarMenuButton
            asChild
            isActive={pathname.startsWith(item.href) && (item.href !== '/' || pathname === '/')}
            tooltip={item.label}
          >
            <Link href={item.href}>
              <item.icon />
              <span>{item.label}</span>
            </Link>
          </SidebarMenuButton>
        </SidebarMenuItem>
      ))}
    </SidebarMenu>
  );
}
