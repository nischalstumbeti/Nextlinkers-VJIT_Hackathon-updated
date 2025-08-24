
"use client"

import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Activity, UserCheck, AlertTriangle, Inbox, ShieldCheck } from "lucide-react";
import { useEffect, useState } from "react";
import { getAllRequests } from "@/lib/storage";

export function DashboardStats() {
    const [userRole, setUserRole] = useState<string | null>(null);
    const [stats, setStats] = useState({
        total: 0,
        pendingApprovals: 0,
        myPending: 0,
    });
    const [feedbackCount, setFeedbackCount] = useState(0);

    useEffect(() => {
        const role = localStorage.getItem("userRole");
        setUserRole(role);

        const allRequests = getAllRequests();
        const pending = allRequests.filter(r => r.status === 'Pending');
        
        // This would be filtered by current user in a real app
        const myPending = allRequests.filter(r => r.status === 'Pending');

        setStats({
            total: allRequests.length,
            pendingApprovals: pending.length,
            myPending: myPending.length,
        });

        if (role === 'admin') {
            const feedback = JSON.parse(localStorage.getItem("adminSecurityFeedback") || "[]");
            setFeedbackCount(feedback.length);
        }
    }, []);

    return (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium font-body">Total Requests</CardTitle>
                    <Activity className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                    <div className="text-2xl font-bold">{stats.total}</div>
                    <p className="text-xs text-muted-foreground">All requests in the system</p>
                </CardContent>
            </Card>
            <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium font-body">Pending Approvals</CardTitle>
                    <UserCheck className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                    <div className="text-2xl font-bold">{stats.pendingApprovals}</div>
                    <p className="text-xs text-muted-foreground">Across all users</p>
                </CardContent>
            </Card>
            <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium font-body">SLA Breached</CardTitle>
                    <AlertTriangle className="h-4 w-4 text-destructive" />
                </CardHeader>
                <CardContent>
                    <div className="text-2xl font-bold text-destructive">0</div>
                    <p className="text-xs text-muted-foreground">(SLA tracking not implemented)</p>
                </CardContent>
            </Card>
             {userRole === 'admin' ? (
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium font-body">Security Feedback</CardTitle>
                        <ShieldCheck className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{feedbackCount}</div>
                        <p className="text-xs text-muted-foreground">New feedback items on resolved incidents</p>
                    </CardContent>
                </Card>
             ) : (
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium font-body">My Pending Requests</CardTitle>
                        <Inbox className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{stats.myPending}</div>
                        <p className="text-xs text-muted-foreground">Awaiting action</p>
                    </CardContent>
                </Card>
             )}
        </div>
    );
}
