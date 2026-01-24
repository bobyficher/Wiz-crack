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
import { createCategory, updateCategory } from "@/actions/categories";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Plus, Pencil } from "lucide-react";
import { Textarea } from "@/components/ui/textarea";

interface Category {
    id: number;
    name: string;
    description: string | null;
}

import { usePermissions } from "@/lib/use-permissions";

export function CategoryDialog({ category }: { category?: Category }) {
    const [open, setOpen] = useState(false);
    const { hasPermission, loading } = usePermissions();

    const router = useRouter();

    if (loading) return null;

    const canEdit = hasPermission("categories", "edit");
    const canAdd = hasPermission("categories", "add");

    if (category && !canEdit) return null;
    if (!category && !canAdd) return null;

    async function handleSubmit(formData: FormData) {
        if (category) {
            await updateCategory(category.id, formData);
        } else {
            await createCategory(formData);
        }
        setOpen(false);
        router.refresh();
    }

    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
                {category ? (
                    <Button variant="ghost" size="icon">
                        <Pencil className="h-4 w-4" />
                    </Button>
                ) : (
                    <Button type="button">
                        <Plus className="mr-2 h-4 w-4" /> Add Category
                    </Button>
                )}
            </DialogTrigger>
            <DialogContent className="sm:max-w-[425px]">
                <DialogHeader>
                    <DialogTitle>
                        {category ? "Edit Category" : "Add Category"}
                    </DialogTitle>
                    <DialogDescription>
                        {category
                            ? "Edit the category details."
                            : "Create a new category for your products."}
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
                                defaultValue={category?.name}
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
                                defaultValue={category?.description || ""}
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
