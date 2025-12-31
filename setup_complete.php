<?php
/**
 * HAMS Complete Database Setup Script
 * This script sets up the complete database schema and seeds product categories
 * Run this file via XAMPP (http://localhost/hams-agricultural-system/setup_complete.php)
 */

// Database configuration
$host = 'localhost';
$username = 'root';
$password = ''; // Default XAMPP MySQL password
$database = 'hams_agricultural_system';

echo "<h1>HAMS Agricultural System - Database Setup</h1>";
echo "<pre>";
echo "==============================================\n";
echo "HAMS Complete Database Setup\n";
echo "==============================================\n\n";

$conn = new mysqli($host, $username, $password);

if ($conn->connect_error) {
    die("Connection failed: " . $conn->connect_error . "\n");
}

echo "✓ Connected to MySQL server successfully\n\n";

// Create database if it doesn't exist
$create_db_sql = "CREATE DATABASE IF NOT EXISTS $database CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci";

if ($conn->query($create_db_sql) === TRUE) {
    echo "✓ Database '$database' created or already exists\n";
} else {
    die("Error creating database: " . $conn->error . "\n");
}

// Select the database
$conn->select_db($database);

echo "✓ Using database: $database\n\n";

// Read the schema file
$schema_file = 'hams_updated_database_schema.sql';
if (!file_exists($schema_file)) {
    die("Error: Schema file '$schema_file' not found!\n");
}

$schema_content = file_get_contents($schema_file);

// Remove comments and empty lines for better processing
$schema_content = preg_replace('/--.*$/m', '', $schema_content);
$schema_content = preg_replace('/\/\*[\s\S]*?\*\//', '', $schema_content);
$schema_content = preg_replace('/^\s*$/m', '', $schema_content);

$statements = array_filter(
    array_map('trim', explode(';', $schema_content)),
    function($stmt) {
        return !empty($stmt) && !preg_match('/^(USE|CREATE DATABASE)/i', $stmt);
    }
);

echo "==============================================\n";
echo "Executing Database Schema\n";
echo "==============================================\n\n";

$success_count = 0;
$error_count = 0;
$total_statements = count($statements);

foreach ($statements as $index => $statement) {
    if (empty(trim($statement))) continue;
    
    try {
        if ($conn->query($statement) === TRUE) {
            $success_count++;
            if (preg_match('/CREATE TABLE/i', $statement)) {
                $table_name = preg_match('/CREATE TABLE\s+(\w+)/i', $statement, $matches) ? $matches[1] : "table";
                echo "  ✓ Created table: $table_name\n";
            } elseif (preg_match('/CREATE PROCEDURE/i', $statement)) {
                echo "  ✓ Created stored procedure\n";
            } elseif (preg_match('/CREATE TRIGGER/i', $statement)) {
                echo "  ✓ Created trigger\n";
            } elseif (preg_match('/CREATE VIEW/i', $statement)) {
                $view_name = preg_match('/CREATE VIEW\s+(\w+)/i', $statement, $matches) ? $matches[1] : "view";
                echo "  ✓ Created view: $view_name\n";
            } elseif (preg_match('/INSERT INTO/i', $statement)) {
                $table_name = preg_match('/INSERT INTO\s+(\w+)/i', $statement, $matches) ? $matches[1] : "table";
                echo "  ✓ Inserted data into: $table_name\n";
            }
        } else {
            $error_count++;
            echo "  ✗ Error in statement: " . substr($statement, 0, 80) . "...\n";
            echo "     Error: " . $conn->error . "\n";
        }
    } catch (Exception $e) {
        $error_count++;
        echo "  ✗ Exception: " . $e->getMessage() . "\n";
    }
}

echo "\n==============================================\n";
echo "Seeding Product Categories\n";
echo "==============================================\n\n";

