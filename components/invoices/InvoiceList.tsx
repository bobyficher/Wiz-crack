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
import { Eye, MessageCircle } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { sendInvoiceToWhatsApp } from "@/actions/whatsapp";
import { useState } from "react";
import { useToast } from "@/hooks/use-toast";

interface Invoice {
    id: number;
    date: Date | null;
    totalAmount: string;
    status: string | null;
    customerName: string | null;
    customerEmail: string | null;
    customerPhone: string | null;
}

export function InvoiceList({ invoices }: { invoices: Invoice[] }) {
    const [sendingId, setSendingId] = useState<number | null>(null);
    const { toast } = useToast();

    async function handleSendWhatsApp(invoiceId: number, customerPhone: string | null) {
        if (!customerPhone) {
            toast({
                title: "Error",
                description: "Customer phone number not available",
                variant: "destructive",
            });
            return;
        }

        setSendingId(invoiceId);
        try {
            await sendInvoiceToWhatsApp(invoiceId);
            toast({
                title: "Success",
                description: "Invoice sent to WhatsApp successfully!",
            });
        } catch (error) {
            toast({
                title: "Error",
                description: error instanceof Error ? error.message : "Failed to send WhatsApp message",
                variant: "destructive",
            });
        } finally {
            setSendingId(null);
        }
    }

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
                            <TableCell colSpan={7} className="text-center">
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
                                <TableCell>₹{invoice.totalAmount}</TableCell>
                                <TableCell>
                                    <Badge
                                        variant={invoice.status === "paid" ? "default" : "secondary"}
                                    >
                                        {invoice.status}
                                    </Badge>
                                </TableCell>
                                <TableCell className="text-right">
                                    <div className="flex justify-end gap-2">
                                        <Link href={`/invoices/${invoice.id}`}>
                                            <Button variant="ghost" size="icon">
                                                <Eye className="h-4 w-4" />
                                            </Button>
                                        </Link>
                                        <Button
                                            variant="ghost"
                                            size="icon"
                                            onClick={() => handleSendWhatsApp(invoice.id, invoice.customerPhone)}
                                            disabled={sendingId === invoice.id || !invoice.customerPhone}
                                            title={!invoice.customerPhone ? "No phone number" : "Send to WhatsApp"}
                                        >
                                            <MessageCircle className={`h-4 w-4 ${invoice.customerPhone ? 'text-green-600' : 'text-gray-400'}`} />
                                        </Button>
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
