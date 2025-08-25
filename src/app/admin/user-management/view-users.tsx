
"use client"

import { useEffect, useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { getAllStudents, getAllStaff } from "@/lib/storage"
import type { Student, Staff } from "@/lib/data"

function StudentsTable({ students }: { students: Student[] }) {
    if (students.length === 0) {
        return <p className="text-sm text-muted-foreground p-4 text-center">No student data found.</p>
    }
    return (
        <Table>
            <TableHeader>
                <TableRow>
                    <TableHead>Student</TableHead>
                    <TableHead>Reg. No</TableHead>
                    <TableHead>Department</TableHead>
                    <TableHead>Batch</TableHead>
                    <TableHead>Section</TableHead>
                    <TableHead>Residence</TableHead>
                </TableRow>
            </TableHeader>
            <TableBody>
                {students.map(student => {
                    const avatarFallback = student.username.split(' ').map(n => n[0]).join('').toUpperCase() || 'S';
                    return (
                        <TableRow key={student.regNo}>
                            <TableCell>
                                <div className="flex items-center gap-3">
                                    <Avatar>
                                        <AvatarImage src={student.photoUrl || `https://placehold.co/40x40.png?text=${avatarFallback}`} data-ai-hint="person portrait" />
                                        <AvatarFallback>{avatarFallback}</AvatarFallback>
                                    </Avatar>
                                    <div>
                                        <p className="font-medium">{student.username}</p>
                                        <p className="text-xs text-muted-foreground">{student.email}</p>
                                    </div>
                                </div>
                            </TableCell>
                            <TableCell>{student.regNo}</TableCell>
                            <TableCell>{student.department.toUpperCase()}</TableCell>
                            <TableCell>{student.batch}</TableCell>
                            <TableCell>{student.section}</TableCell>
                            <TableCell className="capitalize">{student.residence}</TableCell>
                        </TableRow>
                    )
                })}
            </TableBody>
        </Table>
    )
}

function StaffTable({ staff }: { staff: Staff[] }) {
    if (staff.length === 0) {
        return <p className="text-sm text-muted-foreground p-4 text-center">No staff data found.</p>
    }
    return (
        <Table>
            <TableHeader>
                <TableRow>
                    <TableHead>Staff Member</TableHead>
                    <TableHead>Emp. Code</TableHead>
                    <TableHead>Designation</TableHead>
                    <TableHead>Department</TableHead>
                    <TableHead>School</TableHead>
                </TableRow>
            </TableHeader>
            <TableBody>
                {staff.map(member => {
                     const avatarFallback = member.name.split(' ').map(n => n[0]).join('').toUpperCase() || 'S';
                    return (
                        <TableRow key={member.empCode}>
                           <TableCell>
                                <div className="flex items-center gap-3">
                                    <Avatar>
                                        <AvatarImage src={member.photoUrl || `https://placehold.co/40x40.png?text=${avatarFallback}`} data-ai-hint="person portrait" />
                                        <AvatarFallback>{avatarFallback}</AvatarFallback>
                                    </Avatar>
                                    <div>
                                        <p className="font-medium">{member.name}</p>
                                        <p className="text-xs text-muted-foreground">{member.email}</p>
                                    </div>
                                </div>
                            </TableCell>
                            <TableCell>{member.empCode}</TableCell>
                            <TableCell>{member.designation}</TableCell>
                            <TableCell>{member.department.toUpperCase()}</TableCell>
                            <TableCell>{member.school}</TableCell>
                        </TableRow>
                    )
                })}
            </TableBody>
        </Table>
    )
}


export function ViewUsers() {
    const [students, setStudents] = useState<Student[]>([]);
    const [staff, setStaff] = useState<Staff[]>([]);

    useEffect(() => {
        setStudents(getAllStudents());
        setStaff(getAllStaff());
    }, []);

  return (
    <Card>
      <CardHeader>
        <CardTitle>Registered Users</CardTitle>
        <CardDescription>
          A list of all onboarded students and staff members in the system.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-2">
         <Tabs defaultValue="students">
            <TabsList>
                <TabsTrigger value="students">Students</TabsTrigger>
                <TabsTrigger value="staff">Staff</TabsTrigger>
            </TabsList>
            <TabsContent value="students">
                <Card className="mt-2">
                    <CardContent className="p-0">
                       <StudentsTable students={students} />
                    </CardContent>
                </Card>
            </TabsContent>
             <TabsContent value="staff">
                <Card className="mt-2">
                    <CardContent className="p-0">
                       <StaffTable staff={staff} />
                    </CardContent>
                </Card>
            </TabsContent>
         </Tabs>
      </CardContent>
    </Card>
  )
}
