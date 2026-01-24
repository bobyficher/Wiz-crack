import { getInvoiceDetails } from "@/actions/invoices";
import { InvoiceDate } from "@/components/invoices/InvoiceDate";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";
import { ArrowLeft, Printer } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";

export const dynamic = "force-dynamic";

export default async function InvoiceDetailsPage({
    params,
}: {
    params: Promise<{ id: string }>;
}) {
    const { id } = await params;
    const invoice = await getInvoiceDetails(parseInt(id));

    if (!invoice) {
        notFound();
    }

    return (
        <div className="p-8 space-y-8">
            <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                    <Link href="/invoices">
                        <Button variant="outline" size="icon">
                            <ArrowLeft className="h-4 w-4" />
                        </Button>
                    </Link>
                    <h2 className="text-3xl font-bold tracking-tight">
                        Invoice #{invoice.id}
                    </h2>
                    <Badge
                        variant={invoice.status === "paid" ? "default" : "secondary"}
                        className="text-lg"
                    >
                        {invoice.status}
                    </Badge>
                </div>
                <Button variant="outline">
                    <Printer className="mr-2 h-4 w-4" /> Print
                </Button>
            </div>

            <div className="grid grid-cols-2 gap-8">
                <Card>
                    <CardHeader>
                        <CardTitle>Customer Details</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-2">
                        <div className="font-semibold text-lg">{invoice.customerName}</div>
                        <div className="text-muted-foreground">{invoice.customerEmail}</div>
                        <div className="text-muted-foreground">{invoice.customerPhone}</div>
                        <div className="whitespace-pre-wrap text-muted-foreground">
                            {invoice.customerAddress}
                        </div>
                    </CardContent>
                </Card>
                <Card>
                    <CardHeader>
                        <CardTitle>Invoice Details</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-2">
                        <div className="flex justify-between">
                            <span className="text-muted-foreground">Date:</span>
                            <span className="font-medium">
                                <InvoiceDate date={invoice.date} />
                            </span>
                        </div>
                        <div className="flex justify-between">
                            <span className="text-muted-foreground">Total Amount:</span>
                            <span className="font-bold text-lg">
                                ₹{invoice.totalAmount}
                            </span>
                        </div>
                        {invoice.createdByName && (
                            <div className="flex justify-between pt-4 border-t mt-4">
                                <span className="text-muted-foreground">Billed By:</span>
                                <div className="text-right">
                                    <div className="font-medium">{invoice.createdByName}</div>
                                    <div className="text-xs text-muted-foreground">{invoice.createdByEmail}</div>
                                </div>
                            </div>
                        )}
                    </CardContent>
                </Card>
            </div>

            <Card>
                <CardHeader>
                    <CardTitle>Items</CardTitle>
                </CardHeader>
                <CardContent>
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Product</TableHead>
                                <TableHead className="text-right">Price</TableHead>
                                <TableHead className="text-right">Quantity</TableHead>
                                <TableHead className="text-right">Total</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {invoice.items.map((item) => (
                                <TableRow key={item.id}>
                                    <TableCell className="font-medium">
                                        {item.productName}
                                    </TableCell>
                                    <TableCell className="text-right">
                                        ₹{item.priceAtSale}
                                    </TableCell>
                                    <TableCell className="text-right">
                                        {item.quantity}
                                    </TableCell>
                                    <TableCell className="text-right">
                                        ₹
                                        {(
                                            parseFloat(item.priceAtSale) * item.quantity
                                        ).toFixed(2)}
                                    </TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                </CardContent>
            </Card>
        </div>
    );
}
