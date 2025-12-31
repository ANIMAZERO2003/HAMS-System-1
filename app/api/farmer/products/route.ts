import { NextRequest, NextResponse } from 'next/server'
import { query } from '@/lib/database'

// GET - Fetch products for a farmer
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const farmerId = searchParams.get('farmerId')

    if (!farmerId) {
      return NextResponse.json(
        { error: 'Farmer ID is required' },
        { status: 400 }
      )
    }

    const sql = `
      SELECT 
        p.id,
        p.product_name as productName,
        pc.name as productCategory,
        p.variety,
        p.description,
        p.quality_grade as qualityGrade,
        p.unit,
        p.unit_price_lkr as unitPrice,
        p.stock_quantity as quantity,
        p.stock_status as stockStatus,
        p.harvest_date as harvestDate,
        p.organic_certified as organicCertified,
        p.featured,
        p.image_urls as imageUrls,
        p.status,
        p.created_at as createdAt,
        p.updated_at as updatedAt
      FROM products p
      LEFT JOIN product_categories pc ON p.category_id = pc.id
      WHERE p.farmer_id = ? AND p.status != 'archived'
      ORDER BY p.created_at DESC
    `

    const products = await query(sql, [farmerId]) as any[]

    return NextResponse.json({
      success: true,
      data: products || []
    })

  } catch (error: any) {
    console.error('Error fetching farmer products:', error)
    const errorMessage = error?.message || error?.toString() || 'Database query failed'
    return NextResponse.json(
      { error: 'Failed to fetch products: ' + errorMessage },
      { status: 500 }
    )
  }
}

