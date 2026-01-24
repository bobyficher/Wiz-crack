"use client";

import { useState, useEffect } from "react";
import { createUser, updateUserPermissions, getUserPermissions } from "@/actions/users";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { PlusCircle, Eye, EyeOff } from "lucide-react";

const RESOURCES = [
    { name: "products", label: "Products" },
    { name: "categories", label: "Categories" },
    { name: "customers", label: "Customers" },
    { name: "invoices", label: "Invoices" },
    { name: "billing", label: "Billing" },
    { name: "dashboard", label: "Dashboard" },
];

interface UserDialogProps {
    user?: {
        id: number;
        name: string;
        email: string;
    };
}

export function UserDialog({ user }: UserDialogProps) {
    const [open, setOpen] = useState(false);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [permissions, setPermissions] = useState<Record<string, any>>({});
    const [showPassword, setShowPassword] = useState(false);

    useEffect(() => {
        if (open) {
            if (user) {
                setPermissions({}); // Clear previous permissions
                getUserPermissions(user.id).then((perms) => {
                    const permMap: Record<string, any> = {};
                    perms.forEach((p) => {
                        permMap[p.resource] = p;
                    });
                    setPermissions(permMap);
                });
            } else {
                // Initialize defaults for new user
                const defaultPerms: Record<string, any> = {};
                RESOURCES.forEach(r => {
                    defaultPerms[r.name] = {
                        canView: true,
                        canAdd: false,
                        canEdit: false,
                        canDelete: false
                    };
                });
                setPermissions(defaultPerms);
            }
        }
    }, [user, open]);

    const handlePermissionChange = (resource: string, action: string, checked: boolean) => {
        setPermissions(prev => ({
            ...prev,
            [resource]: {
                ...prev[resource],
                [`can${action}`]: checked
            }
        }));
    };

    async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
        e.preventDefault();
        setError(null);
        setLoading(true);

        const formData = new FormData(e.currentTarget);

        // Manually append permission data because controlled checkboxes might not submit correctly if not interacted with? 
        // Actually, Radix Checkbox hidden input should work if `checked` is true.
        // But to be absolutely safe, let's rely on the state we have.
        // Wait, formData is easier if the inputs work. Let's trust the inputs first but ensure they are controlled.

        // If we use controlled state, we need to ensure the hidden input reflects it.
        // Radix Checkbox does this automatically based on `checked` prop.

        const result = user
            ? await updateUserPermissions(user.id, formData)
            : await createUser(formData);

        if (result && "error" in result && result.error) {
            setError(result.error);
            setLoading(false);
        } else {
            setOpen(false);
            setLoading(false);
            window.location.reload();
        }
    }

    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
                {user ? (
                    <Button variant="ghost" size="sm">Edit</Button>
                ) : (
                    <Button>
                        <PlusCircle className="h-4 w-4 mr-2" />
                        Add User
                    </Button>
                )}
            </DialogTrigger>
            <DialogContent className="sm:max-w-[600px] max-h-[90vh] overflow-y-auto">
                <DialogHeader>
                    <DialogTitle>{user ? "Edit User Permissions" : "Add New User"}</DialogTitle>
                    <DialogDescription>
                        {user
                            ? "Update permissions for this user."
                            : "Create a new user with specific permissions."}
                    </DialogDescription>
                </DialogHeader>
                <form onSubmit={handleSubmit}>
                    {error && (
                        <div className="bg-red-50 border border-red-200 text-red-600 px-4 py-3 rounded mb-4">
                            {error}
                        </div>
                    )}

                    {!user && (
                        <>
                            <div className="grid gap-4 py-4">
                                <div className="grid grid-cols-4 items-center gap-4">
                                    <Label htmlFor="name" className="text-right">Name</Label>
                                    <Input id="name" name="name" className="col-span-3" required />
                                </div>
                                <div className="grid grid-cols-4 items-center gap-4">
                                    <Label htmlFor="email" className="text-right">Email</Label>
                                    <Input id="email" name="email" type="email" className="col-span-3" required />
                                </div>
                                <div className="grid grid-cols-4 items-center gap-4">
                                    <Label htmlFor="password" className="text-right">Password</Label>
                                    <div className="col-span-3 relative">
                                        <Input
                                            id="password"
                                            name="password"
                                            type={showPassword ? "text" : "password"}
                                            className="pr-10"
                                            required
                                            minLength={6}
                                        />
                                        <Button
                                            type="button"
                                            variant="ghost"
                                            size="sm"
                                            className="absolute right-0 top-0 h-full px-3 py-2 hover:bg-transparent"
                                            onClick={() => setShowPassword(!showPassword)}
                                        >
                                            {showPassword ? (
                                                <EyeOff className="h-4 w-4 text-gray-500" />
                                            ) : (
                                                <Eye className="h-4 w-4 text-gray-500" />
                                            )}
                                        </Button>
                                    </div>
                                </div>
                            </div>
                        </>
                    )}

                    <div className="py-4">
                        <h3 className="text-sm font-medium mb-4">Permissions</h3>
                        <div className="space-y-4">
                            {RESOURCES.map((resource) => (
                                <div key={resource.name} className="border rounded-lg p-4">
                                    <h4 className="font-medium mb-3">{resource.label}</h4>
                                    <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                                        {["View", "Add", "Edit", "Delete"].map((action) => {
                                            const fieldName = `${resource.name}_can${action}`;
                                            // Safe access with default false if resource/action undefined
                                            const isChecked = permissions[resource.name]?.[`can${action}`] === true;

                                            return (
                                                <div key={action} className="flex items-center space-x-2">
                                                    <Checkbox
                                                        id={fieldName}
                                                        name={fieldName}
                                                        checked={isChecked}
                                                        onCheckedChange={(checked) =>
                                                            handlePermissionChange(resource.name, action, checked as boolean)
                                                        }
                                                    />
                                                    <Label htmlFor={fieldName} className="text-sm font-normal cursor-pointer">
                                                        {action}
                                                    </Label>
                                                </div>
                                            );
                                        })}
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>

                    <DialogFooter>
                        <Button type="submit" disabled={loading}>
                            {loading ? "Saving..." : user ? "Update Permissions" : "Create User"}
                        </Button>
                    </DialogFooter>
                </form >
            </DialogContent >
        </Dialog >
    );
}
