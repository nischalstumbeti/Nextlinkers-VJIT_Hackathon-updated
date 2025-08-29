
"use client"

import { useEffect, useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { getAllStudents, getAllStaff, getAllUsers, saveUser, deleteUser } from "@/lib/storage"
import type { Student, Staff, User, Role } from "@/lib/data"
import { Button } from "@/components/ui/button"
import { Edit, Trash2 } from "lucide-react"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
  DialogClose,
} from "@/components/ui/dialog"
import { Label } from "@/components/ui/label"
import { Input } from "@/components/ui/input"
import { useToast } from "@/hooks/use-toast"
import { Checkbox } from "@/components/ui/checkbox"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog"

const roles: Role[] = ["student", "faculty", "developer", "admin", "auditor", "hod", "dean", "certification_officer"];

function EditUserModal({ user, onUpdate }: { user: User; onUpdate: (user: User) => void }) {
    const [editedUser, setEditedUser] = useState(user);
    const { toast } = useToast();

    const handleSave = () => {
        saveUser(editedUser);
        onUpdate(editedUser);
        toast({
            title: "User Updated",
            description: `Details for ${editedUser.name} have been saved.`,
        });
    };

    return (
        <DialogContent>
            <DialogHeader>
                <DialogTitle>Edit User: {user.name}</DialogTitle>
                <DialogDescription>
                    Modify the user's details below. Changes are saved instantly.
                </DialogDescription>
            </DialogHeader>
            <div className="space-y-4 py-4">
                <div className="space-y-2">
                    <Label htmlFor="name">Full Name</Label>
                    <Input id="name" value={editedUser.name} onChange={(e) => setEditedUser({ ...editedUser, name: e.target.value })} />
                </div>
                 <div className="space-y-2">
                    <Label htmlFor="email">Email</Label>
                    <Input id="email" value={editedUser.email} disabled />
                </div>
                 <div className="space-y-2">
                    <Label>Allowed Roles</Label>
                    <div className="space-y-2">
                    {roles.map((role) => (
                        <div key={role} className="flex items-center space-x-2">
                            <Checkbox
                                id={`role-${role}`}
                                checked={editedUser.allowedRoles?.includes(role)}
                                onCheckedChange={(checked) => {
                                    const newRoles = checked
                                        ? [...(editedUser.allowedRoles || []), role]
                                        : editedUser.allowedRoles?.filter((r) => r !== role);
                                    setEditedUser({ ...editedUser, allowedRoles: newRoles });
                                }}
                            />
                            <Label htmlFor={`role-${role}`} className="font-normal capitalize">{role.replace(/_/g, ' ')}</Label>
                        </div>
                    ))}
                    </div>
                </div>
                <div className="space-y-2">
                     <Label>Default Role</Label>
                     <Select value={editedUser.defaultRole} onValueChange={(value) => setEditedUser({ ...editedUser, defaultRole: value as any })}>
                        <SelectTrigger>
                            <SelectValue placeholder="Select a default role" />
                        </SelectTrigger>
                        <SelectContent>
                             {editedUser.allowedRoles?.map(role => (
                                <SelectItem key={role} value={role} className="capitalize">{role.replace(/_/g, ' ')}</SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                </div>
            </div>
            <DialogFooter>
                <DialogClose asChild>
                    <Button type="button" onClick={handleSave}>Save Changes</Button>
                </DialogClose>
            </DialogFooter>
        </DialogContent>
    );
}

function GenericUsersTable({ users, onUserUpdate }: { users: User[], onUserUpdate: (updatedUsers: User[]) => void }) {
    const { toast } = useToast();
    
    if (users.length === 0) {
        return <p className="text-sm text-muted-foreground p-4 text-center">No generic user accounts found.</p>
    }
    
    const handleUpdate = (updatedUser: User) => {
        const newUsers = users.map(u => u.email === updatedUser.email ? updatedUser : u);
        onUserUpdate(newUsers);
    }
    
    const handleDelete = (userToDelete: User) => {
        deleteUser(userToDelete.email);
        const newUsers = users.filter(u => u.email !== userToDelete.email);
        onUserUpdate(newUsers);
        toast({
            title: "User Deleted",
            description: `The user ${userToDelete.name} has been removed.`,
            variant: "destructive"
        });
    }

    return (
        <Table>
            <TableHeader>
                <TableRow>
                    <TableHead>User</TableHead>
                    <TableHead>Default Role</TableHead>
                    <TableHead>Allowed Roles</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                </TableRow>
            </TableHeader>
            <TableBody>
                {users.map(user => {
                    const avatarFallback = user.name.split(' ').map(n => n[0]).join('').toUpperCase() || 'U';
                    const isDeletable = user.role !== 'developer'; // Prevent developer from being deleted
                    return (
                        <TableRow key={user.email}>
                            <TableCell>
                                <div className="flex items-center gap-3">
                                    <Avatar>
                                        <AvatarImage src={`https://placehold.co/40x40.png?text=${avatarFallback}`} data-ai-hint="person portrait" />
                                        <AvatarFallback>{avatarFallback}</AvatarFallback>
                                    </Avatar>
                                    <div>
                                        <p className="font-medium">{user.name}</p>
                                        <p className="text-xs text-muted-foreground">{user.email}</p>
                                    </div>
                                </div>
                            </TableCell>
                            <TableCell className="capitalize">{user.defaultRole?.replace(/_/g, ' ')}</TableCell>
                            <TableCell>
                                <div className="flex flex-wrap gap-1">
                                    {user.allowedRoles?.map(role => <Badge key={role} variant="outline" className="capitalize">{role.replace(/_/g, ' ')}</Badge>)}
                                </div>
                            </TableCell>
                            <TableCell className="text-right space-x-1">
                                <Dialog>
                                    <DialogTrigger asChild>
                                        <Button variant="ghost" size="icon">
                                            <Edit className="h-4 w-4" />
                                        </Button>
                                    </DialogTrigger>
                                    <EditUserModal user={user} onUpdate={handleUpdate} />
                                </Dialog>

                                <AlertDialog>
                                    <AlertDialogTrigger asChild>
                                        <Button variant="ghost" size="icon" disabled={!isDeletable}>
                                            <Trash2 className="h-4 w-4 text-destructive" />
                                        </Button>
                                    </AlertDialogTrigger>
                                    <AlertDialogContent>
                                        <AlertDialogHeader>
                                            <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
                                            <AlertDialogDescription>
                                                This action cannot be undone. This will permanently delete the account for <span className="font-bold">{user.name}</span>.
                                            </AlertDialogDescription>
                                        </AlertDialogHeader>
                                        <AlertDialogFooter>
                                            <AlertDialogCancel>Cancel</AlertDialogCancel>
                                            <AlertDialogAction onClick={() => handleDelete(user)} className="bg-destructive hover:bg-destructive/90">Delete User</AlertDialogAction>
                                        </AlertDialogFooter>
                                    </AlertDialogContent>
                                </AlertDialog>
                            </TableCell>
                        </TableRow>
                    )
                })}
            </TableBody>
        </Table>
    )
}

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
    const [users, setUsers] = useState<User[]>([]);
    const [students, setStudents] = useState<Student[]>([]);
    const [staff, setStaff] = useState<Staff[]>([]);

    useEffect(() => {
        setUsers(getAllUsers());
        setStudents(getAllStudents());
        setStaff(getAllStaff());
    }, []);

  return (
    <Card>
      <CardHeader>
        <CardTitle>Registered Users</CardTitle>
        <CardDescription>
          A list of all users, onboarded students, and staff members in the system.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-2">
         <Tabs defaultValue="allUsers">
            <TabsList className="grid w-full grid-cols-3">
                <TabsTrigger value="allUsers">All Users</TabsTrigger>
                <TabsTrigger value="students">Students</TabsTrigger>
                <TabsTrigger value="staff">Staff</TabsTrigger>
            </TabsList>
             <TabsContent value="allUsers">
                <Card className="mt-2">
                    <CardContent className="p-0">
                       <GenericUsersTable users={users} onUserUpdate={setUsers} />
                    </CardContent>
                </Card>
            </TabsContent>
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

    