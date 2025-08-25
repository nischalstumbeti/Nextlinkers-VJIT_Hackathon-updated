
"use client"

import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { z } from "zod"
import { Button } from "@/components/ui/button"
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form"
import { Input } from "@/components/ui/input"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { useToast } from "@/hooks/use-toast"
import { UserPlus } from "lucide-react"
import { saveUser } from "@/lib/storage"
import { Checkbox } from "@/components/ui/checkbox"

const roles = ["student", "faculty", "developer", "admin", "auditor"] as const;

const userFormSchema = z.object({
  name: z.string().min(3, "Name must be at least 3 characters."),
  email: z.string().email("Please enter a valid email address."),
  password: z.string().min(8, "Password must be at least 8 characters."),
  defaultRole: z.enum(roles, {
    required_error: "You need to select a default role for the user.",
  }),
  allowedRoles: z.array(z.string()).refine(value => value.some(item => item), {
    message: "You have to select at least one role.",
  }),
})

export function CreateUserForm() {
  const { toast } = useToast()

  const form = useForm<z.infer<typeof userFormSchema>>({
    resolver: zodResolver(userFormSchema),
    defaultValues: {
      name: "",
      email: "",
      password: "",
      allowedRoles: [],
    },
  })

  function onSubmit(values: z.infer<typeof userFormSchema>) {
    saveUser({
      ...values,
      role: values.defaultRole as any,
    });

    toast({
      title: "User Created Successfully",
      description: (
        <div className="text-sm">
          <p>An account for <strong>{values.name}</strong> has been created.</p>
          <p className="mt-2"><strong>Username:</strong> {values.email}</p>
          <p><strong>Password:</strong> {values.password}</p>
          <p className="mt-2 text-xs text-muted-foreground">The user will be required to change this password upon first login.</p>
        </div>
      )
    })
    form.reset()
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6 max-w-lg mx-auto">
        <FormField
          control={form.control}
          name="name"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Full Name</FormLabel>
              <FormControl>
                <Input placeholder="e.g., Jane Doe" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="email"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Email (Username)</FormLabel>
              <FormControl>
                <Input placeholder="user@netlink.edu" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="password"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Temporary Password</FormLabel>
              <FormControl>
                <Input type="password" placeholder="********" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
            control={form.control}
            name="defaultRole"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Default Role</FormLabel>
                 <Select onValueChange={field.onChange} defaultValue={field.value}>
                    <FormControl>
                    <SelectTrigger>
                        <SelectValue placeholder="Select a default role" />
                    </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                        {roles.map(role => (
                            <SelectItem key={role} value={role} className="capitalize">{role}</SelectItem>
                        ))}
                    </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />
        <FormField
            control={form.control}
            name="allowedRoles"
            render={() => (
                <FormItem>
                <div className="mb-4">
                    <FormLabel className="text-base">Allowed Roles</FormLabel>
                </div>
                {roles.map((item) => (
                    <FormField
                    key={item}
                    control={form.control}
                    name="allowedRoles"
                    render={({ field }) => {
                        return (
                        <FormItem
                            key={item}
                            className="flex flex-row items-start space-x-3 space-y-0"
                        >
                            <FormControl>
                            <Checkbox
                                checked={field.value?.includes(item)}
                                onCheckedChange={(checked) => {
                                return checked
                                    ? field.onChange([...(field.value || []), item])
                                    : field.onChange(
                                        field.value?.filter(
                                        (value) => value !== item
                                        )
                                    )
                                }}
                            />
                            </FormControl>
                            <FormLabel className="font-normal capitalize">
                                {item}
                            </FormLabel>
                        </FormItem>
                        )
                    }}
                    />
                ))}
                <FormMessage />
                </FormItem>
            )}
        />
        
        <Button type="submit">
            <UserPlus className="mr-2 h-4 w-4" />
            Create User Account
        </Button>
      </form>
    </Form>
  )
}
