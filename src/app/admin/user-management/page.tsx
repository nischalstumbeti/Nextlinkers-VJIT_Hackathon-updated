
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
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="viewUsers">View Users</TabsTrigger>
          <TabsTrigger value="createUser">Create User</TabsTrigger>
        </TabsList>
        <TabsContent value="viewUsers">
            <ViewUsers />
        </TabsContent>
        <TabsContent value="createUser">
          <Card>
            <CardHeader>
              <CardTitle>Create New User Account</CardTitle>
              <CardDescription>
                Select a role to display the required fields for onboarding.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-2">
              <CreateUserForm />
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}
