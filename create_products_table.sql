-- ============================================================================
-- HAMS Agricultural Management System
-- Products Table for Farmer Page
-- ============================================================================
-- This SQL creates the products table specifically for the farmer page
-- Compatible with MySQL/MariaDB
-- ============================================================================

-- Drop existing products table if needed (comment out for production)
-- DROP TABLE IF EXISTS products;

-- ============================================================================
-- PRODUCTS TABLE
-- ============================================================================
CREATE TABLE IF NOT EXISTS products (
    -- Primary identifiers
    id VARCHAR(36) PRIMARY KEY,
    farmer_id VARCHAR(36) NOT NULL,
    crop_id VARCHAR(36) DEFAULT NULL,
    harvest_id VARCHAR(36) DEFAULT NULL,
    category_id INT NOT NULL DEFAULT 1,
    
    -- Product information
    product_name VARCHAR(200) NOT NULL,
    variety VARCHAR(100) DEFAULT NULL,
    description TEXT DEFAULT NULL,
    
    -- Quality and pricing
    quality_grade ENUM('grade_a', 'grade_b', 'grade_c', 'premium', 'organic', 'standard') NOT NULL DEFAULT 'standard',
    unit VARCHAR(20) NOT NULL DEFAULT 'kg',
    unit_price_lkr DECIMAL(10,2) NOT NULL,
    
    -- Inventory
    stock_quantity DECIMAL(12,2) NOT NULL DEFAULT 0,
    stock_status ENUM('in_stock', 'limited_stock', 'out_of_stock', 'discontinued') NOT NULL DEFAULT 'in_stock',
    
    -- Dates and certification
    harvest_date DATE DEFAULT NULL,
    expiry_date DATE DEFAULT NULL,
    organic_certified BOOLEAN NOT NULL DEFAULT FALSE,
    
    -- Display and marketing
    featured BOOLEAN NOT NULL DEFAULT FALSE,
    image_url VARCHAR(500) DEFAULT NULL,  -- Single image URL for farmer page
    status ENUM('active', 'inactive', 'draft', 'archived') NOT NULL DEFAULT 'active',
    
    -- Analytics
    views_count INT NOT NULL DEFAULT 0,
    inquiries_count INT NOT NULL DEFAULT 0,
    sales_count INT NOT NULL DEFAULT 0,
    total_revenue_lkr DECIMAL(15,2) NOT NULL DEFAULT 0,
    
    -- Timestamps
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    -- Foreign keys
    FOREIGN KEY (farmer_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (crop_id) REFERENCES crops(id) ON DELETE SET NULL,
    FOREIGN KEY (harvest_id) REFERENCES harvests(id) ON DELETE SET NULL,
    FOREIGN KEY (category_id) REFERENCES product_categories(id),
    
    -- Indexes
    INDEX idx_farmer_id (farmer_id),
    INDEX idx_crop_id (crop_id),
    INDEX idx_harvest_id (harvest_id),
    INDEX idx_category (category_id),
    INDEX idx_quality_grade (quality_grade),
    INDEX idx_stock_status (stock_status),
    INDEX idx_featured (featured),
    INDEX idx_status (status),
    INDEX idx_organic (organic_certified),
    INDEX idx_harvest_date (harvest_date),
    INDEX idx_created_at (created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================================================
-- PRODUCT CATEGORIES TABLE (Required for products)
-- ============================================================================
CREATE TABLE IF NOT EXISTS product_categories (
    id INT PRIMARY KEY AUTO_INCREMENT,
    name VARCHAR(100) NOT NULL UNIQUE,
    description TEXT DEFAULT NULL,
    parent_category_id INT DEFAULT NULL,
    image_url VARCHAR(500) DEFAULT NULL,
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    sort_order INT NOT NULL DEFAULT 0,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (parent_category_id) REFERENCES product_categories(id),
    INDEX idx_parent (parent_category_id),
    INDEX idx_active (is_active),
    INDEX idx_sort (sort_order)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================================================
-- INSERT DEFAULT PRODUCT CATEGORIES
-- ============================================================================
INSERT INTO product_categories (name, description, sort_order) VALUES
('Fresh Vegetables', 'Fresh vegetables directly from the farm', 1),
('Fruits', 'Fresh fruits and orchard produce', 2),
('Rice & Grains', 'Rice, grains, and cereal products', 3),
('Spices & Herbs', 'Traditional Sri Lankan spices and fresh herbs', 4),
('Dairy Products', 'Milk, cheese, and other dairy items', 5),
('Poultry & Eggs', 'Farm fresh eggs and poultry products', 6),
('Fish & Seafood', 'Fresh fish and seafood from local waters', 7),
('Root Crops', 'Potatoes, carrots, and other root vegetables', 8),
('Leafy Greens', 'Leafy vegetables and greens', 9),
('Organic Products', 'Certified organic produce', 10),
('Processed Foods', 'Processed and packaged food items', 11),
('Beverages', 'Traditional beverages and drinks', 12),
('Other', 'Other agricultural products', 13);

-- ============================================================================
-- SAMPLE PRODUCTS FOR TESTING
-- ============================================================================
-- Note: Replace 'farmer-uuid-placeholder' with actual farmer UUIDs

INSERT INTO products (
    id,
    farmer_id,
    category_id,
    product_name,
    variety,
    description,
    quality_grade,
    unit,
    unit_price_lkr,
    stock_quantity,
    stock_status,
    harvest_date,
    organic_certified,
    featured,
    image_url,
    status
) VALUES
(
    UUID(),
    'farmer-uuid-placeholder',
    1,
    'Organic Red Rice',
    'Samba',
    'Premium organic red rice from local farms, rich in nutrients and flavor',
    'organic',
    'kg',
    250.00,
    100.00,
    'in_stock',
    '2024-12-15',
    TRUE,
    TRUE,
    'https://example.com/images/red-rice.jpg',
    'active'
),
(
    UUID(),
    'farmer-uuid-placeholder',
    2,
    'Fresh Mangoes',
    'Alphonso',
    'Sweet and juicy Alphonso mangoes, hand-picked from organic farms',
    'grade_a',
    'kg',
    350.00,
    50.00,
    'limited_stock',
    '2024-12-10',
    FALSE,
    TRUE,
    'https://example.com/images/mangoes.jpg',
    'active'
),
(
    UUID(),
    'farmer-uuid-placeholder',
    3,
    'White Kandy Rice',
    'Kekulu',
    'Traditional white rice variety, perfect for daily meals',
    'grade_b',
    'kg',
    180.00,
    500.00,
    'in_stock',
    '2024-12-01',
    FALSE,
    FALSE,
    'https://example.com/images/white-rice.jpg',
    'active'
),
(
    UUID(),
    'farmer-uuid-placeholder',
    4,
    'Ceylon Cinnamon',
    'Premium',
    'Authentic Ceylon cinnamon sticks, highly aromatic and pure',
    'premium',
    'kg',
    800.00,
    200.00,
    'in_stock',
    '2024-11-20',
    TRUE,
    TRUE,
    'https://example.com/images/cinnamon.jpg',
    'active'
),
(
    UUID(),
    'farmer-uuid-placeholder',
    1,
    'Fresh Carrots',
    'Local Variety',
    'Fresh organic carrots, crunchy and sweet',
    'grade_a',
    'kg',
    120.00,
    75.00,
    'in_stock',
    '2024-12-20',
    TRUE,
    FALSE,
    'https://example.com/images/carrots.jpg',
    'active'
);

-- ============================================================================
-- TRIGGER: Auto-update stock status based on quantity
-- ============================================================================
DELIMITER //

CREATE TRIGGER trg_auto_update_stock_status
BEFORE UPDATE ON products
FOR EACH ROW
BEGIN
    IF NEW.stock_quantity <= 0 THEN
        SET NEW.stock_status = 'out_of_stock';
    ELSEIF NEW.stock_quantity < 10 THEN
        SET NEW.stock_status = 'limited_stock';
    ELSE
        SET NEW.stock_status = 'in_stock';
    END IF;
END //

DELIMITER ;

-- ============================================================================
-- TRIGGER: Update analytics after sales
-- ============================================================================
DELIMITER //

CREATE TRIGGER trg_update_product_analytics
AFTER INSERT ON sales_transactions
FOR EACH ROW
BEGIN
    UPDATE products 
    SET stock_quantity = stock_quantity - NEW.quantity,
        sales_count = sales_count + 1,
        total_revenue_lkr = total_revenue_lkr + NEW.total_amount_lkr,
        updated_at = CURRENT_TIMESTAMP
    WHERE id = NEW.product_id;
END //

DELIMITER ;

-- ============================================================================
-- VIEW: Product details with farmer info for farmer page
-- ============================================================================
CREATE OR REPLACE VIEW v_farmer_products AS
SELECT 
    p.id,
    p.product_name AS productName,
    pc.name AS productCategory,
    p.variety,
    p.description,
    p.quality_grade AS qualityGrade,
    p.unit,
    p.unit_price_lkr AS unitPrice,
    p.stock_quantity AS quantity,
    p.stock_status AS stockStatus,
    p.harvest_date AS harvestDate,
    p.organic_certified AS organicCertified,
    p.featured,
    p.image_url AS imageUrl,
    p.status,
    p.views_count AS viewsCount,
    p.sales_count AS salesCount,
    p.total_revenue_lkr AS totalRevenue,
    p.created_at AS createdAt,
    p.updated_at AS updatedAt,
    u.full_name AS farmerName,
    u.farmer_id AS farmerDisplayId,
    u.phone AS farmerPhone
FROM products p
LEFT JOIN product_categories pc ON p.category_id = pc.id
LEFT JOIN users u ON p.farmer_id = u.id
WHERE p.status != 'archived'
ORDER BY p.created_at DESC;

-- ============================================================================
-- STORED PROCEDURE: Get farmer products with pagination
-- ============================================================================
DELIMITER //

CREATE PROCEDURE sp_get_farmer_products(
    IN p_farmer_id VARCHAR(36),
    IN p_page INT,
    IN p_limit INT
)
BEGIN
    SET @offset_val = (p_page - 1) * p_limit;
    
    SELECT 
        p.*,
        pc.name AS productCategory
    FROM products p
    LEFT JOIN product_categories pc ON p.category_id = pc.id
    WHERE p.farmer_id = p_farmer_id AND p.status != 'archived'
    ORDER BY p.created_at DESC
    LIMIT p_limit OFFSET @offset_val;
END //

-- Procedure: Get product statistics for farmer
CREATE PROCEDURE sp_get_product_stats(IN p_farmer_id VARCHAR(36))
BEGIN
    SELECT 
        COUNT(*) AS totalProducts,
        SUM(CASE WHEN stock_status = 'in_stock' THEN 1 ELSE 0 END) AS inStockCount,
        SUM(CASE WHEN stock_status = 'limited_stock' THEN 1 ELSE 0 END) AS limitedStockCount,
        SUM(CASE WHEN stock_status = 'out_of_stock' THEN 1 ELSE 0 END) AS outOfStockCount,
        SUM(CASE WHEN organic_certified = TRUE THEN 1 ELSE 0 END) AS organicCount,
        SUM(CASE WHEN featured = TRUE THEN 1 ELSE 0 END) AS featuredCount,
        SUM(views_count) AS totalViews,
        SUM(sales_count) AS totalSales,
        COALESCE(SUM(total_revenue_lkr), 0) AS totalRevenue,
        COALESCE(AVG(unit_price_lkr), 0) AS avgPrice
    FROM products 
    WHERE farmer_id = p_farmer_id;
END //

DELIMITER ;

-- ============================================================================
-- SAMPLE QUERIES FOR FARMER PAGE
-- ============================================================================

-- Get all products for a farmer:
-- SELECT * FROM v_farmer_products WHERE farmer_id = 'farmer-uuid';

-- Get product statistics:
-- CALL sp_get_product_stats('farmer-uuid');

-- Get paginated products:
-- CALL sp_get_farmer_products('farmer-uuid', 1, 10);

-- Update product stock:
-- UPDATE products SET stock_quantity = 50 WHERE id = 'product-uuid';

-- Add new product:
-- INSERT INTO products (id, farmer_id, category_id, product_name, quality_grade, unit, unit_price_lkr, stock_quantity, status)
-- VALUES (UUID(), 'farmer-uuid', 1, 'New Product', 'grade_a', 'kg', 100.00, 50, 'active');

-- Archive (soft delete) product:
-- UPDATE products SET status = 'archived' WHERE id = 'product-uuid';

-- ============================================================================
-- HOW TO USE THIS FILE
-- ============================================================================
-- 
-- 1. Make sure the database exists:
--    CREATE DATABASE hams_agricultural_system;
-- 
-- 2. Run this SQL file:
--    mysql -u root -p hams_agricultural_system < create_products_table.sql
-- 
-- 3. Or run via PHP setup:
--    Access: http://localhost/hams-agricultural-system/setup_complete.php
-- 
-- 4. For farmer page API, use the fields:
--    - productName, productCategory, variety, description
--    - qualityGrade (A, B, C, Organic), unit, unitPrice
--    - quantity, stockStatus, harvestDate, organicCertified
--    - featured, imageUrl, status, createdAt
-- 
-- ============================================================================
