
"use client";

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/components/ui/tabs"
import { CreateStudentForm } from "./create-student-form"
import { CreateStaffForm } from "./create-staff-form"
import { CreateUserForm } from "./create-user-form"
import { ViewUsers } from "./view-users";

export default function UserManagementPage() {
  return (
    <div className="space-y-6">
       <div>
        <h1 className="text-3xl font-bold font-headline">User Management</h1>
        <p className="text-muted-foreground">Create, view, and manage user accounts.</p>
      </div>
      <Tabs defaultValue="viewUsers" className="w-full">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="viewUsers">View Users</TabsTrigger>
          <TabsTrigger value="createUser">Create User</TabsTrigger>
          <TabsTrigger value="students">Onboard Student</TabsTrigger>
          <TabsTrigger value="staff">Onboard Staff</TabsTrigger>
        </TabsList>
        <TabsContent value="viewUsers">
            <ViewUsers />
        </TabsContent>
        <TabsContent value="createUser">
          <Card>
            <CardHeader>
              <CardTitle>Create New User</CardTitle>
              <CardDescription>
                Provide credentials and assign a role to a new user.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-2">
              <CreateUserForm />
            </CardContent>
          </Card>
        </TabsContent>
        <TabsContent value="students">
          <Card>
            <CardHeader>
              <CardTitle>Onboard New Student</CardTitle>
              <CardDescription>
                Fill in the details below to create a new student profile.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-2">
              <CreateStudentForm />
            </CardContent>
          </Card>
        </TabsContent>
        <TabsContent value="staff">
          <Card>
            <CardHeader>
              <CardTitle>Onboard New Staff Member</CardTitle>
              <CardDescription>
                 Fill in the details below to create a new staff profile.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-2">
              <CreateStaffForm />
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}
