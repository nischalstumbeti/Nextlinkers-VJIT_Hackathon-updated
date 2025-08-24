
"use client";

import { usePathname, useRouter } from "next/navigation";
import { SidebarProvider, Sidebar, SidebarInset, SidebarTrigger, SidebarHeader, SidebarContent } from '@/components/ui/sidebar';
import { UserNav } from '@/components/user-nav';
import { MainNav } from '@/components/main-nav';
import { Briefcase } from 'lucide-react';
import React, { useEffect, useState } from "react";
import { getUserByEmail } from "@/lib/storage";

export function AppRouterLayout({ children }: { children: React.ReactNode }) {
    const pathname = usePathname();
    const router = useRouter();
    const [isClient, setIsClient] = useState(false);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        setIsClient(true);
        const userEmail = localStorage.getItem("userEmail");
        if (!userEmail) {
            if (pathname !== '/login') {
                router.push('/login');
            } else {
                 setIsLoading(false);
            }
        } else {
            setIsLoading(false);
        }
    }, [pathname, router]);

    const isLoginPage = pathname === '/login';

    if (isLoading) {
        return null; // Or a global loading spinner
    }
    
    if (isLoginPage) {
        return <>{children}</>;
    }

    if (!isClient) {
        return null; // Or a loading spinner
    }

    return (
        <SidebarProvider>
            <Sidebar className="print:hidden">
                <SidebarHeader className="border-b">
                <div className="flex items-center gap-2">
                    <Briefcase className="h-7 w-7 text-primary" />
                    <h1 className="text-xl font-headline font-bold text-primary">NetLink</h1>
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
            </SidebarInset>
        </SidebarProvider>
    )
}
