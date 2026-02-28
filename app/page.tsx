'use client'

import React, { useState, useCallback, useEffect } from 'react'
import { Badge } from '@/components/ui/badge'
import { Switch } from '@/components/ui/switch'
import { Label } from '@/components/ui/label'
import { FiHome, FiShoppingCart, FiPackage, FiTruck, FiBarChart2, FiSearch } from 'react-icons/fi'
import CustomerHomepage from './sections/CustomerHomepage'
import ProductListing from './sections/ProductListing'
import CartCheckout from './sections/CartCheckout'
import OrderTracking from './sections/OrderTracking'
import AdminDashboard from './sections/AdminDashboard'
import DeliveryPartner from './sections/DeliveryPartner'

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

interface Order {
  id: string
  items: CartItem[]
  total: number
  status: string
  address: string
  paymentMethod: string
  createdAt: string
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

const MOCK_PRODUCTS: Product[] = [
  { id: '1', name: 'Aashirvaad Atta', brand: 'Aashirvaad', price: 310, originalPrice: 380, category: 'Staples', weight: '5kg', color: 'bg-amber-500' },
  { id: '2', name: 'Amul Taaza Milk', brand: 'Amul', price: 29, category: 'Dairy', weight: '500ml', color: 'bg-sky-500' },
  { id: '3', name: 'Fortune Sunlite Oil', brand: 'Fortune', price: 185, originalPrice: 210, category: 'Staples', weight: '1L', color: 'bg-yellow-500' },
  { id: '4', name: 'Tata Tea Gold', brand: 'Tata', price: 280, category: 'Beverages', weight: '500g', color: 'bg-orange-600' },
  { id: '5', name: 'Haldirams Aloo Bhujia', brand: 'Haldirams', price: 95, originalPrice: 120, category: 'Snacks', weight: '200g', color: 'bg-red-500' },
  { id: '6', name: 'MTR Sambar Powder', brand: 'MTR', price: 78, category: 'Staples', weight: '200g', color: 'bg-rose-600' },
  { id: '7', name: 'Britannia Good Day', brand: 'Britannia', price: 35, category: 'Snacks', weight: '150g', color: 'bg-indigo-500' },
  { id: '8', name: 'Dabur Honey', brand: 'Dabur', price: 245, originalPrice: 299, category: 'Staples', weight: '500g', color: 'bg-amber-600' },
  { id: '9', name: 'Nestle Maggi Noodles', brand: 'Nestle', price: 56, category: 'Snacks', weight: '4-pack', color: 'bg-yellow-600' },
  { id: '10', name: 'Patanjali Desi Ghee', brand: 'Patanjali', price: 480, originalPrice: 550, category: 'Dairy', weight: '500ml', color: 'bg-emerald-600' },
  { id: '11', name: 'Tropicana Orange Juice', brand: 'Tropicana', price: 110, category: 'Beverages', weight: '1L', color: 'bg-orange-500' },
  { id: '12', name: 'Amul Butter', brand: 'Amul', price: 56, category: 'Dairy', weight: '100g', color: 'bg-yellow-400' },
  { id: '13', name: 'India Gate Basmati Rice', brand: 'India Gate', price: 399, originalPrice: 460, category: 'Staples', weight: '5kg', color: 'bg-emerald-500' },
  { id: '14', name: 'Tata Salt', brand: 'Tata', price: 24, category: 'Staples', weight: '1kg', color: 'bg-blue-600' },
  { id: '15', name: 'Vim Dishwash Liquid', brand: 'Vim', price: 119, category: 'Personal Care', weight: '500ml', color: 'bg-green-500' },
  { id: '16', name: 'Dove Soap Bar', brand: 'Dove', price: 62, category: 'Personal Care', weight: '100g', color: 'bg-teal-400' },
  { id: '17', name: 'Shimla Apple', brand: 'Fresh', price: 180, category: 'Fruits', weight: '1kg', color: 'bg-red-600' },
  { id: '18', name: 'Farm Fresh Tomato', brand: 'Fresh', price: 40, category: 'Vegetables', weight: '500g', color: 'bg-red-500' },
  { id: '19', name: 'Fresh Spinach', brand: 'Fresh', price: 30, category: 'Vegetables', weight: '250g', color: 'bg-green-600' },
  { id: '20', name: 'Amul Ice Cream Vanilla', brand: 'Amul', price: 120, category: 'Frozen', weight: '500ml', color: 'bg-pink-400' },
]

const AGENT_IDS = {
  customer: '69a31e83ca382aad35aa3fa5',
  admin: '69a31e83bb8cd9ab719844c0',
  delivery: '69a31e8470705338bbd66d73',
}

const AGENTS_INFO = [
  { id: AGENT_IDS.customer, name: 'Customer Assistant', purpose: 'Product recommendations & search help' },
  { id: AGENT_IDS.admin, name: 'Admin Insights', purpose: 'Inventory analytics & business intelligence' },
  { id: AGENT_IDS.delivery, name: 'Delivery Assistant', purpose: 'Route optimization & delivery guidance' },
]

class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  { hasError: boolean; error: string }
> {
  constructor(props: { children: React.ReactNode }) {
    super(props)
    this.state = { hasError: false, error: '' }
  }
  static getDerivedStateFromError(error: Error) {
    return { hasError: true, error: error.message }
  }
  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-background text-foreground">
          <div className="text-center p-8 max-w-md">
            <h2 className="text-xl font-semibold mb-2">Something went wrong</h2>
            <p className="text-muted-foreground mb-4 text-sm">{this.state.error}</p>
            <button onClick={() => this.setState({ hasError: false, error: '' })} className="px-4 py-2 bg-primary text-primary-foreground rounded-md text-sm">
              Try again
            </button>
          </div>
        </div>
      )
    }
    return this.props.children
  }
}

