"use server";

import { db } from "@/db";
import { products, categories, brands } from "@/db/schema";
import { revalidatePath } from "next/cache";
import { eq, desc, ilike, or, and } from "drizzle-orm";
import { requireAuth, checkPermission } from "@/lib/auth-helpers";

export async function getProducts(query?: string) {
    const user = await requireAuth();
    const shopId = (user as any).shopId;

    if (query) {
        const data = await db
            .select({
                id: products.id,
                name: products.name,
                brandName: brands.name,
                brandId: products.brandId,
                productCode: products.productCode,
                price: products.price,
                stock: products.stock,
                categoryName: categories.name,
                categoryId: products.categoryId,
            })
            .from(products)
            .leftJoin(categories, eq(products.categoryId, categories.id))
            .leftJoin(brands, eq(products.brandId, brands.id))
            .where(
                and(
                    eq(products.shopId, shopId),
                    or(
                        ilike(products.name, `%${query}%`),
                        ilike(brands.name, `%${query}%`),
                        ilike(products.productCode, `%${query}%`),
                        ilike(categories.name, `%${query}%`)
                    )
                )
            )
            .orderBy(desc(products.createdAt));
        return data;
    }

    const data = await db
        .select({
            id: products.id,
            name: products.name,
            brandName: brands.name,
            brandId: products.brandId,
            productCode: products.productCode,
            price: products.price,
            stock: products.stock,
            categoryName: categories.name,
            categoryId: products.categoryId,
        })
        .from(products)
        .leftJoin(categories, eq(products.categoryId, categories.id))
        .leftJoin(brands, eq(products.brandId, brands.id))
        .where(eq(products.shopId, shopId))
        .orderBy(desc(products.createdAt));
    return data;
}

export async function createProduct(formData: FormData) {
    const user = await requireAuth();
    const userId = (user as any).id;
    const shopId = (user as any).shopId;

    await checkPermission(userId, "products", "add");

    const name = formData.get("name") as string;
    const brandId = formData.get("brandId");
    const productCode = formData.get("productCode") as string;
    const categoryId = formData.get("categoryId");
    const price = formData.get("price") as string;
    const stock = formData.get("stock") as string;

    if (!name || !price) {
        throw new Error("Name and price are required");
    }

    await db.insert(products).values({
        name,
        brandId: brandId ? parseInt(brandId as string) : null,
        productCode,
        categoryId: categoryId ? parseInt(categoryId as string) : null,
        price,
        stock: stock ? parseInt(stock) : 0,
        shopId,
    });

    revalidatePath("/products");
}

export async function updateProduct(id: number, formData: FormData) {
    const user = await requireAuth();
    const userId = (user as any).id;
    const shopId = (user as any).shopId;

    await checkPermission(userId, "products", "edit");

    const name = formData.get("name") as string;
    const brandId = formData.get("brandId");
    const productCode = formData.get("productCode") as string;
    const categoryId = formData.get("categoryId");
    const price = formData.get("price") as string;
    const stock = formData.get("stock") as string;

    if (!name || !price) {
        throw new Error("Name and price are required");
    }

    await db
        .update(products)
        .set({
            name,
            brandId: brandId ? parseInt(brandId as string) : null,
            productCode,
            categoryId: categoryId ? parseInt(categoryId as string) : null,
            price,
            stock: stock ? parseInt(stock) : 0,
        })
        .where(and(eq(products.id, id), eq(products.shopId, shopId)));

    revalidatePath("/products");
}

export async function deleteProduct(id: number) {
    const user = await requireAuth();
    const userId = (user as any).id;
    const shopId = (user as any).shopId;

    await checkPermission(userId, "products", "delete");

    await db.delete(products).where(and(eq(products.id, id), eq(products.shopId, shopId)));
    revalidatePath("/products");
}
