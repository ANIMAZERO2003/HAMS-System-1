<?php
/**
 * HAMS Migration Script
 * Adds missing columns to existing tables
 */

// Database configuration
$host = 'localhost';
$username = 'root';
$password = '';
$database = 'hams_agricultural_system';

echo "HAMS Migration Script\n";
echo "======================\n";
echo "Connecting to MySQL...\n";

try {
    $conn = new mysqli($host, $username, $password, $database);
    
    if ($conn->connect_error) {
        die("Connection failed: " . $conn->connect_error . "\n");
    }
    
    echo "✓ Connected to MySQL server successfully\n\n";
    
    // Migration 1: Add image_url column to products table if it doesn't exist
    echo "Running Migration: Add image_url column to products table\n";
    echo "----------------------------------------------------------------\n";
    
    // Check if image_url column exists
    $checkColumn = $conn->query("SHOW COLUMNS FROM products LIKE 'image_url'");
    
    if ($checkColumn->num_rows === 0) {
        // Add the column
        $addColumnSql = "ALTER TABLE products ADD COLUMN image_url VARCHAR(500) DEFAULT NULL AFTER status";
        
        if ($conn->query($addColumnSql) === TRUE) {
            echo "✓ Added 'image_url' column to 'products' table successfully\n";
        } else {
            echo "✗ Failed to add 'image_url' column: " . $conn->error . "\n";
        }
    } else {
        echo "✓ 'image_url' column already exists in 'products' table\n";
    }
    
    // Migration 2: Add missing analytics columns if they don't exist
    echo "\nRunning Migration: Add analytics columns to products table\n";
    echo "----------------------------------------------------------------\n";
    
    $analyticsColumns = [
        'views_count' => 'INT NOT NULL DEFAULT 0',
        'inquiries_count' => 'INT NOT NULL DEFAULT 0',
        'sales_count' => 'INT NOT NULL DEFAULT 0',
        'total_revenue_lkr' => 'DECIMAL(15,2) NOT NULL DEFAULT 0'
    ];
    
    foreach ($analyticsColumns as $colName => $colDef) {
        $checkCol = $conn->query("SHOW COLUMNS FROM products LIKE '$colName'");
        
        if ($checkCol->num_rows === 0) {
            $addColSql = "ALTER TABLE products ADD COLUMN $colName $colDef";
            
            if ($conn->query($addColSql) === TRUE) {
                echo "✓ Added '$colName' column to 'products' table successfully\n";
            } else {
                echo "✗ Failed to add '$colName' column: " . $conn->error . "\n";
            }
        } else {
            echo "✓ '$colName' column already exists in 'products' table\n";
        }
    }
    
    // Verify the products table structure
    echo "\nVerifying products table structure:\n";
    echo "----------------------------------------------------------------\n";
    
    $result = $conn->query("DESCRIBE products");
    echo "Column Name            | Type                   | Null | Key | Default\n";
    echo "----------------------------------------------------------------\n";
    while ($row = $result->fetch_assoc()) {
        $field = str_pad($row['Field'], 20);
        $type = str_pad($row['Type'], 22);
        $null = str_pad($row['Null'], 4);
        $key = str_pad($row['Key'] ?: '', 3);
        $default = $row['Default'] ?? 'NULL';
        echo "$field | $type | $null | $key | $default\n";
    }
    
    echo "\n✅ Migration completed successfully!\n";
    echo "\nNote: If you still see errors about 'image_url', please:\n";
    echo "1. Run this migration script: http://localhost/hams-agricultural-system/migrate_products_table.php\n";
    echo "2. Or run the full database setup: http://localhost/hams-agricultural-system/setup_complete.php\n";
    
} catch (Exception $e) {
    die("Error: " . $e->getMessage() . "\n");
} finally {
    if (isset($conn)) {
        $conn->close();
        echo "\nDatabase connection closed.\n";
    }
}
?>
