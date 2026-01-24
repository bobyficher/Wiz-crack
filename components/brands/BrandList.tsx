"use client";

import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Trash2 } from "lucide-react";
import { deleteBrand } from "@/actions/brands";
import { BrandDialog } from "./BrandDialog";

interface Brand {
    id: number;
    name: string;
    description: string | null;
}

import { usePermissions } from "@/lib/use-permissions";

export function BrandList({ brands }: { brands: Brand[] }) {
    const { hasPermission, loading } = usePermissions();
    const canDelete = hasPermission("categories", "delete"); // Using categories permission for brands as per server action

    return (
        <div className="rounded-md border overflow-x-auto">
            <Table>
                <TableHeader>
                    <TableRow>
                        <TableHead>Name</TableHead>
                        <TableHead>Description</TableHead>
                        <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {brands.length === 0 ? (
                        <TableRow>
                            <TableCell colSpan={3} className="text-center">
                                No brands found.
                            </TableCell>
                        </TableRow>
                    ) : (
                        brands.map((brand) => (
                            <TableRow key={brand.id}>
                                <TableCell className="font-medium">{brand.name}</TableCell>
                                <TableCell>{brand.description || "-"}</TableCell>
                                <TableCell className="text-right">
                                    <div className="flex justify-end gap-2">
                                        <BrandDialog brand={brand} />
                                        {canDelete && (
                                            <form action={deleteBrand.bind(null, brand.id)}>
                                                <Button
                                                    variant="ghost"
                                                    size="icon"
                                                    className="text-red-500 hover:text-red-700 hover:bg-red-100"
                                                >
                                                    <Trash2 className="h-4 w-4" />
                                                </Button>
                                            </form>
                                        )}
                                    </div>
                                </TableCell>
                            </TableRow>
                        ))
                    )}
                </TableBody>
            </Table>
        </div>
    );
}
