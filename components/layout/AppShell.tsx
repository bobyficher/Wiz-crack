"use client";

import { usePathname } from "next/navigation";
import { Sidebar } from "@/components/layout/Sidebar";

export function AppShell({ children }: { children: React.ReactNode }) {
    const pathname = usePathname();
    const isAuthPage = pathname === "/login" || pathname === "/signup";

    return (
        <div className="h-full relative">
            {!isAuthPage && <Sidebar />}
            <main className={!isAuthPage ? "md:pl-72 pb-10" : "pb-10"}>
                {children}
            </main>
        </div>
    );
}
