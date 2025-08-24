
import { Button } from "@/components/ui/button"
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

export default function UserManagementPage() {
  return (
    <div className="space-y-6">
       <div>
        <h1 className="text-3xl font-bold font-headline">User Management</h1>
        <p className="text-muted-foreground">Create, view, and manage user accounts.</p>
      </div>
      <Tabs defaultValue="students" className="w-full">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="students">Students</TabsTrigger>
          <TabsTrigger value="staff">Staff</TabsTrigger>
        </TabsList>
        <TabsContent value="students">
          <Card>
            <CardHeader>
              <CardTitle>Create New Student</CardTitle>
              <CardDescription>
                Fill in the details below to create a new student account.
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
              <CardTitle>Create New Staff Member</CardTitle>
              <CardDescription>
                 Fill in the details below to create a new staff account.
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
