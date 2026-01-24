-- Safe migration script for Phase 1
-- This preserves existing data by creating a default shop first

-- Step 1: Create new tables
CREATE TABLE IF NOT EXISTS "shops" (
  "id" serial PRIMARY KEY NOT NULL,
  "name" text NOT NULL,
  "user_limit" integer DEFAULT 5 NOT NULL,
  "created_at" timestamp DEFAULT now()
);

CREATE TABLE IF NOT EXISTS "users" (
  "id" serial PRIMARY KEY NOT NULL,
  "email" text NOT NULL UNIQUE,
  "name" text NOT NULL,
  "hashed_password" text NOT NULL,
  "shop_id" integer NOT NULL REFERENCES "shops"("id") ON DELETE CASCADE,
  "role" text DEFAULT 'user' NOT NULL,
  "reset_token" text,
  "reset_token_expiry" timestamp,
  "created_at" timestamp DEFAULT now()
);

CREATE TABLE IF NOT EXISTS "permissions" (
  "id" serial PRIMARY KEY NOT NULL,
  "user_id" integer NOT NULL REFERENCES "users"("id") ON DELETE CASCADE,
  "resource" text NOT NULL,
  "can_add" boolean DEFAULT false NOT NULL,
  "can_edit" boolean DEFAULT false NOT NULL,
  "can_delete" boolean DEFAULT false NOT NULL,
  "can_view" boolean DEFAULT true NOT NULL
);

-- Step 2: Create default shop for existing data
INSERT INTO "shops" ("name", "user_limit") 
VALUES ('Default Shop', 5)
ON CONFLICT DO NOTHING;

-- Step 3: Add shop_id columns (nullable first)
ALTER TABLE "categories" ADD COLUMN IF NOT EXISTS "shop_id" integer;
ALTER TABLE "brands" ADD COLUMN IF NOT EXISTS "shop_id" integer;
ALTER TABLE "products" ADD COLUMN IF NOT EXISTS "shop_id" integer;
ALTER TABLE "customers" ADD COLUMN IF NOT EXISTS "shop_id" integer;
ALTER TABLE "invoices" ADD COLUMN IF NOT EXISTS "shop_id" integer;
ALTER TABLE "invoices" ADD COLUMN IF NOT EXISTS "created_by" integer;

-- Step 4: Assign existing data to default shop
UPDATE "categories" SET "shop_id" = 1 WHERE "shop_id" IS NULL;
UPDATE "brands" SET "shop_id" = 1 WHERE "shop_id" IS NULL;
UPDATE "products" SET "shop_id" = 1 WHERE "shop_id" IS NULL;
UPDATE "customers" SET "shop_id" = 1 WHERE "shop_id" IS NULL;
UPDATE "invoices" SET "shop_id" = 1 WHERE "shop_id" IS NULL;

-- Step 5: Add foreign key constraints and make NOT NULL
ALTER TABLE "categories" 
  ALTER COLUMN "shop_id" SET NOT NULL,
  ADD CONSTRAINT "categories_shop_id_fk" FOREIGN KEY ("shop_id") REFERENCES "shops"("id") ON DELETE CASCADE;

ALTER TABLE "brands"
  ALTER COLUMN "shop_id" SET NOT NULL,
  ADD CONSTRAINT "brands_shop_id_fk" FOREIGN KEY ("shop_id") REFERENCES "shops"("id") ON DELETE CASCADE;

ALTER TABLE "products"
  ALTER COLUMN "shop_id" SET NOT NULL,
  ADD CONSTRAINT "products_shop_id_fk" FOREIGN KEY ("shop_id") REFERENCES "shops"("id") ON DELETE CASCADE;

ALTER TABLE "customers"
  ALTER COLUMN "shop_id" SET NOT NULL,
  ADD CONSTRAINT "customers_shop_id_fk" FOREIGN KEY ("shop_id") REFERENCES "shops"("id") ON DELETE CASCADE;

ALTER TABLE "invoices"
  ALTER COLUMN "shop_id" SET NOT NULL,
  ADD CONSTRAINT "invoices_shop_id_fk" FOREIGN KEY ("shop_id") REFERENCES "shops"("id") ON DELETE CASCADE,
  ADD CONSTRAINT "invoices_created_by_fk" FOREIGN KEY ("created_by") REFERENCES "users"("id");
