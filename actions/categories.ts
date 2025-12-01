"use server";

import { db } from "@/db";
import { categories } from "@/db/schema";
import { revalidatePath } from "next/cache";
import { eq, ilike, or } from "drizzle-orm";

export async function getCategories(query?: string) {
    if (query) {
        return await db
            .select()
            .from(categories)
            .where(
                or(
                    ilike(categories.name, `%${query}%`),
                    ilike(categories.description, `%${query}%`)
                )
            )
            .orderBy(categories.createdAt);
    }
    const data = await db.select().from(categories).orderBy(categories.createdAt);
    return data;
}

export async function createCategory(formData: FormData) {
    const name = formData.get("name") as string;
    const description = formData.get("description") as string;

    if (!name) {
        throw new Error("Name is required");
    }

    await db.insert(categories).values({
        name,
        description,
    });

    revalidatePath("/categories");
}

export async function updateCategory(id: number, formData: FormData) {
    const name = formData.get("name") as string;
    const description = formData.get("description") as string;

    if (!name) {
        throw new Error("Name is required");
    }

    await db
        .update(categories)
        .set({
            name,
            description,
        })
        .where(eq(categories.id, id));

    revalidatePath("/categories");
}

export async function deleteCategory(id: number) {
    await db.delete(categories).where(eq(categories.id, id));
    revalidatePath("/categories");
}
