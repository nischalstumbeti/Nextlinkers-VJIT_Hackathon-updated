
"use client";

import { usePathname } from "next/navigation";
import { SidebarProvider, Sidebar, SidebarInset, SidebarTrigger, SidebarHeader, SidebarContent } from '@/components/ui/sidebar';
import { UserNav } from '@/components/user-nav';
import { MainNav } from '@/components/main-nav';
import { Briefcase } from 'lucide-react';
import React, { useState, useEffect } from "react";
import { FaqChatbot } from "./faq-chatbot";
import { getBranding } from "@/lib/storage";

export function AppRouterLayout({ children }: { children: React.ReactNode }) {
    const pathname = usePathname();
    const [branding, setBranding] = useState({ name: 'NetLink' });
    const isLoginPage = pathname === '/login';

    useEffect(() => {
        setBranding(getBranding());
    }, []);

    if (isLoginPage) {
        return <>{children}</>;
    }

    return (
        <SidebarProvider>
            <Sidebar className="print:hidden">
                <SidebarHeader className="border-b">
                <div className="flex items-center gap-2">
                    <Briefcase className="h-7 w-7 text-primary" />
                    <h1 className="text-xl font-headline font-bold text-primary">{branding.name}</h1>
                </div>
                </SidebarHeader>
                <SidebarContent>
                <MainNav />
                </SidebarContent>
            </Sidebar>
            <SidebarInset>
                <header className="sticky top-0 z-10 flex h-16 items-center justify-between border-b bg-background/80 px-4 backdrop-blur-sm sm:px-6 print:hidden">
                <SidebarTrigger className="md:hidden" />
                <div className="flex items-center gap-4 ml-auto">
                    <UserNav />
                </div>
                </header>
                <main className="flex-1 p-4 sm:p-6">{children}</main>
                <FaqChatbot />
            </SidebarInset>
        </SidebarProvider>
    )
}
