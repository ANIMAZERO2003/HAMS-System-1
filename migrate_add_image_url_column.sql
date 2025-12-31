-- Migration: Add image_url column to products table
-- Fixes: "unknown column 'image_url' in 'field list'" error

ALTER TABLE products ADD COLUMN IF NOT EXISTS image_url VARCHAR(500) DEFAULT NULL;

-- Also add any other missing columns that might cause issues
ALTER TABLE products ADD COLUMN IF NOT EXISTS views_count INT NOT NULL DEFAULT 0;
ALTER TABLE products ADD COLUMN IF NOT EXISTS inquiries_count INT NOT NULL DEFAULT 0;
ALTER TABLE products ADD COLUMN IF NOT EXISTS sales_count INT NOT NULL DEFAULT 0;
ALTER TABLE products ADD COLUMN IF NOT EXISTS total_revenue_lkr DECIMAL(15,2) NOT NULL DEFAULT 0;
