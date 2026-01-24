"use server";

import { db } from "@/db";
import { brands } from "@/db/schema";
import { revalidatePath } from "next/cache";
import { eq, desc, ilike, and } from "drizzle-orm";
import { requireAuth, checkPermission } from "@/lib/auth-helpers";

export async function getBrands(query?: string) {
    const user = await requireAuth();
    const shopId = (user as any).shopId;

    if (query) {
        return await db
            .select()
            .from(brands)
            .where(and(eq(brands.shopId, shopId), ilike(brands.name, `%${query}%`)))
            .orderBy(desc(brands.createdAt));
    }
    return await db
        .select()
        .from(brands)
        .where(eq(brands.shopId, shopId))
        .orderBy(desc(brands.createdAt));
}

export async function createBrand(formData: FormData) {
    const user = await requireAuth();
    const userId = (user as any).id;
    const shopId = (user as any).shopId;

    await checkPermission(userId, "brands", "add");

    const name = formData.get("name") as string;
    const description = formData.get("description") as string;

    if (!name) {
        throw new Error("Name is required");
    }

    await db.insert(brands).values({
        name,
        description,
        shopId,
    });

    revalidatePath("/brands");
}

export async function updateBrand(id: number, formData: FormData) {
    const user = await requireAuth();
    const userId = (user as any).id;
    const shopId = (user as any).shopId;

    await checkPermission(userId, "brands", "edit");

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
        .where(and(eq(brands.id, id), eq(brands.shopId, shopId)));

    revalidatePath("/brands");
}

export async function deleteBrand(id: number) {
    const user = await requireAuth();
    const userId = (user as any).id;
    const shopId = (user as any).shopId;

    await checkPermission(userId, "brands", "delete");

    await db.delete(brands).where(and(eq(brands.id, id), eq(brands.shopId, shopId)));
    revalidatePath("/brands");
}
