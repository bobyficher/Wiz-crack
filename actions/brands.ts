"use server";

import { db } from "@/db";
import { brands } from "@/db/schema";
import { revalidatePath } from "next/cache";
import { eq, desc, ilike } from "drizzle-orm";

export async function getBrands(query?: string) {
    if (query) {
        return await db
            .select()
            .from(brands)
            .where(ilike(brands.name, `%${query}%`))
            .orderBy(desc(brands.createdAt));
    }
    return await db.select().from(brands).orderBy(desc(brands.createdAt));
}

export async function createBrand(formData: FormData) {
    const name = formData.get("name") as string;
    const description = formData.get("description") as string;

    if (!name) {
        throw new Error("Name is required");
    }

    await db.insert(brands).values({
        name,
        description,
    });

    revalidatePath("/brands");
}

export async function updateBrand(id: number, formData: FormData) {
    const name = formData.get("name") as string;
    const description = formData.get("description") as string;

    if (!name) {
        throw new Error("Name is required");
    }

    await db
        .update(brands)
        .set({
            name,
            description,
        })
        .where(eq(brands.id, id));

    revalidatePath("/brands");
}

export async function deleteBrand(id: number) {
    await db.delete(brands).where(eq(brands.id, id));
    revalidatePath("/brands");
}
