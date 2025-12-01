import { pgTable, serial, text, timestamp, integer, decimal } from "drizzle-orm/pg-core";

export const categories = pgTable("categories", {
    id: serial("id").primaryKey(),
    name: text("name").notNull(),
    description: text("description"),
    createdAt: timestamp("created_at").defaultNow(),
});

export const brands = pgTable("brands", {
    id: serial("id").primaryKey(),
    name: text("name").notNull(),
    description: text("description"),
    createdAt: timestamp("created_at").defaultNow(),
});

export const products = pgTable("products", {
    id: serial("id").primaryKey(),
    name: text("name").notNull(),
    brandId: integer("brand_id").references(() => brands.id),
    productCode: text("product_code"),
    categoryId: integer("category_id").references(() => categories.id),
    price: decimal("price", { precision: 10, scale: 2 }).notNull(),
    stock: integer("stock").notNull().default(0),
    createdAt: timestamp("created_at").defaultNow(),
});

export const customers = pgTable("customers", {
    id: serial("id").primaryKey(),
    name: text("name").notNull(),
    email: text("email"),
    phone: text("phone"),
    address: text("address"),
    createdAt: timestamp("created_at").defaultNow(),
});

export const invoices = pgTable("invoices", {
    id: serial("id").primaryKey(),
    customerId: integer("customer_id").references(() => customers.id),
    date: timestamp("date").defaultNow(),
    totalAmount: decimal("total_amount", { precision: 10, scale: 2 }).notNull(),
    status: text("status").default("pending"), // pending, paid, cancelled
    createdAt: timestamp("created_at").defaultNow(),
});

export const invoiceItems = pgTable("invoice_items", {
    id: serial("id").primaryKey(),
    invoiceId: integer("invoice_id").references(() => invoices.id),
    productId: integer("product_id").references(() => products.id),
    quantity: integer("quantity").notNull(),
    priceAtSale: decimal("price_at_sale", { precision: 10, scale: 2 }).notNull(),
});
