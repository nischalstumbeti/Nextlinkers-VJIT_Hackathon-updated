
"use client";

import { useEffect, useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { getAllStaff, getAllStudents, getFacultyMappings, saveFacultyMappings, getAllUsers } from "@/lib/storage";
import type { Staff, Student, FacultyMapping, User, StaffProfile } from "@/lib/data";
import { Save, UserPlus, Trash2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

export default function FacultyMappingPage() {
    const [staff, setStaff] = useState<StaffProfile[]>([]);
    const [students, setStudents] = useState<Student[]>([]);
    const [mappings, setMappings] = useState<FacultyMapping>({});
    const { toast } = useToast();

    useEffect(() => {
        const allStaff = getAllStaff();
        const allUsers = getAllUsers();

        // Create a set of emails from users who have faculty permissions
        const facultyEmails = new Set(
            allUsers
                .filter(u => u.role === 'faculty' || u.allowedRoles?.includes('faculty'))
                .map(u => u.email)
        );

        // Filter the detailed staff profiles to only include those whose email is in the faculty set
        const facultyStaffProfiles = allStaff
            .filter(s => s.current && facultyEmails.has(s.email))
            .map(s => s.current);
        
        setStaff(facultyStaffProfiles);
        setStudents(getAllStudents());
        setMappings(getFacultyMappings());
    }, []);

    const handleMappingChange = (groupKey: string, facultyId: string) => {
        setMappings(prev => ({
            ...prev,
            [groupKey]: { facultyId }
        }));
    };
    
    const handleRemoveMapping = (groupKey: string) => {
        const newMappings = { ...mappings };
        delete newMappings[groupKey];
        setMappings(newMappings);
    }

    const handleSaveChanges = () => {
        saveFacultyMappings(mappings);
        toast({
            title: "Mappings Saved",
            description: "Faculty advisor mappings have been updated successfully.",
        });
    };

    const studentGroups = students.reduce((acc, student) => {
        if (!student.current) return acc;
        const key = `${student.current.department.toUpperCase()}-${student.current.section}`;
        if (!acc[key]) {
            acc[key] = [];
        }
        acc[key].push(student);
        return acc;
    }, {} as Record<string, Student[]>);

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <div>
                    <h1 className="text-3xl font-bold font-headline">Faculty Advisor Mapping</h1>
                    <p className="text-muted-foreground">Assign a faculty advisor to each student group.</p>
                </div>
                <Button onClick={handleSaveChanges}>
                    <Save className="mr-2 h-4 w-4" />
                    Save Changes
                </Button>
            </div>
            
            <Card>
                <CardHeader>
                    <CardTitle>Student Groups</CardTitle>
                    <CardDescription>Assign an advisor from the dropdown for each department and section group.</CardDescription>
                </CardHeader>
                <CardContent>
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Group (Dept-Section)</TableHead>
                                <TableHead>Number of Students</TableHead>
                                <TableHead>Assigned Faculty Advisor</TableHead>
                                <TableHead className="text-right">Action</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {Object.entries(studentGroups).map(([groupKey, groupStudents]) => (
                                <TableRow key={groupKey}>
                                    <TableCell className="font-medium">{groupKey}</TableCell>
                                    <TableCell>{groupStudents.length}</TableCell>
                                    <TableCell>
                                        <Select 
                                            value={mappings[groupKey]?.facultyId || ""}
                                            onValueChange={(facultyId) => handleMappingChange(groupKey, facultyId)}
                                        >
                                            <SelectTrigger className="w-[300px]">
                                                <SelectValue placeholder="Select an advisor" />
                                            </SelectTrigger>
                                            <SelectContent>
                                                {staff.map(s => (
                                                    <SelectItem key={s.empCode} value={s.email}>
                                                        {s.name} ({s.designation})
                                                    </SelectItem>
                                                ))}
                                            </SelectContent>
                                        </Select>
                                    </TableCell>
                                    <TableCell className="text-right">
                                        <Button variant="ghost" size="icon" onClick={() => handleRemoveMapping(groupKey)}>
                                            <Trash2 className="h-4 w-4 text-destructive" />
                                        </Button>
                                    </TableCell>
                                </TableRow>
                            ))}
                             {Object.keys(studentGroups).length === 0 && (
                                <TableRow>
                                    <TableCell colSpan={4} className="h-24 text-center">
                                        No students have been onboarded yet. Please add students in User Management.
                                    </TableCell>
                                </TableRow>
                            )}
                        </TableBody>
                    </Table>
                </CardContent>
            </Card>
        </div>
    );
}
