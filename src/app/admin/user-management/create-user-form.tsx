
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
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { useToast } from "@/hooks/use-toast"
import { UserPlus } from "lucide-react"
import { saveUser, saveStudent, saveStaff } from "@/lib/storage"
import { Checkbox } from "@/components/ui/checkbox"
import { Label } from "@/components/ui/label"
import { roleDetails } from "@/components/user-nav"

const roles = Object.keys(roleDetails) as (keyof typeof roleDetails)[];

const baseSchema = z.object({
  role: z.enum(roles, { required_error: "Please select a role." }),
  name: z.string().min(3, "Name must be at least 3 characters."),
  email: z.string().email("Please enter a valid email address."),
  password: z.string().min(3, "Password must be at least 3 characters."),
  photoUrl: z.string().url("Please enter a valid URL.").optional().or(z.literal('')),
  phone: z.string().min(10, "Phone number is required."),
  dob: z.string().min(1, "Date of birth is required."),
  gender: z.enum(["male", "female", "other"], { required_error: "Please select a gender." }),
});

const studentSchema = baseSchema.extend({
  regNo: z.string().min(1, "Registration number is required."),
  section: z.string().min(1, "Section is required."),
  department: z.string().min(1, "Department is required."),
  batch: z.string().min(4, "Batch year must be 4 digits.").max(4),
  residence: z.enum(["hosteler", "dayscholar"], { required_error: "Select a residence type." }),
  address: z.string().min(10, "Address is required."),
});

const staffSchema = baseSchema.extend({
  empCode: z.string().min(1, "Employee code is required."),
  designation: z.string().min(1, "Designation is required."),
  department: z.string().min(1, "Department is required."),
  school: z.string().min(1, "School is required (or '--' if not applicable)."),
  accommodation: z.enum(["quaters", "outside"], { required_error: "Select accommodation type." }),
});

// A Zod schema that can handle all roles by making detailed fields optional
const formSchema = z.object({
  role: z.enum(roles, { required_error: "Please select a role." }),
  name: z.string().min(3, "Name must be at least 3 characters."),
  email: z.string().email("Please enter a valid email address."),
  password: z.string().min(3, "Password must be at least 3 characters."),
  photoUrl: z.string().url("Please enter a valid URL.").optional().or(z.literal('')),
  phone: z.string().optional(),
  dob: z.string().optional(),
  gender: z.enum(["male", "female", "other"]).optional(),
  // Student specific
  regNo: z.string().optional(),
  section: z.string().optional(),
  department: z.string().optional(),
  batch: z.string().optional(),
  residence: z.enum(["hosteler", "dayscholar"]).optional(),
  address: z.string().optional(),
  // Staff specific
  empCode: z.string().optional(),
  designation: z.string().optional(),
  school: z.string().optional(),
  accommodation: z.enum(["quaters", "outside"]).optional(),
})


