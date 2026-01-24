"use server";

import { db } from "@/db";
import { invoices, customers, invoiceItems, products, users } from "@/db/schema";
import { desc, eq, ilike, or, sql, and } from "drizzle-orm";
import { requireAuth, checkPermission } from "@/lib/auth-helpers";

export async function getInvoices(query?: string, sort?: string) {
    const user = await requireAuth();
    const shopId = (user as any).shopId;

    let queryBuilder;

    if (query) {
        queryBuilder = db
            .select({
                id: invoices.id,
                date: invoices.date,
                totalAmount: invoices.totalAmount,
                status: invoices.status,
                customerName: customers.name,
                customerEmail: customers.email,
                customerPhone: customers.phone,
                createdByName: users.name,
            })
            .from(invoices)
            .leftJoin(customers, eq(invoices.customerId, customers.id))
            .leftJoin(users, eq(invoices.createdBy, users.id))
            .where(
                and(
                    eq(invoices.shopId, shopId),
                    or(
                        ilike(customers.name, `%${query}%`),
                        ilike(customers.email, `%${query}%`),
                        sql`CAST(${invoices.id} AS TEXT) ILIKE ${`%${query}%`}`
                    )
                )
            );
    } else {
        queryBuilder = db
            .select({
                id: invoices.id,
                date: invoices.date,
                totalAmount: invoices.totalAmount,
                status: invoices.status,
                customerName: customers.name,
                customerEmail: customers.email,
                customerPhone: customers.phone,
                createdByName: users.name,
            })
            .from(invoices)
            .leftJoin(customers, eq(invoices.customerId, customers.id))
            .leftJoin(users, eq(invoices.createdBy, users.id))
            .where(eq(invoices.shopId, shopId));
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
    const user = await requireAuth();
    const shopId = (user as any).shopId;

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
            createdByName: users.name,
            createdByEmail: users.email,
        })
        .from(invoices)
        .leftJoin(customers, eq(invoices.customerId, customers.id))
        .leftJoin(users, eq(invoices.createdBy, users.id))
        .where(and(eq(invoices.id, id), eq(invoices.shopId, shopId)))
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
