"use server";

import { db } from "@/db";
import { invoices, invoiceItems, products, customers } from "@/db/schema";
import { eq } from "drizzle-orm";
import { requireAuth } from "@/lib/auth-helpers";
import { sendInvoiceViaWhatsApp } from "@/lib/whatsapp";

export async function sendInvoiceToWhatsApp(invoiceId: number) {
    const user = await requireAuth();
    const shopId = (user as any).shopId;

    // Get invoice with customer details
    const [invoice] = await db
        .select({
            id: invoices.id,
            date: invoices.date,
            totalAmount: invoices.totalAmount,
            customerName: customers.name,
            customerPhone: customers.phone,
        })
        .from(invoices)
        .leftJoin(customers, eq(invoices.customerId, customers.id))
        .where(eq(invoices.id, invoiceId));

    if (!invoice) {
        throw new Error("Invoice not found");
    }

    // Verify invoice belongs to user's shop
    const [invoiceShop] = await db
        .select({ shopId: invoices.shopId })
        .from(invoices)
        .where(eq(invoices.id, invoiceId));

    if (invoiceShop.shopId !== shopId) {
        throw new Error("Unauthorized");
    }

    if (!invoice.customerPhone) {
        throw new Error("Customer phone number not available");
    }

    // Get invoice items
    const items = await db
        .select({
            name: products.name,
            quantity: invoiceItems.quantity,
            price: invoiceItems.priceAtSale,
        })
        .from(invoiceItems)
        .leftJoin(products, eq(invoiceItems.productId, products.id))
        .where(eq(invoiceItems.invoiceId, invoiceId));

    // Send via WhatsApp
    try {
        const result = await sendInvoiceViaWhatsApp(invoice.customerPhone, {
            id: invoice.id,
            date: invoice.date || new Date(),
            customerName: invoice.customerName || "Customer",
            totalAmount: invoice.totalAmount,
            items: items.map(item => ({
                name: item.name || "Unknown",
                quantity: item.quantity,
                price: item.price,
            })),
        });

        return {
            success: true,
            messageId: result.messages[0].id,
        };
    } catch (error) {
        console.error("WhatsApp send error:", error);
        throw new Error(error instanceof Error ? error.message : "Failed to send WhatsApp message");
    }
}
