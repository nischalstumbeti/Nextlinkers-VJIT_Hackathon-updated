import type { Metadata } from 'next';
import './globals.css';
import { SidebarProvider, Sidebar, SidebarInset, SidebarTrigger, SidebarHeader, SidebarContent, SidebarFooter } from '@/components/ui/sidebar';
import { UserNav } from '@/components/user-nav';
import { MainNav } from '@/components/main-nav';
import { Toaster } from "@/components/ui/toaster"
import { Briefcase } from 'lucide-react';
import { AppRouterLayout } from '@/components/app-router-layout';

export const metadata: Metadata = {
  title: 'NetLink',
  description: 'Online Compliment/Feedback, Service Requests & Grievance Redressal',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link href="https://fonts.googleapis.com/css2?family=Verdana&display=swap" rel="stylesheet" />
        <link href="https://fonts.googleapis.com/css2?family=Tahoma&display=swap" rel="stylesheet" />
      </head>
      <body className="font-body antialiased">
        <AppRouterLayout>
            {children}
        </AppRouterLayout>
        <Toaster />
      </body>
    </html>
  );
}
