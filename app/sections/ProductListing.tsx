'use client'

import { useState, useMemo } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Checkbox } from '@/components/ui/checkbox'
import { Label } from '@/components/ui/label'
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger, SheetDescription } from '@/components/ui/sheet'
import { Slider } from '@/components/ui/slider'
import { FiSearch, FiFilter, FiShoppingCart, FiPlus, FiMinus, FiGrid, FiList } from 'react-icons/fi'

interface CartItem {
  id: string
  name: string
  brand: string
  price: number
  originalPrice?: number
  quantity: number
  category: string
  weight: string
}

interface Product {
  id: string
  name: string
  brand: string
  price: number
  originalPrice?: number
  category: string
  weight: string
  color: string
}

interface ProductListingProps {
  products: Product[]
  onAddToCart: (product: CartItem) => void
  cart: CartItem[]
  sampleMode: boolean
}

const allCategories = ['All', 'Fruits', 'Vegetables', 'Dairy', 'Snacks', 'Beverages', 'Bakery', 'Staples', 'Frozen', 'Personal Care']
const allBrands = ['Amul', 'Tata', 'Fortune', 'MTR', 'Haldirams', 'Britannia', 'Nestle', 'Patanjali', 'Dabur']

export default function ProductListing({ products, onAddToCart, cart, sampleMode }: ProductListingProps) {
  const [search, setSearch] = useState('')
  const [selectedCategory, setSelectedCategory] = useState('All')
  const [selectedBrands, setSelectedBrands] = useState<string[]>([])
  const [sortBy, setSortBy] = useState('relevance')
  const [priceRange, setPriceRange] = useState([0, 1000])
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid')
  const [quantities, setQuantities] = useState<Record<string, number>>({})

  const filteredProducts = useMemo(() => {
    let filtered = [...products]
    if (search.trim()) {
      const q = search.toLowerCase()
      filtered = filtered.filter(p => p.name.toLowerCase().includes(q) || p.brand.toLowerCase().includes(q) || p.category.toLowerCase().includes(q))
    }
    if (selectedCategory !== 'All') {
      filtered = filtered.filter(p => p.category === selectedCategory)
    }
    if (selectedBrands.length > 0) {
      filtered = filtered.filter(p => selectedBrands.includes(p.brand))
    }
    filtered = filtered.filter(p => p.price >= priceRange[0] && p.price <= priceRange[1])
    if (sortBy === 'price-low') filtered.sort((a, b) => a.price - b.price)
    if (sortBy === 'price-high') filtered.sort((a, b) => b.price - a.price)
    if (sortBy === 'name') filtered.sort((a, b) => a.name.localeCompare(b.name))
    return filtered
  }, [products, search, selectedCategory, selectedBrands, sortBy, priceRange])

  const getCartQty = (id: string) => {
    const item = cart.find(c => c.id === id)
    return item?.quantity ?? 0
  }

  const handleToggleBrand = (brand: string) => {
    setSelectedBrands(prev => prev.includes(brand) ? prev.filter(b => b !== brand) : [...prev, brand])
  }

  const handleAddItem = (product: Product) => {
    const qty = quantities[product.id] ?? 1
    onAddToCart({ ...product, quantity: qty })
    setQuantities(prev => ({ ...prev, [product.id]: 1 }))
  }

  const adjustQty = (id: string, delta: number) => {
    setQuantities(prev => {
      const current = prev[id] ?? 1
      const next = Math.max(1, current + delta)
      return { ...prev, [id]: next }
    })
  }

  return (
    <div className="space-y-4 pb-24 md:pb-6">
      {/* Sticky Search */}
      <div className="sticky top-0 z-20 backdrop-blur-md bg-background/90 py-3 -mx-4 px-4 md:-mx-0 md:px-0">
        <div className="flex gap-2">
          <div className="relative flex-1">
            <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input placeholder="Search groceries..." value={search} onChange={e => setSearch(e.target.value)} className="pl-9" />
          </div>
          <Sheet>
            <SheetTrigger asChild>
              <Button variant="outline" size="icon" className="shrink-0">
                <FiFilter className="w-4 h-4" />
              </Button>
            </SheetTrigger>
            <SheetContent>
              <SheetHeader>
                <SheetTitle>Filters</SheetTitle>
                <SheetDescription>Refine your product search</SheetDescription>
              </SheetHeader>
              <div className="space-y-6 mt-6">
                <div>
                  <Label className="text-sm font-medium mb-2 block">Price Range</Label>
                  <Slider value={priceRange} onValueChange={setPriceRange} min={0} max={1000} step={10} className="mt-2" />
                  <div className="flex justify-between text-xs text-muted-foreground mt-1">
                    <span>&#8377;{priceRange[0]}</span>
                    <span>&#8377;{priceRange[1]}</span>
                  </div>
                </div>
                <div>
                  <Label className="text-sm font-medium mb-2 block">Brands</Label>
                  <div className="space-y-2">
                    {allBrands.map(brand => (
                      <div key={brand} className="flex items-center gap-2">
                        <Checkbox id={`brand-${brand}`} checked={selectedBrands.includes(brand)} onCheckedChange={() => handleToggleBrand(brand)} />
                        <Label htmlFor={`brand-${brand}`} className="text-sm">{brand}</Label>
                      </div>
                    ))}
                  </div>
                </div>
                <Button variant="outline" size="sm" onClick={() => { setSelectedBrands([]); setPriceRange([0, 1000]) }}>
                  Clear Filters
                </Button>
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </div>

      {/* Category Pills + Sort */}
      <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-hide">
          {allCategories.map(cat => (
            <button key={cat} onClick={() => setSelectedCategory(cat)} className={`whitespace-nowrap px-3 py-1.5 rounded-full text-xs font-medium transition-all ${selectedCategory === cat ? 'bg-primary text-white shadow-sm' : 'bg-white/75 backdrop-blur-sm border border-white/20 text-foreground hover:bg-muted'}`}>
              {cat}
            </button>
          ))}
        </div>
        <div className="flex gap-2 items-center">
          <Select value={sortBy} onValueChange={setSortBy}>
            <SelectTrigger className="w-36 h-8 text-xs">
              <SelectValue placeholder="Sort by" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="relevance">Relevance</SelectItem>
              <SelectItem value="price-low">Price: Low to High</SelectItem>
              <SelectItem value="price-high">Price: High to Low</SelectItem>
              <SelectItem value="name">Name A-Z</SelectItem>
            </SelectContent>
          </Select>
          <div className="flex border rounded-lg overflow-hidden">
            <button onClick={() => setViewMode('grid')} className={`p-1.5 ${viewMode === 'grid' ? 'bg-primary text-white' : 'bg-white text-muted-foreground'}`}>
              <FiGrid className="w-3.5 h-3.5" />
            </button>
            <button onClick={() => setViewMode('list')} className={`p-1.5 ${viewMode === 'list' ? 'bg-primary text-white' : 'bg-white text-muted-foreground'}`}>
              <FiList className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* Results count */}
      <p className="text-xs text-muted-foreground">{filteredProducts.length} products found</p>

      {/* Product Grid */}
      {filteredProducts.length === 0 ? (
        <div className="text-center py-16">
          <FiSearch className="w-12 h-12 mx-auto text-muted-foreground/30 mb-3" />
          <p className="text-sm font-medium text-muted-foreground">No products found</p>
          <p className="text-xs text-muted-foreground mt-1">Try adjusting your filters or search term</p>
        </div>
      ) : viewMode === 'grid' ? (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
          {filteredProducts.map(product => {
            const cartQty = getCartQty(product.id)
            return (
              <div key={product.id} className="backdrop-blur-md bg-white/75 border border-white/20 rounded-xl shadow-sm p-3 flex flex-col group hover:shadow-md transition-shadow">
                {product.originalPrice && (
                  <Badge className="absolute text-[10px] bg-destructive text-destructive-foreground px-1.5 self-start mb-1">
                    {Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)}% OFF
                  </Badge>
                )}
                <div className={`w-full h-28 rounded-lg mb-2 flex items-center justify-center text-3xl font-bold text-white ${product.color}`}>
                  {product.name.charAt(0)}
                </div>
                <p className="text-[10px] text-muted-foreground uppercase tracking-wider">{product.brand}</p>
                <p className="text-sm font-medium truncate mt-0.5">{product.name}</p>
                <p className="text-xs text-muted-foreground">{product.weight}</p>
                <div className="flex items-center gap-2 mt-1">
                  <span className="text-sm font-semibold text-primary">&#8377;{product.price}</span>
                  {product.originalPrice && <span className="text-xs text-muted-foreground line-through">&#8377;{product.originalPrice}</span>}
                </div>
                {cartQty > 0 && <Badge variant="secondary" className="mt-1 text-[10px] w-fit">{cartQty} in cart</Badge>}
                <div className="mt-auto pt-2 flex items-center gap-1">
                  <div className="flex items-center border rounded-md">
                    <button onClick={() => adjustQty(product.id, -1)} className="p-1 hover:bg-muted"><FiMinus className="w-3 h-3" /></button>
                    <span className="px-2 text-xs font-medium">{quantities[product.id] ?? 1}</span>
                    <button onClick={() => adjustQty(product.id, 1)} className="p-1 hover:bg-muted"><FiPlus className="w-3 h-3" /></button>
                  </div>
                  <Button size="sm" className="flex-1 h-7 text-xs bg-primary text-white hover:bg-primary/90" onClick={() => handleAddItem(product)}>
                    <FiShoppingCart className="w-3 h-3 mr-1" /> Add
                  </Button>
                </div>
              </div>
            )
          })}
        </div>
      ) : (
        <div className="space-y-2">
          {filteredProducts.map(product => (
            <div key={product.id} className="backdrop-blur-md bg-white/75 border border-white/20 rounded-xl shadow-sm p-3 flex gap-3 items-center hover:shadow-md transition-shadow">
              <div className={`w-16 h-16 rounded-lg flex items-center justify-center text-xl font-bold text-white shrink-0 ${product.color}`}>
                {product.name.charAt(0)}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium truncate">{product.name}</p>
                <p className="text-xs text-muted-foreground">{product.brand} | {product.weight}</p>
                <div className="flex items-center gap-2 mt-0.5">
                  <span className="text-sm font-semibold text-primary">&#8377;{product.price}</span>
                  {product.originalPrice && <span className="text-xs text-muted-foreground line-through">&#8377;{product.originalPrice}</span>}
                </div>
              </div>
              <Button size="sm" className="h-8 text-xs bg-primary text-white shrink-0" onClick={() => handleAddItem(product)}>
                <FiPlus className="w-3 h-3 mr-1" /> Add
              </Button>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
