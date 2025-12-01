"use client";

import { format } from "date-fns";

export function InvoiceDate({ date }: { date: Date | null }) {
    if (!date) return <span>-</span>;

    return (
        <span suppressHydrationWarning>
            {format(date, "PPP p")}
        </span>
    );
}
