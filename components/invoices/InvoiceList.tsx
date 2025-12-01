"use client";

import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { format } from "date-fns";
import { Eye } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";

interface Invoice {
    id: number;
    date: Date | null;
    totalAmount: string;
    status: string | null;
    customerName: string | null;
    customerEmail: string | null;
}

export function InvoiceList({ invoices }: { invoices: Invoice[] }) {
    return (
        <div className="rounded-md border overflow-x-auto">
            <Table>
                <TableHeader>
                    <TableRow>
                        <TableHead>Invoice ID</TableHead>
                        <TableHead>Date</TableHead>
                        <TableHead>Customer</TableHead>
                        <TableHead>Email</TableHead>
                        <TableHead>Amount</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {invoices.length === 0 ? (
                        <TableRow>
                            <TableCell colSpan={6} className="text-center">
                                No invoices found.
                            </TableCell>
                        </TableRow>
                    ) : (
                        invoices.map((invoice) => (
                            <TableRow key={invoice.id}>
                                <TableCell className="font-medium">#{invoice.id}</TableCell>
                                <TableCell suppressHydrationWarning>
                                    {invoice.date ? format(invoice.date, "PPP") : "-"}
                                </TableCell>
                                <TableCell>{invoice.customerName || "Unknown"}</TableCell>
                                <TableCell>{invoice.customerEmail || "-"}</TableCell>
                                <TableCell>${invoice.totalAmount}</TableCell>
                                <TableCell>
                                    <Badge
                                        variant={invoice.status === "paid" ? "default" : "secondary"}
                                    >
                                        {invoice.status}
                                    </Badge>
                                </TableCell>
                                <TableCell className="text-right">
                                    <Link href={`/invoices/${invoice.id}`}>
                                        <Button variant="ghost" size="icon">
                                            <Eye className="h-4 w-4" />
                                        </Button>
                                    </Link>
                                </TableCell>
                            </TableRow>
                        ))
                    )}
                </TableBody>
            </Table>
        </div>
    );
}
