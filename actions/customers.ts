"use server";

import { db } from "@/db";
import { customers } from "@/db/schema";
import { revalidatePath } from "next/cache";
import { eq, ilike, or } from "drizzle-orm";

export async function getCustomers(query?: string) {
    if (query) {
        return await db
            .select()
            .from(customers)
            .where(
                or(
                    ilike(customers.name, `%${query}%`),
                    ilike(customers.email, `%${query}%`),
                    ilike(customers.phone, `%${query}%`)
                )
            )
            .orderBy(customers.createdAt);
    }
    const data = await db.select().from(customers).orderBy(customers.createdAt);
    return data;
}

export async function createCustomer(formData: FormData) {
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
    });

    revalidatePath("/customers");
    revalidatePath("/billing");
}

export async function updateCustomer(id: number, formData: FormData) {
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
        .where(eq(customers.id, id));

    revalidatePath("/customers");
    revalidatePath("/billing");
}

export async function deleteCustomer(id: number) {
    await db.delete(customers).where(eq(customers.id, id));
    revalidatePath("/customers");
}
