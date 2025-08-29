
"use client";

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { CreateUserForm } from "../create-user-form"
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { ArrowLeft } from "lucide-react";

export default function CreateUserPage() {
  return (
    <div className="space-y-6">
        <Button asChild variant="outline">
            <Link href="/admin/user-management">
                <ArrowLeft className="mr-2 h-4 w-4" />
                Back to User Management
            </Link>
        </Button>

        <Card>
            <CardHeader>
                <CardTitle>Create New User Account</CardTitle>
                <CardDescription>
                Select a role to display the required fields for onboarding a new user.
                </CardDescription>
            </CardHeader>
            <CardContent className="space-y-2">
                <CreateUserForm />
            </CardContent>
        </Card>
    </div>
  )
}
