"use server";

import { db } from "@/db";
import { invoices, invoiceItems, products } from "@/db/schema";
import { revalidatePath } from "next/cache";
import { eq, sql, and } from "drizzle-orm";
import { requireAuth, checkPermission } from "@/lib/auth-helpers";
import { sendInvoiceToWhatsApp } from "@/actions/whatsapp";

interface InvoiceItemInput {
    productId: number;
    quantity: number;
    priceAtSale: number;
}

export async function createInvoice(customerId: number, items: InvoiceItemInput[]) {
    const user = await requireAuth();
    const userId = (user as any).id;
    const shopId = (user as any).shopId;

    await checkPermission(userId, "invoices", "add");

    if (!customerId || items.length === 0) {
        throw new Error("Invalid invoice data");
    }

    const totalAmount = items.reduce(
        (sum, item) => sum + item.priceAtSale * item.quantity,
        0
    );

    const result = await db.transaction(async (tx) => {
        const [newInvoice] = await tx
            .insert(invoices)
            .values({
                customerId,
                shopId,
                createdBy: userId,
                date: new Date(),
                totalAmount: totalAmount.toString(),
                status: "paid", // Default to paid for now
            })
            .returning({ id: invoices.id });

        for (const item of items) {
            await tx.insert(invoiceItems).values({
                invoiceId: newInvoice.id,
                productId: item.productId,
                quantity: item.quantity,
                priceAtSale: item.priceAtSale.toString(),
            });

            // Check stock and ensure product belongs to shop
            const [product] = await tx
                .select()
                .from(products)
                .where(and(eq(products.id, item.productId), eq(products.shopId, shopId)));

            if (!product || product.stock < item.quantity) {
                throw new Error(`Insufficient stock for product ${product?.name || item.productId}`);
            }

            // Update stock
            await tx
                .update(products)
                .set({
                    stock: sql`${products.stock} - ${item.quantity}`,
                })
                .where(and(eq(products.id, item.productId), eq(products.shopId, shopId)));
        }

        return newInvoice;
    });

    // Attempt to send WhatsApp message
    let whatsappSent = false;
    try {
        await sendInvoiceToWhatsApp(result.id);
        whatsappSent = true;
    } catch (error) {
        console.error("Auto-send WhatsApp failed:", error);
        // We don't fail the invoice creation if WhatsApp fails
    }

    revalidatePath("/invoices");
    revalidatePath("/products");
    revalidatePath("/");

    return { success: true, invoiceId: result.id, whatsappSent };
}
