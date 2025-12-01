"use server";

import { db } from "@/db";
import { invoices, invoiceItems, products } from "@/db/schema";
import { revalidatePath } from "next/cache";
import { eq, sql } from "drizzle-orm";

interface InvoiceItemInput {
    productId: number;
    quantity: number;
    priceAtSale: number;
}

export async function createInvoice(customerId: number, items: InvoiceItemInput[]) {
    if (!customerId || items.length === 0) {
        throw new Error("Invalid invoice data");
    }

    const totalAmount = items.reduce(
        (sum, item) => sum + item.priceAtSale * item.quantity,
        0
    );

    await db.transaction(async (tx) => {
        const [newInvoice] = await tx
            .insert(invoices)
            .values({
                customerId,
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

            // Check stock
            const [product] = await tx
                .select()
                .from(products)
                .where(eq(products.id, item.productId));

            if (!product || product.stock < item.quantity) {
                throw new Error(`Insufficient stock for product ${product?.name || item.productId}`);
            }

            // Update stock
            await tx
                .update(products)
                .set({
                    stock: sql`${products.stock} - ${item.quantity}`,
                })
                .where(eq(products.id, item.productId));
        }
    });

    revalidatePath("/invoices");
    revalidatePath("/products");
    revalidatePath("/");
}