// POST - Add a new product
export async function POST(request: NextRequest) {
  try {
    const productData = await request.json()

    // Handle both snake_case (frontend) and camelCase (expected) field names
    const farmerId = productData.farmerId || productData.farmer_id
    const productName = productData.productName || productData.product_name
    
    // Validate required fields
    if (!farmerId || !productName) {
      return NextResponse.json(
        { error: 'Missing required product data (farmerId, productName)' },
        { status: 400 }
      )
    }
    
    // Get category ID for the product - try to find by name, or use default
    let categoryId = 1 // Default to first category
    if (productData.productCategory) {
      const categoryResult = await query(
        'SELECT id FROM product_categories WHERE LOWER(name) = LOWER(?) LIMIT 1',
        [productData.productCategory]
      ) as any[]
      
      if (categoryResult && categoryResult.length > 0) {
        categoryId = categoryResult[0].id
      }
    } else {
      // Try to find "Fresh Vegetables" as default
      const defaultCategory = await query(
        'SELECT id FROM product_categories WHERE LOWER(name) = LOWER(?) LIMIT 1',
        ['Fresh Vegetables']
      ) as any[]
      
      if (defaultCategory && defaultCategory.length > 0) {
        categoryId = defaultCategory[0].id
      }
    }

    // Get harvest info if harvestId is provided
    let harvestId = null
    let harvestDate = null
    let harvestQuantity = 0
    if (productData.harvestId || productData.harvest_id) {
      const harvestIdValue = productData.harvestId || productData.harvest_id
      try {
        const harvestResult = await query(
          'SELECT id, harvest_date, total_yield_kg FROM harvests WHERE id = ? AND farmer_id = ?',
          [harvestIdValue, farmerId]
        ) as any[]
        
        if (harvestResult && harvestResult.length > 0) {
          harvestId = harvestResult[0].id
          harvestDate = harvestResult[0].harvest_date
          harvestQuantity = parseFloat(harvestResult[0].total_yield_kg) || 0
        }
      } catch (harvestError) {
        console.warn('Harvest lookup failed, continuing without harvest linkage:', harvestError)
        // Continue without harvest - don't fail the whole operation
        harvestId = null
      }
    }

    // Convert quantity to kg if different unit
    let stockQuantity = parseFloat(productData.quantity) || 0
    if (productData.unit === 'tons') {
      stockQuantity = stockQuantity * 1000 // Convert tons to kg
    } else if (productData.unit === 'bags') {
      stockQuantity = stockQuantity * 25 // Assume 25kg per bag
    } else if (productData.unit === 'pounds') {
      stockQuantity = stockQuantity * 0.453592 // Convert pounds to kg
    }

    // If linked to a harvest, reduce the harvest quantity
    if (harvestId && stockQuantity > 0) {
      try {
        const harvestCheck = await query(
          'SELECT id, total_yield_kg FROM harvests WHERE id = ?',
          [harvestId]
        ) as any[]
        
        if (harvestCheck && harvestCheck.length > 0) {
          const currentHarvestQty = parseFloat(harvestCheck[0].total_yield_kg) || 0
          const newHarvestQty = Math.max(0, currentHarvestQty - stockQuantity)
          
          await query(
            'UPDATE harvests SET total_yield_kg = ?, updated_at = NOW() WHERE id = ?',
            [newHarvestQty, harvestId]
          )
          console.log(`Updated harvest ${harvestId} quantity: ${currentHarvestQty} -> ${newHarvestQty} kg (reduced by ${stockQuantity} kg)`)
        }
      } catch (harvestUpdateError) {
        console.warn('Could not update harvest quantity:', harvestUpdateError)
        // Continue without updating harvest - don't fail the whole operation
      }
    }

    // Generate quality grade value for enum
    let qualityGrade = 'standard'
    const qg = (productData.qualityGrade || 'A').toLowerCase()
    if (qg === 'a' || qg === 'grade a' || qg === 'premium') {
      qualityGrade = 'grade_a'
    } else if (qg === 'b' || qg === 'grade b') {
      qualityGrade = 'grade_b'
    } else if (qg === 'c' || qg === 'grade c') {
      qualityGrade = 'grade_c'
    } else if (qg === 'organic') {
      qualityGrade = 'organic'
    }

    // Set stock status based on quantity
    let stockStatus = 'in_stock'
    if (stockQuantity <= 0) {
      stockStatus = 'out_of_stock'
    } else if (stockQuantity < 10) {
      stockStatus = 'limited_stock'
    }

    // Handle image URLs as JSON array
    let imageUrlsValue = '[]'
    if (productData.imageUrls) {
      imageUrlsValue = typeof productData.imageUrls === 'string' 
        ? productData.imageUrls 
        : JSON.stringify(productData.imageUrls)
    } else if (productData.image_urls) {
      imageUrlsValue = typeof productData.image_urls === 'string'
        ? productData.image_urls
        : JSON.stringify(productData.image_urls)
    } else if (productData.imageUrl || productData.image_url) {
      // Single image URL - wrap in JSON array
      imageUrlsValue = JSON.stringify([productData.imageUrl || productData.image_url])
    }

    // Insert the product
    const insertSql = `
      INSERT INTO products (
        id, farmer_id, crop_id, harvest_id, category_id, product_name, variety, description,
        quality_grade, unit, unit_price_lkr, stock_quantity, stock_status,
        harvest_date, organic_certified, featured, status, image_urls, created_at, updated_at
      ) VALUES (
        UUID(), ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, FALSE, 'active', ?, NOW(), NOW()
      )
    `

    const params = [
      farmerId,
      productData.cropId || productData.crop_id || null,
      harvestId,
      categoryId,
      productName,
      productData.variety || productData.variety || null,
      productData.description || productData.description || null,
      qualityGrade,
      productData.unit || productData.unit || 'kg',
      productData.unitPrice || productData.unit_price,
      stockQuantity,
      stockStatus,
      harvestDate || productData.harvestDate || productData.harvest_date || null,
      productData.organicCertified || productData.organic_certified || false,
      imageUrlsValue
    ]

    const result = await query(insertSql, params)

    if (!result) {
      return NextResponse.json(
        { error: 'Failed to create product record' },
        { status: 500 }
      )
    }

    // Get the created product record with farmer info for marketplace
    const createdProduct = await query(
      `SELECT p.*, pc.name as productCategory, u.full_name as farmerName, gsd.division_number as gsdLocation
       FROM products p
       LEFT JOIN product_categories pc ON p.category_id = pc.id
       JOIN users u ON p.farmer_id = u.id
       LEFT JOIN grama_sewa_divisions gsd ON u.grama_sewa_division_id = gsd.id
       WHERE p.id = (SELECT id FROM products WHERE farmer_id = ? ORDER BY created_at DESC LIMIT 1)`,
      [farmerId]
    ) as any[]

    // Create notification for marketplace update
    try {
      await query(
        `INSERT INTO notifications (id, user_id, type, title, message, is_read, created_at)
         VALUES (UUID(), NULL, 'marketplace_update', 'New Product Added', 
         CONCAT('New product "', ?, '" is now available in the marketplace'), FALSE, NOW())`,
        [productName]
      )
    } catch (notifError) {
      console.warn('Notification creation failed:', notifError)
    }

    return NextResponse.json({
      success: true,
      message: 'Product added successfully and published to marketplace',
      data: createdProduct?.[0] || null
    })

  } catch (error: any) {
    console.error('Error creating product:', error)
    const errorMessage = error?.message || error?.toString() || 'Unknown error'
    return NextResponse.json(
      { error: 'Failed to create product: ' + errorMessage },
      { status: 500 }
    )
  }
}

// DELETE - Delete a product
export async function DELETE(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const productId = searchParams.get('productId')
    const farmerId = searchParams.get('farmerId')

    if (!productId || !farmerId) {
      return NextResponse.json(
        { error: 'Product ID and Farmer ID are required' },
        { status: 400 }
      )
    }

    // Check if product exists and belongs to the farmer
    const existingProduct = await query(
      'SELECT id, stock_quantity FROM products WHERE id = ? AND farmer_id = ?',
      [productId, farmerId]
    ) as any[]

    if (!existingProduct || existingProduct.length === 0) {
      return NextResponse.json(
        { error: 'Product not found' },
        { status: 404 }
      )
    }

    // Soft delete by archiving
    await query(
      "UPDATE products SET status = 'archived', updated_at = NOW() WHERE id = ?",
      [productId]
    )

    return NextResponse.json({
      success: true,
      message: 'Product deleted successfully'
    })

  } catch (error: any) {
    console.error('Error deleting product:', error)
    const errorMessage = error?.message || error?.toString() || 'Database operation failed'
    return NextResponse.json(
      { error: 'Failed to delete product: ' + errorMessage },
      { status: 500 }
    )
  }
}