const navItems = [
  { key: 'home', label: 'Home', icon: FiHome, role: 'customer' },
  { key: 'shop', label: 'Shop', icon: FiSearch, role: 'customer' },
  { key: 'cart', label: 'Cart', icon: FiShoppingCart, role: 'customer' },
  { key: 'track', label: 'Track', icon: FiPackage, role: 'customer' },
  { key: 'admin', label: 'Admin', icon: FiBarChart2, role: 'admin' },
  { key: 'delivery', label: 'Delivery', icon: FiTruck, role: 'delivery' },
]

export default function Page() {
  const [currentPage, setCurrentPage] = useState('home')
  const [sampleMode, setSampleMode] = useState(false)
  const [cart, setCart] = useState<CartItem[]>([])
  const [orders, setOrders] = useState<Order[]>([])
  const [activeAgentId, setActiveAgentId] = useState<string | null>(null)

  useEffect(() => {
    if (sampleMode && cart.length === 0) {
      setCart([
        { id: '2', name: 'Amul Taaza Milk', brand: 'Amul', price: 29, quantity: 2, category: 'Dairy', weight: '500ml' },
        { id: '4', name: 'Tata Tea Gold', brand: 'Tata', price: 280, quantity: 1, category: 'Beverages', weight: '500g' },
        { id: '17', name: 'Shimla Apple', brand: 'Fresh', price: 180, quantity: 1, category: 'Fruits', weight: '1kg' },
      ])
    }
    if (!sampleMode) {
      setCart([])
      setOrders([])
    }
  }, [sampleMode])

  const handleAddToCart = useCallback((item: CartItem) => {
    setCart(prev => {
      const existing = prev.find(c => c.id === item.id)
      if (existing) {
        return prev.map(c => c.id === item.id ? { ...c, quantity: c.quantity + (item.quantity || 1) } : c)
      }
      return [...prev, { ...item, quantity: item.quantity || 1 }]
    })
  }, [])

  const handleUpdateQty = useCallback((id: string, qty: number) => {
    if (qty <= 0) {
      setCart(prev => prev.filter(c => c.id !== id))
    } else {
      setCart(prev => prev.map(c => c.id === id ? { ...c, quantity: qty } : c))
    }
  }, [])

  const handleRemoveItem = useCallback((id: string) => {
    setCart(prev => prev.filter(c => c.id !== id))
  }, [])

  const handlePlaceOrder = useCallback((order: Order) => {
    setOrders(prev => [...prev, order])
    setCart([])
  }, [])

  const handleNavigate = useCallback((page: string) => {
    setCurrentPage(page)
  }, [])

  const trendingProducts = MOCK_PRODUCTS.slice(0, 8)
  const dealProducts = MOCK_PRODUCTS.filter(p => p.originalPrice)

  const cartCount = cart.reduce((sum, c) => sum + c.quantity, 0)

  return (
    <ErrorBoundary>
      <div className="min-h-screen bg-background text-foreground" style={{ background: 'linear-gradient(135deg, hsl(160 40% 94%) 0%, hsl(180 35% 93%) 30%, hsl(160 35% 95%) 60%, hsl(140 40% 94%) 100%)' }}>
        {/* Desktop Top Nav */}
        <header className="hidden md:flex items-center justify-between px-6 py-3 backdrop-blur-md bg-white/75 border-b border-white/20 sticky top-0 z-30">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center">
              <FiShoppingCart className="w-4 h-4 text-white" />
            </div>
            <h1 className="text-lg font-semibold tracking-tight">GrocerDash</h1>
          </div>
          <nav className="flex items-center gap-1">
            {navItems.map(item => {
              const Icon = item.icon
              return (
                <button key={item.key} onClick={() => setCurrentPage(item.key)} className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-medium transition-all ${currentPage === item.key ? 'bg-primary text-white shadow-sm' : 'text-foreground hover:bg-muted'}`}>
                  <Icon className="w-4 h-4" />
                  {item.label}
                  {item.key === 'cart' && cartCount > 0 && (
                    <Badge className="bg-destructive text-destructive-foreground text-[10px] px-1.5 h-4 min-w-[16px]">{cartCount}</Badge>
                  )}
                </button>
              )
            })}
          </nav>
          <div className="flex items-center gap-2">
            <Label htmlFor="sample-toggle" className="text-xs text-muted-foreground">Sample Data</Label>
            <Switch id="sample-toggle" checked={sampleMode} onCheckedChange={setSampleMode} />
          </div>
        </header>

        {/* Mobile Top Bar */}
        <header className="md:hidden flex items-center justify-between px-4 py-3 backdrop-blur-md bg-white/75 border-b border-white/20 sticky top-0 z-30">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-primary flex items-center justify-center">
              <FiShoppingCart className="w-3.5 h-3.5 text-white" />
            </div>
            <h1 className="text-base font-semibold tracking-tight">GrocerDash</h1>
          </div>
          <div className="flex items-center gap-2">
            <Label htmlFor="sample-toggle-mobile" className="text-[10px] text-muted-foreground">Sample</Label>
            <Switch id="sample-toggle-mobile" checked={sampleMode} onCheckedChange={setSampleMode} />
          </div>
        </header>

        {/* Main Content */}
        <main className="max-w-6xl mx-auto px-4 py-4 md:py-6">
          {currentPage === 'home' && (
            <CustomerHomepage onNavigate={handleNavigate} onAddToCart={handleAddToCart} sampleMode={sampleMode} trendingProducts={trendingProducts} dealProducts={dealProducts} />
          )}
          {currentPage === 'shop' && (
            <ProductListing products={MOCK_PRODUCTS} onAddToCart={handleAddToCart} cart={cart} sampleMode={sampleMode} />
          )}
          {currentPage === 'cart' && (
            <CartCheckout cart={cart} onUpdateQty={handleUpdateQty} onRemoveItem={handleRemoveItem} onPlaceOrder={handlePlaceOrder} onNavigate={handleNavigate} sampleMode={sampleMode} />
          )}
          {currentPage === 'track' && (
            <OrderTracking orders={orders} onNavigate={handleNavigate} sampleMode={sampleMode} />
          )}
          {currentPage === 'admin' && (
            <AdminDashboard orders={orders} sampleMode={sampleMode} />
          )}
          {currentPage === 'delivery' && (
            <DeliveryPartner sampleMode={sampleMode} />
          )}

          {/* Agent Status Section */}
          <div className="mt-8 backdrop-blur-md bg-white/75 border border-white/20 rounded-xl p-4 shadow-sm">
            <p className="text-xs font-medium text-muted-foreground mb-2">Powered by AI Agents</p>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
              {AGENTS_INFO.map(agent => (
                <div key={agent.id} className="flex items-center gap-2 text-xs p-2 rounded-lg bg-muted/30">
                  <div className={`w-2 h-2 rounded-full shrink-0 ${activeAgentId === agent.id ? 'bg-amber-400 animate-pulse' : 'bg-emerald-400'}`} />
                  <div className="min-w-0">
                    <p className="font-medium truncate">{agent.name}</p>
                    <p className="text-muted-foreground truncate">{agent.purpose}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </main>

        {/* Mobile Bottom Nav */}
        <nav className="md:hidden fixed bottom-0 left-0 right-0 z-30 backdrop-blur-md bg-white/90 border-t border-white/20 px-2 py-1.5 flex justify-around">
          {navItems.map(item => {
            const Icon = item.icon
            return (
              <button key={item.key} onClick={() => setCurrentPage(item.key)} className={`flex flex-col items-center gap-0.5 py-1 px-2 rounded-lg transition-all relative ${currentPage === item.key ? 'text-primary' : 'text-muted-foreground'}`}>
                <Icon className="w-5 h-5" />
                <span className="text-[10px] font-medium">{item.label}</span>
                {item.key === 'cart' && cartCount > 0 && (
                  <span className="absolute -top-0.5 right-0 bg-destructive text-destructive-foreground text-[9px] rounded-full w-4 h-4 flex items-center justify-center font-bold">{cartCount}</span>
                )}
              </button>
            )
          })}
        </nav>
      </div>
    </ErrorBoundary>
  )
}
