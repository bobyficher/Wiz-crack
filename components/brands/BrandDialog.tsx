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
import { createBrand, updateBrand } from "@/actions/brands";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Plus, Pencil } from "lucide-react";
import { Textarea } from "@/components/ui/textarea";

interface Brand {
    id: number;
    name: string;
    description: string | null;
}

import { usePermissions } from "@/lib/use-permissions";

export function BrandDialog({ brand }: { brand?: Brand }) {
    const [open, setOpen] = useState(false);
    const { hasPermission, loading } = usePermissions();

    const router = useRouter();

    if (loading) return null;

    const canEdit = hasPermission("categories", "edit");
    const canAdd = hasPermission("categories", "add");

    if (brand && !canEdit) return null;
    if (!brand && !canAdd) return null;

    async function handleSubmit(formData: FormData) {
        if (brand) {
            await updateBrand(brand.id, formData);
        } else {
            await createBrand(formData);
        }
        setOpen(false);
        router.refresh();
    }

    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
                {brand ? (
                    <Button variant="ghost" size="icon">
                        <Pencil className="h-4 w-4" />
                    </Button>
                ) : (
                    <Button type="button">
                        <Plus className="mr-2 h-4 w-4" /> Add Brand
                    </Button>
                )}
            </DialogTrigger>
            <DialogContent className="sm:max-w-[425px]">
                <DialogHeader>
                    <DialogTitle>{brand ? "Edit Brand" : "Add Brand"}</DialogTitle>
                    <DialogDescription>
                        {brand
                            ? "Edit the brand details."
                            : "Add a new brand to your inventory."}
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
                                defaultValue={brand?.name}
                                required
                            />
                        </div>
                        <div className="grid grid-cols-4 items-center gap-4">
                            <Label htmlFor="description" className="text-right">
                                Description
                            </Label>
                            <Textarea
                                id="description"
                                name="description"
                                className="col-span-3"
                                defaultValue={brand?.description || ""}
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
