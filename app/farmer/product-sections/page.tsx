"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Textarea } from "@/components/ui/textarea"
import {
  Leaf,
  LayoutDashboard,
  MapPin,
  ShoppingCart,
  Settings,
  FileText,
  Plus,
  Menu,
  User,
  CheckCircle,
  Edit,
  Droplets,
  Sun,
  DollarSign,
  Package,
  TrendingUp,
  HelpCircle,
  RefreshCw,
  Trash2,
  ExternalLink,
  Image as ImageIcon,
  FolderOpen,
  ArrowLeft,
  Star,
} from "lucide-react"
import { useRouter } from "next/navigation"
import { toast } from "sonner"

interface ProductSection {
  id: string
  name: string
  description: string
  sectionType: string
  displayOrder: number
  backgroundImageUrl: string
  icon: string
  isActive: boolean
  isHeroSection: boolean
  categoryId: number
  qualityGrade: string
  organicCertified: boolean
  minPriceLkr: number
  maxPriceLkr: number
  includedProducts: string
  itemsPerRow: number
  maxItems: number
  showPrices: boolean
  showStock: boolean
  startDate: string
  endDate: string
  createdBy: string
  createdAt: string
  updatedAt: string
  products?: any[]
}

interface Product {
  id: string
  productName: string
  variety: string
  unitPrice: number
  stockQuantity: number
  imageUrl: string
  categoryName: string
}

