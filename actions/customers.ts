"use server";

import { db } from "@/db";
import { customers } from "@/db/schema";
import { revalidatePath } from "next/cache";
import { eq, ilike, or, and } from "drizzle-orm";
import { requireAuth, checkPermission } from "@/lib/auth-helpers";

export async function getCustomers(query?: string) {
    const user = await requireAuth();
    const shopId = (user as any).shopId;

    if (query) {
        return await db
            .select()
            .from(customers)
            .where(
                and(
                    eq(customers.shopId, shopId),
                    or(
                        ilike(customers.name, `%${query}%`),
                        ilike(customers.email, `%${query}%`),
                        ilike(customers.phone, `%${query}%`)
                    )
                )
            )
            .orderBy(customers.createdAt);
    }
    const data = await db
        .select()
        .from(customers)
        .where(eq(customers.shopId, shopId))
        .orderBy(customers.createdAt);
    return data;
}

export async function createCustomer(formData: FormData) {
    const user = await requireAuth();
    const userId = (user as any).id;
    const shopId = (user as any).shopId;

    await checkPermission(userId, "customers", "add");

    const name = formData.get("name") as string;
    const email = formData.get("email") as string;
    const phone = formData.get("phone") as string;
    const address = formData.get("address") as string;

    if (!name) {
        throw new Error("Name is required");
    }

    await db.insert(customers).values({
        name,
        email,
        phone,
        address,
        shopId,
    });

    revalidatePath("/customers");
    revalidatePath("/billing");
}

export async function updateCustomer(id: number, formData: FormData) {
    const user = await requireAuth();
    const userId = (user as any).id;
    const shopId = (user as any).shopId;

    await checkPermission(userId, "customers", "edit");

    const name = formData.get("name") as string;
    const email = formData.get("email") as string;
    const phone = formData.get("phone") as string;
    const address = formData.get("address") as string;

    if (!name) {
        throw new Error("Name is required");
    }

    await db
        .update(customers)
        .set({
            name,
            email,
            phone,
            address,
        })
        .where(and(eq(customers.id, id), eq(customers.shopId, shopId)));

    revalidatePath("/customers");
    revalidatePath("/billing");
}

export async function deleteCustomer(id: number) {
    const user = await requireAuth();
    const userId = (user as any).id;
    const shopId = (user as any).shopId;

    await checkPermission(userId, "customers", "delete");

    await db.delete(customers).where(and(eq(customers.id, id), eq(customers.shopId, shopId)));
    revalidatePath("/customers");
}
