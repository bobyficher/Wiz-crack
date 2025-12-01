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
import { CategoryDialog } from "./CategoryDialog";

interface Category {
    id: number;
    name: string;
}

export function CategoryCombobox({
    categories,
    value,
    onValueChange,
}: {
    categories: Category[];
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
                        ? categories.find((category) => category.id.toString() === value)?.name
                        : "Select category..."}
                    <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                </Button>
            </PopoverTrigger>
            <PopoverContent className="w-full p-0">
                <Command>
                    <CommandInput placeholder="Search category..." />
                    <CommandEmpty>
                        <div className="p-2 text-center">
                            <p className="text-sm text-muted-foreground mb-2">
                                No category found.
                            </p>
                            <CategoryDialog />
                        </div>
                    </CommandEmpty>
                    <CommandGroup>
                        {categories.map((category) => (
                            <CommandItem
                                key={category.id}
                                value={category.name}
                                onSelect={() => {
                                    onValueChange(category.id.toString());
                                    setOpen(false);
                                }}
                            >
                                <Check
                                    className={cn(
                                        "mr-2 h-4 w-4",
                                        value === category.id.toString()
                                            ? "opacity-100"
                                            : "opacity-0"
                                    )}
                                />
                                {category.name}
                            </CommandItem>
                        ))}
                    </CommandGroup>
                </Command>
            </PopoverContent>
        </Popover>
    );
}
