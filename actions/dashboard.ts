"use server";

import { db } from "@/db";
import { invoices, products, categories, customers } from "@/db/schema";
import { count, desc, sql, eq, and } from "drizzle-orm";
import { requireAuth } from "@/lib/auth-helpers";

export async function getDashboardStats() {
    const user = await requireAuth();
    const shopId = (user as any).shopId;

    if (!shopId) {
        throw new Error("Shop ID not found. Please log out and log back in to refresh your session.");
    }

    const [invoiceCount] = await db
        .select({ count: count() })
        .from(invoices)
        .where(eq(invoices.shopId, shopId));
    const [productCount] = await db
        .select({ count: count() })
        .from(products)
        .where(eq(products.shopId, shopId));
    const [categoryCount] = await db
        .select({ count: count() })
        .from(categories)
        .where(eq(categories.shopId, shopId));
    const [customerCount] = await db
        .select({ count: count() })
        .from(customers)
        .where(eq(customers.shopId, shopId));

    const [revenue] = await db
        .select({
            total: sql<number>`sum(${invoices.totalAmount})`,
        })
        .from(invoices)
        .where(eq(invoices.shopId, shopId));

    const recentInvoices = await db
        .select()
        .from(invoices)
        .where(eq(invoices.shopId, shopId))
        .orderBy(desc(invoices.createdAt))
        .limit(5);

    const recentProducts = await db
        .select()
        .from(products)
        .where(eq(products.shopId, shopId))
        .orderBy(desc(products.createdAt))
        .limit(5);

    return {
        invoiceCount: invoiceCount.count,
        productCount: productCount.count,
        categoryCount: categoryCount.count,
        customerCount: customerCount.count,
        totalRevenue: Number(revenue.total) || 0,
        recentInvoices,
        recentProducts,
    };
}

export async function getSalesData(range: string) {
    const user = await requireAuth();
    const shopId = (user as any).shopId;

    if (!shopId) {
        throw new Error("Shop ID not found. Please log out and log back in to refresh your session.");
    }

    const now = new Date();
    let startDate = new Date();
    let interval = "day"; // default

    switch (range) {
        case "today":
            startDate.setHours(0, 0, 0, 0);
            interval = "hour";
            break;
        case "last-week":
            startDate.setDate(now.getDate() - 7);
            interval = "day";
            break;
        case "last-month":
            startDate.setMonth(now.getMonth() - 1);
            interval = "day";
            break;
        case "last-90-days":
            startDate.setDate(now.getDate() - 90);
            interval = "day";
            break;
        case "last-year":
            startDate.setFullYear(now.getFullYear() - 1);
            interval = "month";
            break;
        case "last-5-years":
            startDate.setFullYear(now.getFullYear() - 5);
            interval = "year";
            break;
        case "all":
            const firstInvoice = await db
                .select({ date: sql<string>`min(${invoices.createdAt})` })
                .from(invoices)
                .where(eq(invoices.shopId, shopId));
            if (firstInvoice[0]?.date) {
                startDate = new Date(firstInvoice[0].date);
            } else {
                startDate = new Date();
            }
            // Start from the beginning of that month
            startDate.setDate(1);
            startDate.setHours(0, 0, 0, 0);
            interval = "month";
            break;
        default:
            startDate.setDate(now.getDate() - 7);
    }

    // PostgreSQL date_trunc logic
    let dateFormat = "YYYY-MM-DD";
    let truncType = "day";

    if (interval === "hour") {
        dateFormat = "HH:00";
        truncType = "hour";
    } else if (interval === "month") {
        dateFormat = "Mon YYYY";
        truncType = "month";
    } else if (interval === "year") {
        dateFormat = "YYYY";
        truncType = "year";
    }

    const salesData = await db
        .select({
            date: sql<string>`to_char(date_trunc('${sql.raw(truncType)}', ${invoices.createdAt}), '${sql.raw(dateFormat)}')`,
            amount: sql<number>`sum(${invoices.totalAmount})`,
        })
        .from(invoices)
        .where(
            and(
                sql`${invoices.createdAt} >= ${startDate.toISOString()}`,
                eq(invoices.shopId, shopId)
            )
        )
        .groupBy(sql`date_trunc('${sql.raw(truncType)}', ${invoices.createdAt})`)
        .orderBy(sql`date_trunc('${sql.raw(truncType)}', ${invoices.createdAt})`);

    if (range === "today") {
        const allHours = Array.from({ length: 24 }, (_, i) => {
            const hour = i.toString().padStart(2, "0");
            return `${hour}:00`;
        });

        const salesMap = new Map(salesData.map((item) => [item.date, Number(item.amount)]));

        return allHours.map((hour) => ({
            date: hour,
            amount: salesMap.get(hour) || 0,
        }));
    }

    if (range === "last-year") {
        const allMonths = Array.from({ length: 12 }, (_, i) => {
            const d = new Date();
            d.setMonth(d.getMonth() - (11 - i));
            return d.toLocaleString('default', { month: 'short', year: 'numeric' });
        });

        // Map database format "Mon YYYY" (e.g., "Nov 2025") to match locale string if needed, 
        // but "Mon YYYY" from SQL should match "Nov 2025" format roughly. 
        // Let's ensure consistency. SQL "Mon YYYY" produces "Nov 2025".
        // JS toLocaleString with { month: 'short', year: 'numeric' } produces "Nov 2025".

        const salesMap = new Map(salesData.map((item) => [item.date, Number(item.amount)]));

        return allMonths.map((month) => ({
            date: month,
            amount: salesMap.get(month) || 0,
        }));
    }

    if (range === "last-5-years") {
        const currentYear = new Date().getFullYear();
        const allYears = Array.from({ length: 5 }, (_, i) => (currentYear - (4 - i)).toString());

        const salesMap = new Map(salesData.map((item) => [item.date, Number(item.amount)]));

        return allYears.map((year) => ({
            date: year,
            amount: salesMap.get(year) || 0,
        }));
    }

    if (range === "all") {
        const allMonths: string[] = [];
        const current = new Date(startDate);
        const end = new Date();

        // Ensure we start from the 1st of the month
        current.setDate(1);
        current.setHours(0, 0, 0, 0);

        while (current <= end) {
            allMonths.push(current.toLocaleString('default', { month: 'short', year: 'numeric' }));
            current.setMonth(current.getMonth() + 1);
        }

        const salesMap = new Map(salesData.map((item) => [item.date, Number(item.amount)]));

        return allMonths.map((month) => ({
            date: month,
            amount: salesMap.get(month) || 0,
        }));
    }

    return salesData.map((item) => ({
        date: item.date,
        amount: Number(item.amount) || 0,
    }));
}
