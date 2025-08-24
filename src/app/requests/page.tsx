
"use client";

import { useEffect, useState } from "react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { getStatusClass } from "@/lib/data"
import type { UserRequest } from "@/lib/data";
import { getAllRequests } from "@/lib/storage";
import { Eye } from "lucide-react"
import Link from "next/link"

export default function MyRequestsPage() {
  const [myRequests, setMyRequests] = useState<UserRequest[]>([]);

  useEffect(() => {
    // In a real app, we'd get the current user's ID
    const currentUserId = localStorage.getItem("userEmail");
    const allRequests = getAllRequests();
    setMyRequests(allRequests.filter(req => req.studentId === currentUserId));
  }, []);


  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold font-headline">My Requests</h1>
        <p className="text-muted-foreground">Track the status of all your submitted requests.</p>
      </div>
      <Card>
        <CardHeader>
          <CardTitle>Request History</CardTitle>
          <CardDescription>A log of all your service requests and grievances.</CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Request ID</TableHead>
                <TableHead>Type</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Last Updated</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {myRequests.length > 0 ? myRequests.map((request) => (
                <TableRow key={request.id}>
                  <TableCell className="font-medium">{request.id}</TableCell>
                  <TableCell>{request.requestType}</TableCell>
                  <TableCell>
                    <Badge variant="outline" className={getStatusClass(request.status)}>{request.status}</Badge>
                  </TableCell>
                  <TableCell>{new Date(request.updatedAt).toLocaleString()}</TableCell>
                  <TableCell className="text-right">
                    <Button variant="ghost" size="icon" asChild>
                      <Link href={`/documents/${request.id}`}>
                        <Eye className="h-4 w-4" />
                        <span className="sr-only">View Details</span>
                      </Link>
                    </Button>
                  </TableCell>
                </TableRow>
              )) : (
                <TableRow>
                    <TableCell colSpan={5} className="text-center h-24">You have not submitted any requests yet.</TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  )
}

    