export function CreateUserForm() {
  const { toast } = useToast()

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      role: "student",
      name: "",
      email: "",
      password: "",
      photoUrl: "",
      phone: "",
      dob: "",
      gender: "male",
    },
  })
  
  const role = form.watch("role");

  function onSubmit(values: z.infer<typeof formSchema>) {
    
    // Save the core user account first
    saveUser({
      name: values.name,
      userId: values.email, // Use email as the unique userId
      email: values.email,
      password: values.password,
      role: values.role,
      defaultRole: values.role,
      allowedRoles: [values.role]
    });
    
    // Save the detailed profile based on role
    if (values.role === 'student' && values.regNo && values.department && values.section && values.batch && values.residence && values.address && values.phone && values.dob && values.gender) {
        saveStudent({
            username: values.name,
            email: values.email,
            photoUrl: values.photoUrl,
            phone: values.phone,
            dob: values.dob,
            gender: values.gender,
            regNo: values.regNo,
            section: values.section,
            department: values.department,
            batch: values.batch,
            residence: values.residence,
            address: values.address,
        });
    } else if ((values.role === 'faculty' || values.role === 'hod' || values.role === 'dean') && values.empCode && values.designation && values.department && values.school && values.accommodation && values.phone && values.dob && values.gender) {
        saveStaff({
            name: values.name,
            email: values.email,
            photoUrl: values.photoUrl,
            phone: values.phone,
            dob: values.dob,
            gender: values.gender,
            empCode: values.empCode,
            designation: values.designation,
            department: values.department,
            school: values.school,
            accommodation: values.accommodation,
        });
    }

    toast({
      title: "User Created Successfully",
      description: `An account for ${values.name} (${values.role}) has been created.`,
    })
    form.reset();
  }

  const isDetailedRole = role === 'student' || role === 'faculty' || role === 'hod' || role === 'dean';

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
        
        <FormField
            control={form.control}
            name="role"
            render={({ field }) => (
              <FormItem>
                <FormLabel>User Role</FormLabel>
                 <Select onValueChange={(value) => {
                     field.onChange(value);
                     form.reset(); // Reset form to clear conditional fields
                     form.setValue('role', value as (typeof roles)[number]);
                 }} defaultValue={field.value}>
                    <FormControl>
                      <SelectTrigger>
                          <SelectValue placeholder="Select a role to create" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                        {roles.map(r => <SelectItem key={r} value={r} className="capitalize">{r.replace(/_/g, ' ')}</SelectItem>)}
                    </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />

        <div className="grid md:grid-cols-2 gap-6">
          <FormField control={form.control} name="name" render={({ field }) => ( <FormItem> <FormLabel>Full Name</FormLabel> <FormControl> <Input placeholder="e.g., John Doe" {...field} /> </FormControl> <FormMessage /> </FormItem> )}/>
          <FormField control={form.control} name="email" render={({ field }) => ( <FormItem> <FormLabel>Email</FormLabel> <FormControl> <Input placeholder="user@netlink.edu" {...field} /> </FormControl> <FormMessage /> </FormItem> )}/>
          <FormField control={form.control} name="password" render={({ field }) => ( <FormItem> <FormLabel>Password</FormLabel> <FormControl> <Input type="password" placeholder="********" {...field} /> </FormControl> <FormMessage /> </FormItem> )}/>
          <FormField control={form.control} name="photoUrl" render={({ field }) => ( <FormItem> <FormLabel>Photo URL</FormLabel> <FormControl> <Input placeholder="https://..." {...field} /> </FormControl> <FormMessage /> </FormItem> )}/>
        </div>

        {isDetailedRole && (
            <>
            <div className="grid md:grid-cols-2 gap-6 pt-4 border-t mt-6">
                <FormField control={form.control} name="phone" render={({ field }) => ( <FormItem> <FormLabel>Phone Number</FormLabel> <FormControl> <Input placeholder="+91 1234567890" {...field} /> </FormControl> <FormMessage /> </FormItem> )}/>
                <FormField control={form.control} name="dob" render={({ field }) => ( <FormItem className="flex flex-col"> <FormLabel>Date of Birth</FormLabel> <FormControl> <Input type="date" {...field} /> </FormControl> <FormMessage /> </FormItem> )}/>
             </div>
             <FormField
              control={form.control}
              name="gender"
              render={({ field }) => (
                <FormItem className="space-y-3">
                  <FormLabel>Gender</FormLabel>
                  <FormControl>
                    <RadioGroup
                      onValueChange={field.onChange}
                      defaultValue={field.value}
                      className="flex items-center space-x-4"
                    >
                      <div className="flex items-center space-x-2">
                        <RadioGroupItem value="male" id="gender-male"/>
                        <Label htmlFor="gender-male" className="font-normal">Male</Label>
                      </div>
                      <div className="flex items-center space-x-2">
                        <RadioGroupItem value="female" id="gender-female" />
                        <Label htmlFor="gender-female" className="font-normal">Female</Label>
                      </div>
                      <div className="flex items-center space-x-2">
                        <RadioGroupItem value="other" id="gender-other"/>
                        <Label htmlFor="gender-other" className="font-normal">Other</Label>
                      </div>
                    </RadioGroup>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            </>
        )}
        

        {/* Student Fields */}
        {role === 'student' && (
            <div className="grid md:grid-cols-2 gap-6 pt-4 border-t mt-6">
                 <FormField control={form.control} name="regNo" render={({ field }) => ( <FormItem> <FormLabel>Registration No.</FormLabel> <FormControl> <Input placeholder="e.g., 21BCE0001" {...field} /> </FormControl> <FormMessage /> </FormItem> )}/>
                 <FormField control={form.control} name="department" render={({ field }) => ( 
                    <FormItem> 
                        <FormLabel>Department</FormLabel> 
                        <Select onValueChange={field.onChange} defaultValue={field.value}> 
                            <FormControl> 
                                <SelectTrigger> 
                                    <SelectValue placeholder="Select Department" /> 
                                </SelectTrigger> 
                            </FormControl> 
                            <SelectContent> 
                                <SelectItem value="cse">Computer Science</SelectItem> 
                                <SelectItem value="ece">Electronics</SelectItem> 
                                <SelectItem value="mech">Mechanical</SelectItem> 
                            </SelectContent> 
                        </Select> 
                        <FormMessage /> 
                    </FormItem> 
                 )}/>
                 <FormField control={form.control} name="section" render={({ field }) => ( <FormItem> <FormLabel>Section</FormLabel> <FormControl> <Input placeholder="e.g., A1" {...field} /> </FormControl> <FormMessage /> </FormItem> )}/>
                 <FormField control={form.control} name="batch" render={({ field }) => ( <FormItem> <FormLabel>Batch (Year)</FormLabel> <FormControl> <Input placeholder="e.g., 2021" {...field} /> </FormControl> <FormMessage /> </FormItem> )}/>
                 <FormField control={form.control} name="address" render={({ field }) => ( <FormItem> <FormLabel>Address</FormLabel> <FormControl> <Input placeholder="123, Main St, City" {...field} /> </FormControl> <FormMessage /> </FormItem> )}/>
                 <FormField
                    control={form.control}
                    name="residence"
                    render={({ field }) => (
                    <FormItem className="space-y-3">
                        <FormLabel>Residence</FormLabel>
                        <FormControl>
                        <RadioGroup
                            onValueChange={field.onChange}
                            defaultValue={field.value}
                            className="flex items-center space-x-4"
                        >
                            <div className="flex items-center space-x-2">
                                <RadioGroupItem value="hosteler" id="res-hosteler" />
                                <Label htmlFor="res-hosteler" className="font-normal">Hosteler</Label>
                            </div>
                            <div className="flex items-center space-x-2">
                                <RadioGroupItem value="dayscholar" id="res-dayscholar" />
                                <Label htmlFor="res-dayscholar" className="font-normal">Day Scholar</Label>
                            </div>
                        </RadioGroup>
                        </FormControl>
                        <FormMessage />
                    </FormItem>
                    )}
                />
            </div>
        )}
        
        {/* Faculty/Staff/HOD/Dean Fields */}
        {(role === 'faculty' || role === 'hod' || role === 'dean') && (
            <div className="grid md:grid-cols-2 gap-6 pt-4 border-t mt-6">
                 <FormField control={form.control} name="empCode" render={({ field }) => ( <FormItem> <FormLabel>Employee Code</FormLabel> <FormControl> <Input placeholder="e.g., F0123" {...field} /> </FormControl> <FormMessage /> </FormItem> )}/>
                 <FormField control={form.control} name="designation" render={({ field }) => ( <FormItem> <FormLabel>Designation</FormLabel> <FormControl> <Input placeholder="e.g., Professor" {...field} /> </FormControl> <FormMessage /> </FormItem> )}/>
                 <FormField 
                    control={form.control} 
                    name="department" 
                    render={({ field }) => ( 
                        <FormItem> 
                            <FormLabel>Department</FormLabel> 
                            <Select onValueChange={field.onChange} defaultValue={field.value}> 
                                <FormControl> 
                                    <SelectTrigger> 
                                        <SelectValue placeholder="Select Department" /> 
                                    </SelectTrigger> 
                                </FormControl> 
                                <SelectContent> 
                                    <SelectItem value="cse">Computer Science</SelectItem> 
                                    <SelectItem value="ece">Electronics</SelectItem> 
                                    <SelectItem value="mech">Mechanical</SelectItem> 
                                </SelectContent> 
                            </Select> 
                            <FormMessage /> 
                        </FormItem> 
                    )}
                 />
                 <FormField control={form.control} name="school" render={({ field }) => ( <FormItem> <FormLabel>School</FormLabel> <FormControl> <Input placeholder="e.g., School of Engineering" {...field} /> </FormControl> <FormMessage /> </FormItem> )}/>
                 <FormField
                    control={form.control}
                    name="accommodation"
                    render={({ field }) => (
                    <FormItem className="space-y-3">
                        <FormLabel>Accommodation</FormLabel>
                        <FormControl>
                        <RadioGroup
                            onValueChange={field.onChange}
                            defaultValue={field.value}
                            className="flex items-center space-x-4"
                        >
                            <div className="flex items-center space-x-2">
                                <RadioGroupItem value="quaters" id="acc-quaters" />
                                <Label htmlFor="acc-quaters" className="font-normal">University Quaters</Label>
                            </div>
                            <div className="flex items-center space-x-2">
                                <RadioGroupItem value="outside" id="acc-outside" />
                                <Label htmlFor="acc-outside" className="font-normal">Outside</Label>
                            </div>
                        </RadioGroup>
                        </FormControl>
                        <FormMessage />
                    </FormItem>
                    )}
                />
            </div>
        )}


        <Button type="submit">
            <UserPlus className="mr-2 h-4 w-4" />
            Create User Account
        </Button>
      </form>
    </Form>
  )
}

    