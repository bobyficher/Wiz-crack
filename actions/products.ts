"use server";

import { db } from "@/db";
import { products, categories, brands } from "@/db/schema";
import { revalidatePath } from "next/cache";
import { eq, desc, ilike, or } from "drizzle-orm";

export async function getProducts(query?: string) {
    let queryBuilder = db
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
        .leftJoin(brands, eq(products.brandId, brands.id));

    if (query) {
        queryBuilder.where(
            or(
                ilike(products.name, `%${query}%`),
                ilike(brands.name, `%${query}%`),
                ilike(products.productCode, `%${query}%`),
                ilike(categories.name, `%${query}%`)
            )
        );
    }

    const data = await queryBuilder.orderBy(desc(products.createdAt));
    return data;
}

export async function createProduct(formData: FormData) {
    const name = formData.get("name") as string;
    const brandId = formData.get("brandId") as string;
    const productCode = formData.get("productCode") as string;
    const price = formData.get("price") as string;
    const stock = formData.get("stock") as string;
    const categoryId = formData.get("categoryId") as string;

    if (!name || !price || !categoryId) {
        throw new Error("Missing required fields");
    }

    await db.insert(products).values({
        name,
        brandId: brandId ? parseInt(brandId) : null,
        productCode,
        price: price,
        stock: parseInt(stock) || 0,
        categoryId: parseInt(categoryId),
    });

    revalidatePath("/products");
}

export async function updateProduct(id: number, formData: FormData) {
    const name = formData.get("name") as string;
    const brandId = formData.get("brandId") as string;
    const productCode = formData.get("productCode") as string;
    const price = formData.get("price") as string;
    const stock = formData.get("stock") as string;
    const categoryId = formData.get("categoryId") as string;

    if (!name || !price || !categoryId) {
        throw new Error("Missing required fields");
    }

    await db
        .update(products)
        .set({
            name,
            brandId: brandId ? parseInt(brandId) : null,
            productCode,
            price: price,
            stock: parseInt(stock) || 0,
            categoryId: parseInt(categoryId),
        })
        .where(eq(products.id, id));

    revalidatePath("/products");
}

export async function deleteProduct(id: number) {
    await db.delete(products).where(eq(products.id, id));
    revalidatePath("/products");
}
