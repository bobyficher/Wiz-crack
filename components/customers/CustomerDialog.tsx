"use client";

import { Button } from "@/components/ui/button";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { createCustomer, updateCustomer } from "@/actions/customers";
import { useState } from "react";
import { Plus, Pencil } from "lucide-react";
import { Textarea } from "@/components/ui/textarea";

interface Customer {
    id: number;
    name: string;
    email: string | null;
    phone: string | null;
    address: string | null;
}

import { usePermissions } from "@/lib/use-permissions";

export function CustomerDialog({
    customer,
    initialData,
}: {
    customer?: Customer;
    initialData?: Partial<Customer>;
}) {
    const [open, setOpen] = useState(false);
    const { hasPermission, loading } = usePermissions();

    if (loading) return null;

    const canEdit = hasPermission("customers", "edit");
    const canAdd = hasPermission("customers", "add");

    if (customer && !canEdit) return null;
    if (!customer && !canAdd) return null;

    async function handleSubmit(formData: FormData) {
        if (customer) {
            await updateCustomer(customer.id, formData);
        } else {
            await createCustomer(formData);
        }
        setOpen(false);
    }

    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
                {customer ? (
                    <Button variant="ghost" size="icon">
                        <Pencil className="h-4 w-4" />
                    </Button>
                ) : (
                    <Button>
                        <Plus className="mr-2 h-4 w-4" /> Add Customer
                    </Button>
                )}
            </DialogTrigger>
            <DialogContent className="sm:max-w-[425px]">
                <DialogHeader>
                    <DialogTitle>
                        {customer ? "Edit Customer" : "Add Customer"}
                    </DialogTitle>
                    <DialogDescription>
                        {customer
                            ? "Edit the customer details."
                            : "Add a new customer to your records."}
                    </DialogDescription>
                </DialogHeader>
                <form action={handleSubmit}>
                    <div className="grid gap-4 py-4">
                        <div className="grid grid-cols-4 items-center gap-4">
                            <Label htmlFor="name" className="text-right">
                                Name
                            </Label>
                            <Input
                                id="name"
                                name="name"
                                className="col-span-3"
                                defaultValue={customer?.name}
                                required
                            />
                        </div>
                        <div className="grid grid-cols-4 items-center gap-4">
                            <Label htmlFor="email" className="text-right">
                                Email
                            </Label>
                            <Input
                                id="email"
                                name="email"
                                type="email"
                                className="col-span-3"
                                defaultValue={customer?.email || ""}
                            />
                        </div>
                        <div className="grid grid-cols-4 items-center gap-4">
                            <Label htmlFor="phone" className="text-right">
                                Phone
                            </Label>
                            <Input
                                id="phone"
                                name="phone"
                                type="tel"
                                className="col-span-3"
                                defaultValue={customer?.phone || initialData?.phone || ""}
                            />
                        </div>
                        <div className="grid grid-cols-4 items-center gap-4">
                            <Label htmlFor="address" className="text-right">
                                Address
                            </Label>
                            <Textarea
                                id="address"
                                name="address"
                                className="col-span-3"
                                defaultValue={customer?.address || ""}
                            />
                        </div>
                    </div>
                    <DialogFooter>
                        <Button type="submit">Save changes</Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
}
