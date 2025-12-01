"use client";

import { Button } from "@/components/ui/button";
import { ArrowDown01, ArrowUp01, ArrowUpDown } from "lucide-react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";

export function InvoiceSort() {
    const searchParams = useSearchParams();
    const pathname = usePathname();
    const { replace } = useRouter();

    const currentSort = searchParams.get("sort");

    const handleSort = () => {
        const params = new URLSearchParams(searchParams);
        if (currentSort === "id-desc") {
            params.set("sort", "id-asc");
        } else if (currentSort === "id-asc") {
            params.delete("sort");
        } else {
            params.set("sort", "id-desc");
        }
        replace(`${pathname}?${params.toString()}`);
    };

    return (
        <Button variant="outline" size="icon" onClick={handleSort} title="Sort by ID">
            {currentSort === "id-asc" ? (
                <ArrowUp01 className="h-4 w-4" />
            ) : currentSort === "id-desc" ? (
                <ArrowDown01 className="h-4 w-4" />
            ) : (
                <ArrowUpDown className="h-4 w-4" />
            )}
        </Button>
    );
}
