import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";

export default function ProfilePage() {
  return (
    <div className="space-y-6">
       <div>
        <h1 className="text-3xl font-bold font-headline">My Profile</h1>
        <p className="text-muted-foreground">View and manage your personal information.</p>
      </div>
      <Card>
        <CardHeader>
          <CardTitle>User Profile</CardTitle>
          <CardDescription>This is your public profile information.</CardDescription>
        </CardHeader>
        <CardContent className="flex items-center gap-6">
            <Avatar className="h-24 w-24">
                <AvatarImage src="https://placehold.co/100x100.png" alt="User Avatar" data-ai-hint="person portrait" />
                <AvatarFallback>U</AvatarFallback>
            </Avatar>
            <div className="space-y-2">
                <h2 className="text-2xl font-bold font-headline">Student User</h2>
                <p className="text-muted-foreground">student.user@netlink.edu</p>
                <p className="text-sm">Role: Student</p>
                 <Button variant="outline">Edit Profile</Button>
            </div>
        </CardContent>
      </Card>
    </div>
  );
}
