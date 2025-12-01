"use client";

import { useState } from "react";
import { Check, ChevronsUpDown } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import {
    Command,
    CommandEmpty,
    CommandGroup,
    CommandInput,
    CommandItem,
} from "@/components/ui/command";
import {
    Popover,
    PopoverContent,
    PopoverTrigger,
} from "@/components/ui/popover";
import { BrandDialog } from "./BrandDialog";

interface Brand {
    id: number;
    name: string;
}

export function BrandCombobox({
    brands,
    value,
    onValueChange,
}: {
    brands: Brand[];
    value?: string;
    onValueChange: (value: string) => void;
}) {
    const [open, setOpen] = useState(false);

    return (
        <Popover open={open} onOpenChange={setOpen}>
            <PopoverTrigger asChild>
                <Button
                    variant="outline"
                    role="combobox"
                    aria-expanded={open}
                    className="w-full justify-between"
                >
                    {value
                        ? brands.find((brand) => brand.id.toString() === value)?.name
                        : "Select brand..."}
                    <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                </Button>
            </PopoverTrigger>
            <PopoverContent className="w-full p-0">
                <Command>
                    <CommandInput placeholder="Search brand..." />
                    <CommandEmpty>
                        <div className="p-2 text-center">
                            <p className="text-sm text-muted-foreground mb-2">
                                No brand found.
                            </p>
                            <BrandDialog />
                        </div>
                    </CommandEmpty>
                    <CommandGroup>
                        {brands.map((brand) => (
                            <CommandItem
                                key={brand.id}
                                value={brand.name}
                                onSelect={() => {
                                    onValueChange(brand.id.toString());
                                    setOpen(false);
                                }}
                            >
                                <Check
                                    className={cn(
                                        "mr-2 h-4 w-4",
                                        value === brand.id.toString()
                                            ? "opacity-100"
                                            : "opacity-0"
                                    )}
                                />
                                {brand.name}
                            </CommandItem>
                        ))}
                    </CommandGroup>
                </Command>
            </PopoverContent>
        </Popover>
    );
}