export default function ProductSectionsPage() {
  const [currentUser, setCurrentUser] = useState<any>(null)
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [successMessage, setSuccessMessage] = useState("")

  // Modal states
  const [showAddSection, setShowAddSection] = useState(false)
  const [showEditSection, setShowEditSection] = useState(false)
  const [showAddProduct, setShowAddProduct] = useState(false)
  const [selectedSection, setSelectedSection] = useState<ProductSection | null>(null)

  // Data states
  const [sections, setSections] = useState<ProductSection[]>([])
  const [products, setProducts] = useState<Product[]>([])
  const [isLoading, setIsLoading] = useState(false)

  // Form states
  const [sectionForm, setSectionForm] = useState({
    name: "",
    description: "",
    sectionType: "custom",
    displayOrder: 0,
    backgroundImageUrl: "",
    icon: "",
    isActive: true,
    isHeroSection: false,
    categoryId: "",
    qualityGrade: "",
    organicCertified: false,
    minPriceLkr: "",
    maxPriceLkr: "",
    itemsPerRow: 4,
    maxItems: 20,
    showPrices: true,
    showStock: true,
    startDate: "",
    endDate: "",
  })

  const [productToAdd, setProductToAdd] = useState({
    productId: "",
    customTitle: "",
    customDescription: "",
    isHighlighted: false,
    discountPercentage: 0,
  })

  const router = useRouter()

  useEffect(() => {
    checkAuth()
  }, [])

  useEffect(() => {
    if (currentUser?.id) {
      loadSections()
      loadProducts()
    }
  }, [currentUser?.id])

  const checkAuth = () => {
    const user = JSON.parse(localStorage.getItem("hams_user") || "{}")
    if (!user.fullName || !user.phone || user.role !== "farmer") {
      router.push("/")
      return
    }
    setCurrentUser(user)
  }

  const loadSections = async () => {
    setIsLoading(true)
    try {
      const response = await fetch(`/api/farmer/product-sections`)
      const data = await response.json()

      if (data.success) {
        setSections(data.data || [])
      }
    } catch (error) {
      console.error('Error loading sections:', error)
      toast.error("Failed to load product sections")
    } finally {
      setIsLoading(false)
    }
  }

  const loadProducts = async () => {
    try {
      const response = await fetch(`/api/farmer/products?farmerId=${currentUser.id}`)
      const data = await response.json()

      if (data.success) {
        setProducts(data.data || [])
      }
    } catch (error) {
      console.error('Error loading products:', error)
    }
  }

  const loadSectionProducts = async (section: ProductSection) => {
    try {
      const response = await fetch(`/api/farmer/product-sections?sectionId=${section.id}&includeProducts=true`)
      const data = await response.json()

      if (data.success && data.data.length > 0) {
        const updatedSection = data.data[0]
        setSections(sections.map(s => s.id === section.id ? updatedSection : s))
        setSelectedSection(updatedSection)
      }
    } catch (error) {
      console.error('Error loading section products:', error)
    }
  }

  const showSuccess = (message: string, isError = false) => {
    if (isError) {
      toast.error(message)
    } else {
      toast.success(message)
    }
    setSuccessMessage(message)
    setTimeout(() => setSuccessMessage(""), 3000)
  }

  const handleAddSection = async (e: React.FormEvent) => {
    e.preventDefault()

    try {
      const sectionData = {
        name: sectionForm.name,
        description: sectionForm.description,
        sectionType: sectionForm.sectionType,
        displayOrder: sectionForm.displayOrder,
        backgroundImageUrl: sectionForm.backgroundImageUrl || null,
        icon: sectionForm.icon || null,
        isActive: sectionForm.isActive,
        isHeroSection: sectionForm.isHeroSection,
        categoryId: sectionForm.categoryId ? parseInt(sectionForm.categoryId) : null,
        qualityGrade: sectionForm.qualityGrade || null,
        organicCertified: sectionForm.organicCertified,
        minPriceLkr: sectionForm.minPriceLkr ? parseFloat(sectionForm.minPriceLkr) : null,
        maxPriceLkr: sectionForm.maxPriceLkr ? parseFloat(sectionForm.maxPriceLkr) : null,
        itemsPerRow: sectionForm.itemsPerRow,
        maxItems: sectionForm.maxItems,
        showPrices: sectionForm.showPrices,
        showStock: sectionForm.showStock,
        startDate: sectionForm.startDate || null,
        endDate: sectionForm.endDate || null,
        createdBy: currentUser.id,
      }

      const response = await fetch('/api/farmer/product-sections', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(sectionData)
      })

      const result = await response.json()

      if (result.success) {
        await loadSections()
        setShowAddSection(false)
        resetSectionForm()
        showSuccess("Product section created successfully!")
      } else {
        showSuccess("Error creating section: " + result.error, true)
      }
    } catch (error: any) {
      console.error('Error creating section:', error)
      showSuccess("Error creating section: " + (error?.message || 'Unknown error'), true)
    }
  }

  const handleUpdateSection = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!selectedSection) return

    try {
      const sectionData = {
        id: selectedSection.id,
        name: sectionForm.name,
        description: sectionForm.description,
        sectionType: sectionForm.sectionType,
        displayOrder: sectionForm.displayOrder,
        backgroundImageUrl: sectionForm.backgroundImageUrl || null,
        icon: sectionForm.icon || null,
        isActive: sectionForm.isActive,
        isHeroSection: sectionForm.isHeroSection,
        categoryId: sectionForm.categoryId ? parseInt(sectionForm.categoryId) : null,
        qualityGrade: sectionForm.qualityGrade || null,
        organicCertified: sectionForm.organicCertified,
        minPriceLkr: sectionForm.minPriceLkr ? parseFloat(sectionForm.minPriceLkr) : null,
        maxPriceLkr: sectionForm.maxPriceLkr ? parseFloat(sectionForm.maxPriceLkr) : null,
        itemsPerRow: sectionForm.itemsPerRow,
        maxItems: sectionForm.maxItems,
        showPrices: sectionForm.showPrices,
        showStock: sectionForm.showStock,
        startDate: sectionForm.startDate || null,
        endDate: sectionForm.endDate || null,
      }

      const response = await fetch('/api/farmer/product-sections', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(sectionData)
      })

      const result = await response.json()

      if (result.success) {
        await loadSections()
        setShowEditSection(false)
        resetSectionForm()
        showSuccess("Product section updated successfully!")
      } else {
        showSuccess("Error updating section: " + result.error, true)
      }
    } catch (error: any) {
      console.error('Error updating section:', error)
      showSuccess("Error updating section: " + (error?.message || 'Unknown error'), true)
    }
  }

  const handleDeleteSection = async (sectionId: string) => {
    if (!confirm("Are you sure you want to delete this section? This will also remove all products from this section.")) {
      return
    }

    try {
      const response = await fetch(`/api/farmer/product-sections?sectionId=${sectionId}`, {
        method: 'DELETE'
      })

      const result = await response.json()

      if (result.success) {
        await loadSections()
        showSuccess("Product section deleted successfully!")
      } else {
        showSuccess("Error deleting section: " + result.error, true)
      }
    } catch (error: any) {
      console.error('Error deleting section:', error)
      showSuccess("Error deleting section: " + (error?.message || 'Unknown error'), true)
    }
  }

  const handleAddProductToSection = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!selectedSection) return

    try {
      const itemData = {
        sectionId: selectedSection.id,
        productId: productToAdd.productId,
        customTitle: productToAdd.customTitle || null,
        customDescription: productToAdd.customDescription || null,
        isHighlighted: productToAdd.isHighlighted,
        discountPercentage: productToAdd.discountPercentage,
      }

      const response = await fetch('/api/farmer/product-section-items', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(itemData)
      })

      const result = await response.json()

      if (result.success) {
        await loadSectionProducts(selectedSection)
        setShowAddProduct(false)
        setProductToAdd({
          productId: "",
          customTitle: "",
          customDescription: "",
          isHighlighted: false,
          discountPercentage: 0,
        })
        showSuccess("Product added to section and is now visible in marketplace!")
      } else {
        showSuccess("Error adding product: " + result.error, true)
      }
    } catch (error: any) {
      console.error('Error adding product to section:', error)
      showSuccess("Error adding product: " + (error?.message || 'Unknown error'), true)
    }
  }

  const handleRemoveProductFromSection = async (itemId: string) => {
    if (!confirm("Are you sure you want to remove this product from the section?")) {
      return
    }

    try {
      const response = await fetch(`/api/farmer/product-section-items?itemId=${itemId}`, {
        method: 'DELETE'
      })

      const result = await response.json()

      if (result.success) {
        await loadSectionProducts(selectedSection!)
        showSuccess("Product removed from section successfully!")
      } else {
        showSuccess("Error removing product: " + result.error, true)
      }
    } catch (error: any) {
      console.error('Error removing product:', error)
      showSuccess("Error removing product: " + (error?.message || 'Unknown error'), true)
    }
  }

  const resetSectionForm = () => {
    setSectionForm({
      name: "",
      description: "",
      sectionType: "custom",
      displayOrder: 0,
      backgroundImageUrl: "",
      icon: "",
      isActive: true,
      isHeroSection: false,
      categoryId: "",
      qualityGrade: "",
      organicCertified: false,
      minPriceLkr: "",
      maxPriceLkr: "",
      itemsPerRow: 4,
      maxItems: 20,
      showPrices: true,
      showStock: true,
      startDate: "",
      endDate: "",
    })
    setSelectedSection(null)
  }

  const openEditSection = (section: ProductSection) => {
    setSelectedSection(section)
    setSectionForm({
      name: section.name,
      description: section.description || "",
      sectionType: section.sectionType,
      displayOrder: section.displayOrder,
      backgroundImageUrl: section.backgroundImageUrl || "",
      icon: section.icon || "",
      isActive: section.isActive,
      isHeroSection: section.isHeroSection,
      categoryId: section.categoryId?.toString() || "",
      qualityGrade: section.qualityGrade || "",
      organicCertified: section.organicCertified || false,
      minPriceLkr: section.minPriceLkr?.toString() || "",
      maxPriceLkr: section.maxPriceLkr?.toString() || "",
      itemsPerRow: section.itemsPerRow,
      maxItems: section.maxItems,
      showPrices: section.showPrices,
      showStock: section.showStock,
      startDate: section.startDate || "",
      endDate: section.endDate || "",
    })
    setShowEditSection(true)
  }

  const openSectionDetail = (section: ProductSection) => {
    loadSectionProducts(section)
  }

  const logout = () => {
    localStorage.removeItem("hams_user")
    router.push("/")
  }

  const getSectionTypeLabel = (type: string) => {
    const labels: { [key: string]: string } = {
      featured: 'Featured',
      category: 'Category',
      seasonal: 'Seasonal',
      promotion: 'Promotion',
      new_arrivals: 'New Arrivals',
      best_sellers: 'Best Sellers',
      organic: 'Organic',
      custom: 'Custom',
    }
    return labels[type] || type
  }

  return (
    <div className="bg-gray-50 min-h-screen">
      {/* Success Message */}
      {successMessage && (
        <div className="fixed top-4 right-4 bg-green-500 text-white px-6 py-3 rounded-lg shadow-lg z-50 flex items-center">
          <CheckCircle className="h-5 w-5 mr-2" />
          <span>{successMessage}</span>
        </div>
      )}

      {/* Sidebar */}
      <div
        className={`fixed inset-y-0 left-0 z-40 w-64 bg-white shadow-lg transform ${sidebarOpen ? "translate-x-0" : "-translate-x-full"} lg:translate-x-0 transition-transform duration-200`}
      >
        <div className="flex items-center justify-center h-16 border-b">
          <Leaf className="h-8 w-8 text-green-600 mr-2" />
          <span className="text-xl font-bold">HAMS Farmer</span>
        </div>
        <nav className="mt-8">
          <button
            onClick={() => router.push('/farmer')}
            className="w-full flex items-center px-6 py-3 text-left hover:bg-green-50 hover:text-green-600 text-gray-700"
          >
            <LayoutDashboard className="h-5 w-5 mr-3" />
            Dashboard
          </button>

          <button
            onClick={() => router.push('/farmer/product-sections')}
            className="w-full flex items-center px-6 py-3 text-left bg-green-600 text-white"
          >
            <FolderOpen className="h-5 w-5 mr-3" />
            Product Sections
          </button>

          <button
            onClick={() => router.push('/farmer')}
            className="w-full flex items-center px-6 py-3 text-left hover:bg-green-50 hover:text-green-600 text-gray-700"
          >
            <Package className="h-5 w-5 mr-3" />
            My Products
          </button>

          <button
            onClick={() => router.push('/marketplace')}
            className="w-full flex items-center px-6 py-3 text-left hover:bg-green-50 hover:text-green-600 text-gray-700"
          >
            <ShoppingCart className="h-5 w-5 mr-3" />
            Marketplace
          </button>
        </nav>
      </div>

      {/* Main Content */}
      <div className="lg:ml-64">
        {/* Top Navigation */}
        <header className="bg-white shadow-sm border-b">
          <div className="flex items-center justify-between px-6 py-4">
            <div className="flex items-center">
              <Button variant="ghost" size="sm" className="lg:hidden mr-4" onClick={() => setSidebarOpen(!sidebarOpen)}>
                <Menu className="h-6 w-6" />
              </Button>
              <h1 className="text-2xl font-bold text-gray-900">Product Sections</h1>
            </div>
            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-2">
                <div className="h-8 w-8 bg-green-100 rounded-full flex items-center justify-center">
                  <User className="h-4 w-4 text-green-600" />
                </div>
                <span className="text-sm font-medium">{currentUser?.fullName || "Farmer User"}</span>
                <Button variant="ghost" size="sm" onClick={logout} className="text-red-600 hover:text-red-800">
                  Logout
                </Button>
              </div>
            </div>
          </div>
        </header>

        {/* Content */}
        <div className="p-6">
          {/* Header Actions */}
          <div className="flex justify-between items-center mb-6">
            <Button variant="outline" onClick={() => router.push('/farmer')}>
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back to Dashboard
            </Button>
            <Button onClick={() => { resetSectionForm(); setShowAddSection(true); }}>
              <Plus className="h-4 w-4 mr-2" />
              Create New Section
            </Button>
          </div>

          {/* Product Sections Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {sections.map((section) => (
              <Card key={section.id} className="hover:shadow-lg transition-shadow cursor-pointer" onClick={() => openSectionDetail(section)}>
                <CardContent className="p-6">
                  <div className="flex justify-between items-start mb-4">
                    <div>
                      <h3 className="text-lg font-semibold">{section.name}</h3>
                      <p className="text-sm text-gray-600">{getSectionTypeLabel(section.sectionType)}</p>
                    </div>
                    <span className={`px-2 py-1 text-xs font-medium rounded ${section.isActive ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'}`}>
                      {section.isActive ? 'Active' : 'Inactive'}
                    </span>
                  </div>

                  {section.description && (
                    <p className="text-sm text-gray-600 mb-4 line-clamp-2">{section.description}</p>
                  )}

                  <div className="flex items-center justify-between text-sm text-gray-500 mb-4">
                    <span>{section.products?.length || 0} products</span>
                    {section.isHeroSection && (
                      <span className="flex items-center text-yellow-600">
                        <Star className="h-4 w-4 mr-1" />
                        Hero
                      </span>
                    )}
                  </div>

                  <div className="flex space-x-2">
                    <Button
                      variant="outline"
                      size="sm"
                      className="flex-1 bg-transparent"
                      onClick={(e) => { e.stopPropagation(); openEditSection(section); }}
                    >
                      <Edit className="h-4 w-4 mr-1" />
                      Edit
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      className="flex-1 bg-transparent text-red-600 hover:text-red-800"
                      onClick={(e) => { e.stopPropagation(); handleDeleteSection(section.id); }}
                    >
                      <Trash2 className="h-4 w-4 mr-1" />
                      Delete
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}

            {sections.length === 0 && !isLoading && (
              <div className="col-span-full text-center py-12">
                <FolderOpen className="h-16 w-16 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-semibold mb-2">No product sections yet</h3>
                <p className="text-gray-600 mb-4">Create sections to organize your products for the marketplace.</p>
                <Button onClick={() => { resetSectionForm(); setShowAddSection(true); }}>
                  <Plus className="h-4 w-4 mr-2" />
                  Create First Section
                </Button>
              </div>
            )}

            {isLoading && (
              <div className="col-span-full text-center py-12">
                <RefreshCw className="h-8 w-8 text-gray-400 animate-spin mx-auto mb-4" />
                <p className="text-gray-600">Loading sections...</p>
              </div>
            )}
          </div>

          {/* Selected Section Detail */}
          {selectedSection && (
            <div className="mt-8">
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-xl font-bold">{selectedSection.name} - Products</h2>
                <Button onClick={() => setShowAddProduct(true)}>
                  <Plus className="h-4 w-4 mr-2" />
                  Add Product
                </Button>
              </div>

              {selectedSection.products && selectedSection.products.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                  {selectedSection.products.map((item: any) => (
                    <Card key={item.sectionItemId || item.productId} className="hover:shadow-lg transition-shadow">
                      <CardContent className="p-4">
                        {item.imageUrl && (
                          <img
                            src={item.imageUrl}
                            alt={item.productName}
                            className="w-full h-32 object-cover rounded-lg mb-4"
                          />
                        )}
                        <h4 className="font-semibold">{item.customTitle || item.productName}</h4>
                        <p className="text-sm text-gray-600">{item.categoryName}</p>
                        <div className="flex justify-between items-center mt-2">
                          <span className="text-sm font-medium">Rs. {item.unitPriceLkr?.toLocaleString() || item.unitPrice?.toLocaleString()}/{item.unit}</span>
                          {item.isHighlighted && (
                            <span className="px-2 py-1 bg-yellow-100 text-yellow-800 text-xs rounded">Featured</span>
                          )}
                        </div>
                        <Button
                          variant="outline"
                          size="sm"
                          className="w-full mt-3 text-red-600 hover:text-red-800"
                          onClick={() => handleRemoveProductFromSection(item.sectionItemId)}
                        >
                          Remove
                        </Button>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              ) : (
                <div className="text-center py-12 bg-gray-50 rounded-lg">
                  <Package className="h-16 w-16 text-gray-400 mx-auto mb-4" />
                  <h3 className="text-lg font-semibold mb-2">No products in this section</h3>
                  <p className="text-gray-600 mb-4">Add products to this section to display them together.</p>
                  <Button onClick={() => setShowAddProduct(true)}>
                    <Plus className="h-4 w-4 mr-2" />
                    Add Product
                  </Button>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Add Section Modal */}
      <Dialog open={showAddSection} onOpenChange={setShowAddSection}>
        <DialogContent className="sm:max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Create Product Section</DialogTitle>
            <DialogDescription>Create a new section to organize your products</DialogDescription>
          </DialogHeader>

          <form onSubmit={handleAddSection} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="md:col-span-2">
                <Label htmlFor="sectionName">Section Name *</Label>
                <Input
                  id="sectionName"
                  value={sectionForm.name}
                  onChange={(e) => setSectionForm({ ...sectionForm, name: e.target.value })}
                  placeholder="e.g., Fresh Vegetables, Organic Selection"
                  required
                />
              </div>

              <div className="md:col-span-2">
                <Label htmlFor="sectionDescription">Description</Label>
                <Textarea
                  id="sectionDescription"
                  rows={3}
                  value={sectionForm.description}
                  onChange={(e) => setSectionForm({ ...sectionForm, description: e.target.value })}
                  placeholder="Describe this section..."
                />
              </div>

              <div>
                <Label htmlFor="sectionType">Section Type</Label>
                <Select
                  value={sectionForm.sectionType}
                  onValueChange={(value) => setSectionForm({ ...sectionForm, sectionType: value })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="featured">Featured</SelectItem>
                    <SelectItem value="category">Category</SelectItem>
                    <SelectItem value="seasonal">Seasonal</SelectItem>
                    <SelectItem value="promotion">Promotion</SelectItem>
                    <SelectItem value="new_arrivals">New Arrivals</SelectItem>
                    <SelectItem value="best_sellers">Best Sellers</SelectItem>
                    <SelectItem value="organic">Organic</SelectItem>
                    <SelectItem value="custom">Custom</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label htmlFor="displayOrder">Display Order</Label>
                <Input
                  id="displayOrder"
                  type="number"
                  value={sectionForm.displayOrder}
                  onChange={(e) => setSectionForm({ ...sectionForm, displayOrder: parseInt(e.target.value) })}
                />
              </div>

              <div>
                <Label htmlFor="itemsPerRow">Items Per Row</Label>
                <Input
                  id="itemsPerRow"
                  type="number"
                  value={sectionForm.itemsPerRow}
                  onChange={(e) => setSectionForm({ ...sectionForm, itemsPerRow: parseInt(e.target.value) })}
                />
              </div>

              <div>
                <Label htmlFor="maxItems">Max Items</Label>
                <Input
                  id="maxItems"
                  type="number"
                  value={sectionForm.maxItems}
                  onChange={(e) => setSectionForm({ ...sectionForm, maxItems: parseInt(e.target.value) })}
                />
              </div>

              <div>
                <Label htmlFor="minPrice">Min Price (LKR)</Label>
                <Input
                  id="minPrice"
                  type="number"
                  step="0.01"
                  value={sectionForm.minPriceLkr}
                  onChange={(e) => setSectionForm({ ...sectionForm, minPriceLkr: e.target.value })}
                  placeholder="0.00"
                />
              </div>

              <div>
                <Label htmlFor="maxPrice">Max Price (LKR)</Label>
                <Input
                  id="maxPrice"
                  type="number"
                  step="0.01"
                  value={sectionForm.maxPriceLkr}
                  onChange={(e) => setSectionForm({ ...sectionForm, maxPriceLkr: e.target.value })}
                  placeholder="0.00"
                />
              </div>

              <div>
                <Label htmlFor="startDate">Start Date</Label>
                <Input
                  id="startDate"
                  type="date"
                  value={sectionForm.startDate}
                  onChange={(e) => setSectionForm({ ...sectionForm, startDate: e.target.value })}
                />
              </div>

              <div>
                <Label htmlFor="endDate">End Date</Label>
                <Input
                  id="endDate"
                  type="date"
                  value={sectionForm.endDate}
                  onChange={(e) => setSectionForm({ ...sectionForm, endDate: e.target.value })}
                />
              </div>

              <div className="md:col-span-2">
                <Label className="flex items-center space-x-2">
                  <input
                    type="checkbox"
                    checked={sectionForm.isActive}
                    onChange={(e) => setSectionForm({ ...sectionForm, isActive: e.target.checked })}
                  />
                  <span>Active</span>
                </Label>
              </div>

              <div className="md:col-span-2">
                <Label className="flex items-center space-x-2">
                  <input
                    type="checkbox"
                    checked={sectionForm.isHeroSection}
                    onChange={(e) => setSectionForm({ ...sectionForm, isHeroSection: e.target.checked })}
                  />
                  <span>Hero Section (featured on homepage)</span>
                </Label>
              </div>
            </div>

            <div className="flex justify-end space-x-4">
              <Button type="button" variant="outline" onClick={() => setShowAddSection(false)}>
                Cancel
              </Button>
              <Button type="submit">Create Section</Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      {/* Edit Section Modal */}
      <Dialog open={showEditSection} onOpenChange={setShowEditSection}>
        <DialogContent className="sm:max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Edit Product Section</DialogTitle>
            <DialogDescription>Update section details</DialogDescription>
          </DialogHeader>

          <form onSubmit={handleUpdateSection} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="md:col-span-2">
                <Label htmlFor="editSectionName">Section Name *</Label>
                <Input
                  id="editSectionName"
                  value={sectionForm.name}
                  onChange={(e) => setSectionForm({ ...sectionForm, name: e.target.value })}
                  required
                />
              </div>

              <div className="md:col-span-2">
                <Label htmlFor="editSectionDescription">Description</Label>
                <Textarea
                  id="editSectionDescription"
                  rows={3}
                  value={sectionForm.description}
                  onChange={(e) => setSectionForm({ ...sectionForm, description: e.target.value })}
                />
              </div>

              <div>
                <Label htmlFor="editSectionType">Section Type</Label>
                <Select
                  value={sectionForm.sectionType}
                  onValueChange={(value) => setSectionForm({ ...sectionForm, sectionType: value })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="featured">Featured</SelectItem>
                    <SelectItem value="category">Category</SelectItem>
                    <SelectItem value="seasonal">Seasonal</SelectItem>
                    <SelectItem value="promotion">Promotion</SelectItem>
                    <SelectItem value="new_arrivals">New Arrivals</SelectItem>
                    <SelectItem value="best_sellers">Best Sellers</SelectItem>
                    <SelectItem value="organic">Organic</SelectItem>
                    <SelectItem value="custom">Custom</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label htmlFor="editDisplayOrder">Display Order</Label>
                <Input
                  id="editDisplayOrder"
                  type="number"
                  value={sectionForm.displayOrder}
                  onChange={(e) => setSectionForm({ ...sectionForm, displayOrder: parseInt(e.target.value) })}
                />
              </div>

              <div>
                <Label htmlFor="editItemsPerRow">Items Per Row</Label>
                <Input
                  id="editItemsPerRow"
                  type="number"
                  value={sectionForm.itemsPerRow}
                  onChange={(e) => setSectionForm({ ...sectionForm, itemsPerRow: parseInt(e.target.value) })}
                />
              </div>

              <div>
                <Label htmlFor="editMaxItems">Max Items</Label>
                <Input
                  id="editMaxItems"
                  type="number"
                  value={sectionForm.maxItems}
                  onChange={(e) => setSectionForm({ ...sectionForm, maxItems: parseInt(e.target.value) })}
                />
              </div>

              <div className="md:col-span-2">
                <Label className="flex items-center space-x-2">
                  <input
                    type="checkbox"
                    checked={sectionForm.isActive}
                    onChange={(e) => setSectionForm({ ...sectionForm, isActive: e.target.checked })}
                  />
                  <span>Active</span>
                </Label>
              </div>

              <div className="md:col-span-2">
                <Label className="flex items-center space-x-2">
                  <input
                    type="checkbox"
                    checked={sectionForm.isHeroSection}
                    onChange={(e) => setSectionForm({ ...sectionForm, isHeroSection: e.target.checked })}
                  />
                  <span>Hero Section</span>
                </Label>
              </div>
            </div>

            <div className="flex justify-end space-x-4">
              <Button type="button" variant="outline" onClick={() => { setShowEditSection(false); resetSectionForm(); }}>
                Cancel
              </Button>
              <Button type="submit">Save Changes</Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      {/* Add Product to Section Modal */}
      <Dialog open={showAddProduct} onOpenChange={setShowAddProduct}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>Add Product to Section</DialogTitle>
            <DialogDescription>Select a product to add to "{selectedSection?.name}"</DialogDescription>
          </DialogHeader>

          <form onSubmit={handleAddProductToSection} className="space-y-4">
            <div>
              <Label htmlFor="productSelect">Select Product</Label>
              <Select
                value={productToAdd.productId}
                onValueChange={(value) => setProductToAdd({ ...productToAdd, productId: value })}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Choose a product" />
                </SelectTrigger>
                <SelectContent>
                  {products.length === 0 ? (
                    <SelectItem value="" disabled>No products available. Add products first.</SelectItem>
                  ) : (
                    products.map((product) => (
                      <SelectItem key={product.id} value={product.id}>
                        {product.productName} - Rs. {product.unitPrice?.toLocaleString()}
                      </SelectItem>
                    ))
                  )}
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label htmlFor="customTitle">Custom Title (Optional)</Label>
              <Input
                id="customTitle"
                value={productToAdd.customTitle}
                onChange={(e) => setProductToAdd({ ...productToAdd, customTitle: e.target.value })}
                placeholder="Override product name in section"
              />
            </div>

            <div>
              <Label htmlFor="customDescription">Custom Description (Optional)</Label>
              <Textarea
                id="customDescription"
                rows={2}
                value={productToAdd.customDescription}
                onChange={(e) => setProductToAdd({ ...productToAdd, customDescription: e.target.value })}
                placeholder="Add custom description"
              />
            </div>

            <div>
              <Label htmlFor="discountPercentage">Discount Percentage</Label>
              <Input
                id="discountPercentage"
                type="number"
                step="0.01"
                value={productToAdd.discountPercentage}
                onChange={(e) => setProductToAdd({ ...productToAdd, discountPercentage: parseFloat(e.target.value) })}
              />
            </div>

            <div>
              <Label className="flex items-center space-x-2">
                <input
                  type="checkbox"
                  checked={productToAdd.isHighlighted}
                  onChange={(e) => setProductToAdd({ ...productToAdd, isHighlighted: e.target.checked })}
                />
                <span>Highlight this product</span>
              </Label>
            </div>

            <div className="flex justify-end space-x-4">
              <Button type="button" variant="outline" onClick={() => setShowAddProduct(false)}>
                Cancel
              </Button>
              <Button type="submit" disabled={!productToAdd.productId}>
                Add Product
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  )
}
