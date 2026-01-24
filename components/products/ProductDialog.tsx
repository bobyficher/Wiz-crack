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
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { createProduct, updateProduct } from "@/actions/products";
import { useState } from "react";
import { Plus, Pencil } from "lucide-react";
import { BrandCombobox } from "@/components/brands/BrandCombobox";
import { CategoryCombobox } from "@/components/categories/CategoryCombobox";

interface Category {
    id: number;
    name: string;
}

interface Brand {
    id: number;
    name: string;
}

interface Product {
    id: number;
    name: string;
    brandId: number | null;
    productCode: string | null;
    price: string;
    stock: number;
    categoryId: number | null;
}

import { usePermissions } from "@/lib/use-permissions";

export function ProductDialog({
    categories,
    brands,
    product,
}: {
    categories: Category[];
    brands: Brand[];
    product?: Product;
}) {
    const [open, setOpen] = useState(false);
    const [selectedBrand, setSelectedBrand] = useState<string | undefined>(
        product?.brandId?.toString()
    );
    const [selectedCategory, setSelectedCategory] = useState<string | undefined>(
        product?.categoryId?.toString()
    );
    const { hasPermission, loading } = usePermissions();

    if (loading) return null;

    const canEdit = hasPermission("products", "edit");
    const canAdd = hasPermission("products", "add");

    if (product && !canEdit) return null;
    if (!product && !canAdd) return null;

    async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
        e.preventDefault();
        const formData = new FormData(e.currentTarget);

        if (selectedBrand) {
            formData.set("brandId", selectedBrand);
        }
        if (selectedCategory) {
            formData.set("categoryId", selectedCategory);
        }

        if (product) {
            await updateProduct(product.id, formData);
        } else {
            await createProduct(formData);
        }
        setOpen(false);
    }

    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
                {product ? (
                    <Button variant="ghost" size="icon">
                        <Pencil className="h-4 w-4" />
                    </Button>
                ) : (
                    <Button>
                        <Plus className="mr-2 h-4 w-4" /> Add Product
                    </Button>
                )}
            </DialogTrigger>
            <DialogContent className="sm:max-w-[425px]">
                <DialogHeader>
                    <DialogTitle>
                        {product ? "Edit Product" : "Add Product"}
                    </DialogTitle>
                    <DialogDescription>
                        {product
                            ? "Edit the product details."
                            : "Add a new product to your inventory."}
                    </DialogDescription>
                </DialogHeader>
                <form onSubmit={handleSubmit}>
                    <div className="grid gap-4 py-4">
                        <div className="grid grid-cols-4 items-center gap-4">
                            <Label htmlFor="name" className="text-right">
                                Name
                            </Label>
                            <Input
                                id="name"
                                name="name"
                                className="col-span-3"
                                defaultValue={product?.name}
                                required
                            />
                        </div>
                        <div className="grid grid-cols-4 items-center gap-4">
                            <Label className="text-right">
                                Brand
                            </Label>
                            <div className="col-span-3">
                                <BrandCombobox
                                    brands={brands}
                                    value={selectedBrand}
                                    onValueChange={setSelectedBrand}
                                />
                            </div>
                        </div>
                        <div className="grid grid-cols-4 items-center gap-4">
                            <Label htmlFor="productCode" className="text-right">
                                Code
                            </Label>
                            <Input
                                id="productCode"
                                name="productCode"
                                className="col-span-3"
                                defaultValue={product?.productCode || ""}
                            />
                        </div>
                        <div className="grid grid-cols-4 items-center gap-4">
                            <Label htmlFor="price" className="text-right">
                                Price
                            </Label>
                            <Input
                                id="price"
                                name="price"
                                type="number"
                                step="0.01"
                                className="col-span-3"
                                defaultValue={product?.price}
                                required
                            />
                        </div>
                        <div className="grid grid-cols-4 items-center gap-4">
                            <Label htmlFor="stock" className="text-right">
                                Stock
                            </Label>
                            <Input
                                id="stock"
                                name="stock"
                                type="number"
                                className="col-span-3"
                                defaultValue={product?.stock || 0}
                            />
                        </div>
                        <div className="grid grid-cols-4 items-center gap-4">
                            <Label className="text-right">
                                Category
                            </Label>
                            <div className="col-span-3">
                                <CategoryCombobox
                                    categories={categories}
                                    value={selectedCategory}
                                    onValueChange={setSelectedCategory}
                                />
                            </div>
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
