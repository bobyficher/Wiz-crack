import { pgTable, serial, text, timestamp, integer, decimal, boolean } from "drizzle-orm/pg-core";

// ==================== MULTI-TENANT TABLES ====================

export const shops = pgTable("shops", {
    id: serial("id").primaryKey(),
    name: text("name").notNull(),
    userLimit: integer("user_limit").notNull().default(5),
    createdAt: timestamp("created_at").defaultNow(),
});

export const users = pgTable("users", {
    id: serial("id").primaryKey(),
    email: text("email").notNull().unique(),
    name: text("name").notNull(),
    hashedPassword: text("hashed_password").notNull(),
    shopId: integer("shop_id").notNull().references(() => shops.id, { onDelete: "cascade" }),
    role: text("role").notNull().default("user"), // "super_user" or "user"
    resetToken: text("reset_token"),
    resetTokenExpiry: timestamp("reset_token_expiry"),
    createdAt: timestamp("created_at").defaultNow(),
});

export const permissions = pgTable("permissions", {
    id: serial("id").primaryKey(),
    userId: integer("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
    resource: text("resource").notNull(), // "products", "categories", "customers", "invoices", "billing", "dashboard"
    canAdd: boolean("can_add").notNull().default(false),
    canEdit: boolean("can_edit").notNull().default(false),
    canDelete: boolean("can_delete").notNull().default(false),
    canView: boolean("can_view").notNull().default(true),
});

// ==================== EXISTING TABLES (UPDATED) ====================

export const categories = pgTable("categories", {
    id: serial("id").primaryKey(),
    shopId: integer("shop_id").references(() => shops.id, { onDelete: "cascade" }),
    name: text("name").notNull(),
    description: text("description"),
    createdAt: timestamp("created_at").defaultNow(),
});

export const brands = pgTable("brands", {
    id: serial("id").primaryKey(),
    shopId: integer("shop_id").references(() => shops.id, { onDelete: "cascade" }),
    name: text("name").notNull(),
    description: text("description"),
    createdAt: timestamp("created_at").defaultNow(),
});

export const products = pgTable("products", {
    id: serial("id").primaryKey(),
    shopId: integer("shop_id").references(() => shops.id, { onDelete: "cascade" }),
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
    shopId: integer("shop_id").references(() => shops.id, { onDelete: "cascade" }),
    name: text("name").notNull(),
    email: text("email"),
    phone: text("phone"),
    address: text("address"),
    createdAt: timestamp("created_at").defaultNow(),
});

export const invoices = pgTable("invoices", {
    id: serial("id").primaryKey(),
    shopId: integer("shop_id").references(() => shops.id, { onDelete: "cascade" }),
    customerId: integer("customer_id").references(() => customers.id),
    createdBy: integer("created_by").references(() => users.id),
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
