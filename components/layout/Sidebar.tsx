"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { LayoutDashboard, Tags, Package, Receipt, History, Menu, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { useState } from "react";

const routes = [
    {
        label: "Dashboard",
        icon: LayoutDashboard,
        href: "/",
        color: "text-sky-500",
    },
    {
        label: "Categories",
        icon: Tags,
        href: "/categories",
        color: "text-violet-500",
    },
    {
        label: "Products",
        icon: Package,
        href: "/products",
        color: "text-pink-700",
    },
    {
        label: "Customers",
        icon: Users,
        href: "/customers",
        color: "text-blue-500",
    },
    {
        label: "Billing",
        icon: Receipt,
        href: "/billing",
        color: "text-orange-700",
    },
    {
        label: "Invoices",
        icon: History,
        href: "/invoices",
        color: "text-emerald-500",
    },
];

export function Sidebar() {
    const pathname = usePathname();
    const [open, setOpen] = useState(false);

    return (
        <>
            {/* Mobile Sidebar */}
            <div className="md:hidden flex items-center p-4 border-b">
                <Sheet open={open} onOpenChange={setOpen}>
                    <SheetTrigger asChild>
                        <Button variant="ghost" size="icon">
                            <Menu />
                        </Button>
                    </SheetTrigger>
                    <SheetContent side="left" className="p-0 w-72">
                        <SidebarContent pathname={pathname} setOpen={setOpen} />
                    </SheetContent>
                </Sheet>
                <div className="font-bold text-xl ml-4">Billing Manager</div>
            </div>

            {/* Desktop Sidebar */}
            <div className="hidden md:flex h-full w-72 flex-col fixed inset-y-0 z-50 border-r bg-gray-900 text-white">
                <SidebarContent pathname={pathname} />
            </div>
        </>
    );
}

function SidebarContent({ pathname, setOpen }: { pathname: string; setOpen?: (open: boolean) => void }) {
    return (
        <div className="space-y-4 py-4 flex flex-col h-full bg-gray-900 text-white">
            <div className="px-3 py-2 flex-1">
                <Link href="/" className="flex items-center pl-3 mb-14">
                    <h1 className="text-2xl font-bold">Billing Manager</h1>
                </Link>
                <div className="space-y-1">
                    {routes.map((route) => (
                        <Link
                            key={route.href}
                            href={route.href}
                            onClick={() => setOpen?.(false)}
                            className={cn(
                                "text-sm group flex p-3 w-full justify-start font-medium cursor-pointer hover:text-white hover:bg-white/10 rounded-lg transition",
                                pathname === route.href ? "text-white bg-white/10" : "text-zinc-400"
                            )}
                        >
                            <div className="flex items-center flex-1">
                                <route.icon className={cn("h-5 w-5 mr-3", route.color)} />
                                {route.label}
                            </div>
                        </Link>
                    ))}
                </div>
            </div>
        </div>
    );
}

