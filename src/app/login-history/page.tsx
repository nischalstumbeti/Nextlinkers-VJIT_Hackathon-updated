import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { ShieldCheck, ShieldAlert } from "lucide-react";

const loginHistory = [
    { id: 1, ip: '192.168.1.10', location: 'New York, USA', time: '2024-07-24 10:30 AM', status: 'Success' },
    { id: 2, ip: '10.0.0.5', location: 'London, UK', time: '2024-07-23 05:45 PM', status: 'Success' },
    { id: 3, ip: '172.16.0.20', location: 'Tokyo, Japan', time: '2024-07-22 09:00 AM', status: 'Failed' },
    { id: 4, ip: '192.168.1.10', location: 'New York, USA', time: '2024-07-21 11:15 PM', status: 'Success' },
]

export default function LoginHistoryPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold font-headline">Login History</h1>
        <p className="text-muted-foreground">Review recent login activity on your account.</p>
      </div>
      <Card>
        <CardHeader>
          <CardTitle>Recent Activity</CardTitle>
          <CardDescription>A log of the last few login attempts.</CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>IP Address</TableHead>
                <TableHead>Location</TableHead>
                <TableHead>Time</TableHead>
                <TableHead>Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loginHistory.map((entry) => (
                <TableRow key={entry.id}>
                  <TableCell className="font-mono">{entry.ip}</TableCell>
                  <TableCell>{entry.location}</TableCell>
                  <TableCell>{entry.time}</TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2">
                        {entry.status === 'Success' ? <ShieldCheck className="h-4 w-4 text-green-500" /> : <ShieldAlert className="h-4 w-4 text-red-500" />}
                        <span>{entry.status}</span>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  )
}
