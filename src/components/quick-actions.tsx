"use client";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { FilePlus, Briefcase, HeartPulse, ShieldCheck, Award, MessageSquare, AlertOctagon } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";

const serviceOptions = [
  {
    title: "Leave Request",
    description: "Submit a request for personal or vacation leave.",
    icon: Briefcase,
    href: "/requests/new?type=leave",
  },
  {
    title: "Medical Claim",
    description: "File a claim for medical expense reimbursement.",
    icon: HeartPulse,
    href: "/requests/new?type=medical",
  },
  {
    title: "On-Duty Request",
    description: "Request for being marked as on-duty for official work.",
    icon: ShieldCheck,
    href: "/requests/new?type=on-duty",
  },
  {
    title: "Certificate Issuance",
    description: "Request an official certificate from the university.",
    icon: Award,
    href: "/requests/new?type=certificate",
  },
  {
    title: "Feedback/Compliment",
    description: "Share your feedback or compliment with the administration.",
    icon: MessageSquare,
    href: "/requests/new?type=feedback",
  },
  {
    title: "Grievance Redressal",
    description: "Raise a grievance for any issues you are facing.",
    icon: AlertOctagon,
    href: "/requests/new?type=grievance",
  },
];

export function QuickActions() {
    const [userRole, setUserRole] = useState<string | null>(null);

    useEffect(() => {
        const role = localStorage.getItem("userRole");
        setUserRole(role);
    }, []);

    // Only show quick actions for roles that can create requests
    if (userRole !== 'student' && userRole !== 'faculty') {
        return null;
    }

  return (
    <Card>
        <CardHeader>
            <CardTitle className="font-headline">Quick Actions</CardTitle>
            <CardDescription>Start a new service request from the options below.</CardDescription>
        </CardHeader>
        <CardContent className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {serviceOptions.map((option) => (
                <div key={option.title} className="flex flex-col items-start gap-4 p-4 border rounded-lg bg-card hover:bg-muted/50 transition-colors">
                    <div className="flex items-center gap-3">
                        <div className="bg-primary/10 text-primary p-2 rounded-md">
                            <option.icon className="h-6 w-6" />
                        </div>
                        <h3 className="text-lg font-semibold font-headline">{option.title}</h3>
                    </div>
                    <p className="text-sm text-muted-foreground flex-grow">{option.description}</p>
                    <Button asChild variant="secondary" className="w-full">
                        <Link href={option.href}>
                            <FilePlus className="mr-2" />
                            Create Request
                        </Link>
                    </Button>
                </div>
            ))}
        </CardContent>
    </Card>
  );
}