// Seed product categories
$product_categories = [
    ['name' => 'Fresh Vegetables', 'description' => 'Fresh vegetables directly from the farm', 'sort_order' => 1],
    ['name' => 'Fruits', 'description' => 'Fresh fruits and orchard produce', 'sort_order' => 2],
    ['name' => 'Rice & Grains', 'description' => 'Rice, grains, and cereal products', 'sort_order' => 3],
    ['name' => 'Spices & Herbs', 'description' => 'Traditional Sri Lankan spices and fresh herbs', 'sort_order' => 4],
    ['name' => 'Dairy Products', 'description' => 'Milk, cheese, and other dairy items', 'sort_order' => 5],
    ['name' => 'Poultry & Eggs', 'description' => 'Farm fresh eggs and poultry products', 'sort_order' => 6],
    ['name' => 'Fish & Seafood', 'description' => 'Fresh fish and seafood from local waters', 'sort_order' => 7],
    ['name' => 'Root Crops', 'description' => 'Potatoes, carrots, and other root vegetables', 'sort_order' => 8],
    ['name' => 'Leafy Greens', 'description' => 'Leafy vegetables and greens', 'sort_order' => 9],
    ['name' => 'Organic Products', 'description' => 'Certified organic produce', 'sort_order' => 10],
    ['name' => 'Processed Foods', 'description' => 'Processed and packaged food items', 'sort_order' => 11],
    ['name' => 'Beverages', 'description' => 'Traditional beverages and drinks', 'sort_order' => 12],
    ['name' => 'Other', 'description' => 'Other agricultural products', 'sort_order' => 13],
];

foreach ($product_categories as $category) {
    $check_sql = "SELECT id FROM product_categories WHERE name = '" . $conn->real_escape_string($category['name']) . "'";
    $check_result = $conn->query($check_sql);
    
    if ($check_result->num_rows === 0) {
        $insert_sql = "INSERT INTO product_categories (name, description, sort_order) VALUES (";
        $insert_sql .= "'" . $conn->real_escape_string($category['name']) . "', ";
        $insert_sql .= "'" . $conn->real_escape_string($category['description']) . "', ";
        $insert_sql .= $category['sort_order'] . ")";
        
        if ($conn->query($insert_sql) === TRUE) {
            echo "  ✓ Added category: {$category['name']}\n";
        } else {
            echo "  ✗ Failed to add category {$category['name']}: " . $conn->error . "\n";
            $error_count++;
        }
    } else {
        echo "  ✓ Category already exists: {$category['name']}\n";
    }
}

echo "\n==============================================\n";
echo "Verifying Setup\n";
echo "==============================================\n\n";

// Check core tables
$core_tables = [
    'users', 'grama_sewa_divisions', 'crop_categories', 
    'product_categories', 'id_counters', 'system_settings',
    'lands', 'crops', 'products', 'harvests'
];

$all_tables_exist = true;
foreach ($core_tables as $table) {
    $result = $conn->query("SHOW TABLES LIKE '$table'");
    if ($result->num_rows > 0) {
        echo "  ✓ Table '$table' exists\n";
    } else {
        echo "  ✗ Table '$table' missing\n";
        $all_tables_exist = false;
    }
}

echo "\n==============================================\n";
echo "Setup Summary\n";
echo "==============================================\n";
echo "Total statements executed: $success_count\n";
echo "Errors: $error_count\n";

if ($error_count === 0 && $all_tables_exist) {
    echo "\n🎉 Setup completed successfully!\n\n";
    
    echo "==============================================\n";
    echo "Next Steps:\n";
    echo "==============================================\n";
    echo "1. ✅ Database schema created\n";
    echo "2. ✅ Product categories seeded\n";
    echo "3. ✅ All core tables verified\n\n";
    
    echo "You can now:\n";
    echo "- Start your Next.js development server\n";
    echo "- Access the farmer dashboard at /farmer\n";
    echo "- Add products and test the marketplace\n\n";
    
    echo "==============================================\n";
    echo "Default Admin Credentials:\n";
    echo "==============================================\n";
    echo "Phone: +94770000000\n";
    echo "Password: password123\n";
    
} else {
    echo "\n⚠️ Setup completed with some errors.\n";
    echo "Please check the error messages above.\n";
}

echo "\n";
$conn->close();
echo "Database connection closed.\n";
echo "</pre>";
?>
