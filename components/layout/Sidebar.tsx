"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { LayoutDashboard, Tags, Package, Receipt, History, Menu, Users, LogOut, UserCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { useState } from "react";
import { signOut, useSession } from "next-auth/react";

import { usePermissions } from "@/lib/use-permissions";

const routes = [
    {
        label: "Dashboard",
        icon: LayoutDashboard,
        href: "/",
        color: "text-sky-500",
        resource: "dashboard",
    },
    {
        label: "Categories",
        icon: Tags,
        href: "/categories",
        color: "text-violet-500",
        resource: "categories",
    },
    {
        label: "Products",
        icon: Package,
        href: "/products",
        color: "text-pink-700",
        resource: "products",
    },
    {
        label: "Customers",
        icon: Users,
        href: "/customers",
        color: "text-blue-500",
        resource: "customers",
    },
    {
        label: "Billing",
        icon: Receipt,
        href: "/billing",
        color: "text-orange-700",
        resource: "billing",
    },
    {
        label: "Invoices",
        icon: History,
        href: "/invoices",
        color: "text-emerald-500",
        resource: "invoices",
    },
];

export function Sidebar() {
    const pathname = usePathname();
    const [open, setOpen] = useState(false);
    const { data: session } = useSession();
    const isSuperUser = (session?.user as any)?.role === "super_user";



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
                        <SidebarContent pathname={pathname} setOpen={setOpen} isSuperUser={isSuperUser} />
                    </SheetContent>
                </Sheet>
                <div className="font-bold text-xl ml-4">Billing Manager</div>
            </div>

            {/* Desktop Sidebar */}
            <div className="hidden md:flex h-full w-72 flex-col fixed inset-y-0 z-50 border-r bg-gray-900 text-white">
                <SidebarContent pathname={pathname} isSuperUser={isSuperUser} />
            </div>
        </>
    );
}

function SidebarContent({ pathname, setOpen, isSuperUser }: { pathname: string; setOpen?: (open: boolean) => void; isSuperUser: boolean }) {
    const { data: session } = useSession();
    const user = session?.user as any;
    const { hasPermission, loading } = usePermissions();

    return (
        <div className="space-y-4 py-4 flex flex-col h-full bg-gray-900 text-white">
            <div className="px-3 py-2 flex-1">
                <Link href="/" className="flex items-center pl-3 mb-14">
                    <h1 className="text-2xl font-bold">Billing Manager</h1>
                </Link>
                <div className="space-y-1">
                    {routes.map((route) => {
                        // Skip if loading or if user doesn't have view permission for the resource
                        // Dashboard is always visible for now as per user request edge case plan
                        if (!loading && route.resource !== "dashboard" && !hasPermission(route.resource, "view")) {
                            return null;
                        }

                        return (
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
                        );
                    })}
                    {/* Users link for super users only */}
                    {isSuperUser && (
                        <Link
                            href="/users"
                            onClick={() => setOpen?.(false)}
                            className={cn(
                                "text-sm group flex p-3 w-full justify-start font-medium cursor-pointer hover:text-white hover:bg-white/10 rounded-lg transition",
                                pathname === "/users" ? "text-white bg-white/10" : "text-zinc-400"
                            )}
                        >
                            <div className="flex items-center flex-1">
                                <UserCircle className="h-5 w-5 mr-3 text-green-500" />
                                Team
                            </div>
                        </Link>
                    )}
                </div>
            </div>

            {/* User section at bottom */}
            <div className="px-3 py-4 border-t border-gray-700">
                {user && (
                    <>
                        <div className="flex items-center gap-3 px-3 py-2 mb-2">
                            <UserCircle className="h-8 w-8 text-gray-400" />
                            <div className="flex-1 min-w-0">
                                <p className="text-sm font-medium text-white truncate">{user.name}</p>
                                <p className="text-xs text-gray-400 truncate">{user.email}</p>
                            </div>
                        </div>
                        <Button
                            onClick={() => signOut({ callbackUrl: "/login" })}
                            variant="ghost"
                            className="w-full justify-start text-zinc-400 hover:text-white hover:bg-white/10"
                        >
                            <LogOut className="h-5 w-5 mr-3" />
                            Logout
                        </Button>
                    </>
                )}
            </div>
        </div>
    );
}

