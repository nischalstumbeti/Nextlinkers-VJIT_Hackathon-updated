
"use client";

import { useEffect, useState } from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { getFacultyMappings, getAllStudents, getAllRequests, getUserByEmail } from "@/lib/storage";
import type { Student, UserRequest, GrievanceSubmission } from "@/lib/data";
import { getStatusClass } from "@/lib/data";

interface Mentee extends Student {
    requests: UserRequest[];
    grievances: GrievanceSubmission[];
}

export default function MyMenteesPage() {
    const [mentees, setMentees] = useState<Mentee[]>([]);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        const facultyEmail = localStorage.getItem("userEmail");
        if (!facultyEmail) {
            setIsLoading(false);
            return;
        }

        const mappings = getFacultyMappings();
        const allStudents = getAllStudents();
        const allRequests = getAllRequests();
        const allGrievances: GrievanceSubmission[] = JSON.parse(localStorage.getItem('netlink_grievance_submissions') || '[]');

        const myMenteeEmails: string[] = [];
        const myStudentGroups: string[] = [];

        Object.entries(mappings).forEach(([groupKey, mapping]) => {
            if (mapping.facultyId === facultyEmail) {
                myStudentGroups.push(groupKey);
            }
        });
        
        const myMenteesData = allStudents.filter(student => {
            const groupKey = `${student.department.toUpperCase()}-${student.section}`;
            return myStudentGroups.includes(groupKey);
        }).map(student => {
            const studentRequests = allRequests.filter(req => req.studentId === student.email);
            const studentGrievances = allGrievances.filter(g => g.userId === student.email && !g.isAnonymous);
            return { ...student, requests: studentRequests, grievances: studentGrievances };
        });

        setMentees(myMenteesData);
        setIsLoading(false);
    }, []);

    if (isLoading) {
        return <div>Loading your mentees...</div>
    }

    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-3xl font-bold font-headline">My Mentees</h1>
                <p className="text-muted-foreground">A dashboard to monitor your assigned students.</p>
            </div>
            
            {mentees.length === 0 ? (
                 <Card>
                    <CardContent className="p-12 text-center text-muted-foreground">
                        You are not currently assigned as a faculty advisor to any student group.
                    </CardContent>
                </Card>
            ) : (
                mentees.map(mentee => {
                    const avatarFallback = mentee.username.split(' ').map(n => n[0]).join('').toUpperCase() || 'S';
                    return (
                    <Card key={mentee.email}>
                        <CardHeader className="flex flex-row items-center gap-4 space-y-0">
                             <Avatar className="h-16 w-16">
                                <AvatarImage src={mentee.photoUrl || `https://placehold.co/64x64.png?text=${avatarFallback}`} data-ai-hint="person portrait" />
                                <AvatarFallback>{avatarFallback}</AvatarFallback>
                            </Avatar>
                            <div className="flex-1">
                                <CardTitle>{mentee.username}</CardTitle>
                                <CardDescription>
                                    {mentee.regNo} | {mentee.department.toUpperCase()}-{mentee.section} | Batch {mentee.batch}
                                </CardDescription>
                            </div>
                        </CardHeader>
                        <CardContent>
                            <Accordion type="single" collapsible>
                                <AccordionItem value="profile">
                                    <AccordionTrigger>Full Profile</AccordionTrigger>
                                    <AccordionContent>
                                        <div className="grid grid-cols-2 gap-4 text-sm p-2">
                                            <p><strong>Email:</strong> {mentee.email}</p>
                                            <p><strong>Phone:</strong> {mentee.phone}</p>
                                            <p><strong>D.O.B:</strong> {mentee.dob}</p>
                                            <p><strong>Gender:</strong> <span className="capitalize">{mentee.gender}</span></p>
                                            <p><strong>Residence:</strong> <span className="capitalize">{mentee.residence}</span></p>
                                            <p><strong>Address:</strong> {mentee.address}</p>
                                        </div>
                                    </AccordionContent>
                                </AccordionItem>
                                <AccordionItem value="requests">
                                    <AccordionTrigger>Service Requests ({mentee.requests.length})</AccordionTrigger>
                                    <AccordionContent>
                                        <Table>
                                            <TableHeader>
                                                <TableRow>
                                                    <TableHead>ID</TableHead>
                                                    <TableHead>Type</TableHead>
                                                    <TableHead>Status</TableHead>
                                                    <TableHead>Date</TableHead>
                                                </TableRow>
                                            </TableHeader>
                                            <TableBody>
                                                {mentee.requests.length > 0 ? mentee.requests.map(req => (
                                                    <TableRow key={req.id}>
                                                        <TableCell>{req.id}</TableCell>
                                                        <TableCell>{req.requestType}</TableCell>
                                                        <TableCell><Badge variant="outline" className={getStatusClass(req.status)}>{req.status}</Badge></TableCell>
                                                        <TableCell>{new Date(req.createdAt).toLocaleDateString()}</TableCell>
                                                    </TableRow>
                                                )) : (
                                                    <TableRow>
                                                        <TableCell colSpan={4} className="text-center">No service requests found.</TableCell>
                                                    </TableRow>
                                                )}
                                            </TableBody>
                                        </Table>
                                    </AccordionContent>
                                </AccordionItem>
                                 <AccordionItem value="grievances">
                                    <AccordionTrigger>Grievances ({mentee.grievances.length})</AccordionTrigger>
                                    <AccordionContent>
                                         <Table>
                                            <TableHeader>
                                                <TableRow>
                                                    <TableHead>ID</TableHead>
                                                    <TableHead>Type</TableHead>
                                                    <TableHead>Severity</TableHead>
                                                    <TableHead>Status</TableHead>
                                                     <TableHead>Date</TableHead>
                                                </TableRow>
                                            </TableHeader>
                                            <TableBody>
                                                {mentee.grievances.length > 0 ? mentee.grievances.map(g => (
                                                    <TableRow key={g.id}>
                                                        <TableCell>{g.id}</TableCell>
                                                        <TableCell>{g.grievanceTypeName}</TableCell>
                                                        <TableCell><Badge variant="outline">{g.severity}</Badge></TableCell>
                                                        <TableCell><Badge variant="outline" className={getStatusClass(g.status as any)}>{g.status}</Badge></TableCell>
                                                        <TableCell>{new Date(g.submittedAt).toLocaleDateString()}</TableCell>
                                                    </TableRow>
                                                )) : (
                                                    <TableRow>
                                                        <TableCell colSpan={5} className="text-center">No grievances found.</TableCell>
                                                    </TableRow>
                                                )}
                                            </TableBody>
                                        </Table>
                                    </AccordionContent>
                                </AccordionItem>
                            </Accordion>
                        </CardContent>
                    </Card>
                )})
            )}
        </div>
    );
}
