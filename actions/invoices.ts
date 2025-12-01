"use server";

import { db } from "@/db";
import { invoices, customers, invoiceItems, products } from "@/db/schema";
import { desc, eq, ilike, or, sql } from "drizzle-orm";

export async function getInvoices(query?: string, sort?: string) {
    let queryBuilder = db
        .select({
            id: invoices.id,
            date: invoices.date,
            totalAmount: invoices.totalAmount,
            status: invoices.status,
            customerName: customers.name,
            customerEmail: customers.email,
        })
        .from(invoices)
        .leftJoin(customers, eq(invoices.customerId, customers.id));

    if (query) {
        queryBuilder.where(
            or(
                ilike(customers.name, `%${query}%`),
                ilike(customers.email, `%${query}%`),
                sql`CAST(${invoices.id} AS TEXT) ILIKE ${`%${query}%`}`
            )
        );
    }

    if (sort === "id-asc") {
        return await queryBuilder.orderBy(invoices.id);
    } else if (sort === "id-desc") {
        return await queryBuilder.orderBy(desc(invoices.id));
    }

    const data = await queryBuilder.orderBy(desc(invoices.date));
    return data;
}

export async function getInvoiceDetails(id: number) {
    const invoice = await db
        .select({
            id: invoices.id,
            date: invoices.date,
            totalAmount: invoices.totalAmount,
            status: invoices.status,
            customerName: customers.name,
            customerEmail: customers.email,
            customerPhone: customers.phone,
            customerAddress: customers.address,
        })
        .from(invoices)
        .leftJoin(customers, eq(invoices.customerId, customers.id))
        .where(eq(invoices.id, id))
        .limit(1);

    if (!invoice.length) return null;

    const items = await db
        .select({
            id: invoiceItems.id,
            productName: products.name,
            quantity: invoiceItems.quantity,
            priceAtSale: invoiceItems.priceAtSale,
        })
        .from(invoiceItems)
        .leftJoin(products, eq(invoiceItems.productId, products.id))
        .where(eq(invoiceItems.invoiceId, id));

    return {
        ...invoice[0],
        items,
    };
}
