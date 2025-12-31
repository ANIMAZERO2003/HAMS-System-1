<?php
/**
 * Migration Script: Add image_url column to products table
 * Run this file in browser: http://localhost/hams-agricultural-system/migrate_image_url.php
 */

$host = 'localhost';
$user = 'root';
$pass = '';
$dbname = 'hams_agricultural_system';

try {
    $conn = new mysqli($host, $user, $pass, $dbname);
    
    if ($conn->connect_error) {
        die("Connection failed: " . $conn->connect_error);
    }
    
    echo "Connected successfully<br><br>";
    
    // Add image_url column if not exists
    $sql = "ALTER TABLE products ADD COLUMN IF NOT EXISTS image_url VARCHAR(500) DEFAULT NULL";
    if ($conn->query($sql) === TRUE) {
        echo "✓ Added image_url column successfully<br>";
    } else {
        echo "✗ Error adding image_url: " . $conn->error . "<br>";
    }
    
    // Add other missing columns
    $columns = [
        'views_count' => 'INT NOT NULL DEFAULT 0',
        'inquiries_count' => 'INT NOT NULL DEFAULT 0',
        'sales_count' => 'INT NOT NULL DEFAULT 0',
        'total_revenue_lkr' => 'DECIMAL(15,2) NOT NULL DEFAULT 0'
    ];
    
    foreach ($columns as $col => $type) {
        $sql = "ALTER TABLE products ADD COLUMN IF NOT EXISTS $col $type";
        if ($conn->query($sql) === TRUE) {
            echo "✓ Added $col column successfully<br>";
        } else {
            echo "✗ Error adding $col: " . $conn->error . "<br>";
        }
    }
    
    echo "<br>Migration complete!";
    
    $conn->close();
    
} catch (Exception $e) {
    die("Error: " . $e->getMessage());
}
?>
