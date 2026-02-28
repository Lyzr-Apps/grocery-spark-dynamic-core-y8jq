'use client'

import { useState, useCallback } from 'react'
import { callAIAgent } from '@/lib/aiAgent'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Label } from '@/components/ui/label'
import { Separator } from '@/components/ui/separator'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter, DialogDescription } from '@/components/ui/dialog'
import { ScrollArea } from '@/components/ui/scroll-area'
import { FiPackage, FiTrendingUp, FiDollarSign, FiAlertTriangle, FiRefreshCw, FiPlus, FiEdit, FiTrash2, FiBarChart2, FiTruck } from 'react-icons/fi'
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'

const ADMIN_AGENT_ID = '69a31e83bb8cd9ab719844c0'

interface Order {
  id: string
  items: Array<{ id: string; name: string; brand: string; price: number; quantity: number; category: string; weight: string }>
  total: number
  status: string
  address: string
  paymentMethod: string
  createdAt: string
}

interface AdminDashboardProps {
  orders: Order[]
  sampleMode: boolean
}

interface Insight {
  title: string
  description: string
  priority: string
  metric_value: string
  action_item: string
}

interface LowStockAlert {
  product_name: string
  current_stock: string
  recommended_reorder: string
  urgency: string
}

const revenueData = [
  { day: 'Mon', revenue: 12400 }, { day: 'Tue', revenue: 15800 }, { day: 'Wed', revenue: 11200 },
  { day: 'Thu', revenue: 18900 }, { day: 'Fri', revenue: 22400 }, { day: 'Sat', revenue: 28700 }, { day: 'Sun', revenue: 19500 },
]

const topProductsData = [
  { name: 'Amul Milk', sales: 342 }, { name: 'Fortune Oil', sales: 280 }, { name: 'Tata Tea', sales: 256 },
  { name: 'Aashirvaad Atta', sales: 234 }, { name: 'Haldirams Mix', sales: 198 },
]

const mockProducts = [
  { id: 'p1', name: 'Aashirvaad Atta', category: 'Staples', price: 310, stock: 45 },
  { id: 'p2', name: 'Amul Taaza Milk', category: 'Dairy', price: 29, stock: 120 },
  { id: 'p3', name: 'Fortune Sunlite Oil', category: 'Staples', price: 185, stock: 38 },
  { id: 'p4', name: 'Tata Tea Gold', category: 'Beverages', price: 280, stock: 65 },
  { id: 'p5', name: 'Haldirams Namkeen', category: 'Snacks', price: 95, stock: 8 },
  { id: 'p6', name: 'MTR Sambar Powder', category: 'Staples', price: 78, stock: 12 },
  { id: 'p7', name: 'Britannia Good Day', category: 'Snacks', price: 35, stock: 90 },
  { id: 'p8', name: 'Dabur Honey', category: 'Staples', price: 245, stock: 22 },
]

const sampleOrders: Order[] = [
  { id: 'GD100201', items: [{ id: 'i1', name: 'Amul Milk', brand: 'Amul', price: 29, quantity: 2, category: 'Dairy', weight: '500ml' }], total: 87, status: 'Delivered', address: 'MG Road, Bangalore', paymentMethod: 'UPI', createdAt: '2024-01-15T10:30:00Z' },
  { id: 'GD100202', items: [{ id: 'i2', name: 'Fortune Oil', brand: 'Fortune', price: 185, quantity: 1, category: 'Staples', weight: '1L' }], total: 220, status: 'Preparing', address: 'Koramangala, Bangalore', paymentMethod: 'COD', createdAt: '2024-01-15T11:15:00Z' },
  { id: 'GD100203', items: [{ id: 'i3', name: 'Tata Tea', brand: 'Tata', price: 280, quantity: 1, category: 'Beverages', weight: '500g' }], total: 323, status: 'Out for Delivery', address: 'HSR Layout, Bangalore', paymentMethod: 'Card', createdAt: '2024-01-15T12:00:00Z' },
]

export default function AdminDashboard({ orders, sampleMode }: AdminDashboardProps) {
  const [activeTab, setActiveTab] = useState('dashboard')
  const [products, setProducts] = useState(mockProducts)
  const [insightsLoading, setInsightsLoading] = useState(false)
  const [aiSummary, setAiSummary] = useState('')
  const [aiInsights, setAiInsights] = useState<Insight[]>([])
  const [aiAlerts, setAiAlerts] = useState<LowStockAlert[]>([])
  const [aiTrend, setAiTrend] = useState('')
  const [insightError, setInsightError] = useState('')
  const [addDialogOpen, setAddDialogOpen] = useState(false)
  const [newProduct, setNewProduct] = useState({ name: '', category: 'Staples', price: '', stock: '' })

  const displayOrders = sampleMode ? sampleOrders : orders

  const handleGenerateInsights = useCallback(async () => {
    setInsightsLoading(true)
    setInsightError('')
    try {
      const message = `Analyze inventory and sales data. Products: ${products.map(p => `${p.name} (stock: ${p.stock}, price: Rs.${p.price})`).join(', ')}. Recent orders: ${displayOrders.length}. Provide executive summary, key insights, low stock alerts, and trend analysis.`
      const result = await callAIAgent(message, ADMIN_AGENT_ID)
      if (result.success) {
        let parsed = result?.response?.result
        if (typeof parsed === 'string') {
          try { parsed = JSON.parse(parsed) } catch { parsed = { summary: parsed } }
        }
        setAiSummary(parsed?.summary ?? 'Analysis complete.')
        setAiInsights(Array.isArray(parsed?.insights) ? parsed.insights : [])
        setAiAlerts(Array.isArray(parsed?.low_stock_alerts) ? parsed.low_stock_alerts : [])
        setAiTrend(parsed?.trend_summary ?? '')
      } else {
        setInsightError(result?.error ?? 'Failed to generate insights')
      }
    } catch {
      setInsightError('Network error generating insights')
    }
    setInsightsLoading(false)
  }, [products, displayOrders])

  const handleAddProduct = () => {
    if (!newProduct.name || !newProduct.price || !newProduct.stock) return
    setProducts(prev => [...prev, { id: `p${Date.now()}`, name: newProduct.name, category: newProduct.category, price: Number(newProduct.price), stock: Number(newProduct.stock) }])
    setNewProduct({ name: '', category: 'Staples', price: '', stock: '' })
    setAddDialogOpen(false)
  }

  const handleDeleteProduct = (id: string) => {
    setProducts(prev => prev.filter(p => p.id !== id))
  }

  const handleUpdateOrderStatus = (orderId: string, newStatus: string) => {
    // In a real app, this would call an API
  }

  const statCards = [
    { label: "Today's Orders", value: displayOrders.length || 12, icon: FiPackage, color: 'text-blue-500 bg-blue-50' },
    { label: 'Revenue', value: `Rs.${displayOrders.reduce((s, o) => s + (o?.total ?? 0), 0) || 28700}`, icon: FiDollarSign, color: 'text-emerald-500 bg-emerald-50' },
    { label: 'Active Deliveries', value: displayOrders.filter(o => o?.status === 'Out for Delivery').length || 4, icon: FiTruck, color: 'text-amber-500 bg-amber-50' },
    { label: 'Low Stock', value: products.filter(p => p.stock < 15).length, icon: FiAlertTriangle, color: 'text-red-500 bg-red-50' },
  ]

  return (
    <div className="space-y-4 pb-24 md:pb-6">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold">Admin Dashboard</h2>
        <Badge variant="secondary" className="text-xs">Admin Panel</Badge>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="grid grid-cols-4 w-full">
          <TabsTrigger value="dashboard" className="text-xs">Overview</TabsTrigger>
          <TabsTrigger value="products" className="text-xs">Products</TabsTrigger>
          <TabsTrigger value="orders" className="text-xs">Orders</TabsTrigger>
          <TabsTrigger value="analytics" className="text-xs">Analytics</TabsTrigger>
        </TabsList>

        {/* Overview */}
        <TabsContent value="dashboard" className="space-y-4 mt-4">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            {statCards.map(stat => {
              const Icon = stat.icon
              return (
                <Card key={stat.label} className="backdrop-blur-md bg-white/75 border border-white/20">
                  <CardContent className="pt-4 pb-3">
                    <div className={`w-9 h-9 rounded-lg flex items-center justify-center mb-2 ${stat.color}`}>
                      <Icon className="w-4 h-4" />
                    </div>
                    <p className="text-xl font-semibold">{stat.value}</p>
                    <p className="text-xs text-muted-foreground">{stat.label}</p>
                  </CardContent>
                </Card>
              )
            })}
          </div>

          {/* Quick Charts */}
          <Card className="backdrop-blur-md bg-white/75 border border-white/20">
            <CardHeader className="pb-2"><CardTitle className="text-sm">Weekly Revenue</CardTitle></CardHeader>
            <CardContent>
              <div className="h-48">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={revenueData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                    <XAxis dataKey="day" tick={{ fontSize: 11 }} />
                    <YAxis tick={{ fontSize: 11 }} />
                    <Tooltip />
                    <Line type="monotone" dataKey="revenue" stroke="hsl(160, 85%, 35%)" strokeWidth={2} dot={{ r: 3 }} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>

          {/* Low Stock Quick List */}
          {products.filter(p => p.stock < 15).length > 0 && (
            <Card className="backdrop-blur-md bg-white/75 border border-white/20 border-l-4 border-l-destructive">
              <CardHeader className="pb-2"><CardTitle className="text-sm flex items-center gap-2"><FiAlertTriangle className="text-destructive w-4 h-4" /> Low Stock Alerts</CardTitle></CardHeader>
              <CardContent>
                <div className="space-y-2">
                  {products.filter(p => p.stock < 15).map(p => (
                    <div key={p.id} className="flex justify-between items-center text-sm">
                      <span>{p.name}</span>
                      <Badge variant="destructive" className="text-xs">{p.stock} left</Badge>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        {/* Products */}
        <TabsContent value="products" className="space-y-4 mt-4">
          <div className="flex items-center justify-between">
            <p className="text-sm text-muted-foreground">{products.length} products</p>
            <Dialog open={addDialogOpen} onOpenChange={setAddDialogOpen}>
              <DialogTrigger asChild>
                <Button size="sm" className="bg-primary text-white text-xs h-8"><FiPlus className="w-3 h-3 mr-1" /> Add Product</Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Add New Product</DialogTitle>
                  <DialogDescription>Enter product details below</DialogDescription>
                </DialogHeader>
                <div className="space-y-3 py-4">
                  <div><Label className="text-xs">Product Name</Label><Input value={newProduct.name} onChange={e => setNewProduct(prev => ({ ...prev, name: e.target.value }))} placeholder="Product name" className="h-9 text-sm" /></div>
                  <div><Label className="text-xs">Category</Label>
                    <Select value={newProduct.category} onValueChange={v => setNewProduct(prev => ({ ...prev, category: v }))}>
                      <SelectTrigger className="h-9 text-sm"><SelectValue /></SelectTrigger>
                      <SelectContent>
                        {['Staples', 'Dairy', 'Beverages', 'Snacks', 'Fruits', 'Vegetables', 'Bakery', 'Personal Care'].map(c => <SelectItem key={c} value={c}>{c}</SelectItem>)}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div><Label className="text-xs">Price (Rs.)</Label><Input type="number" value={newProduct.price} onChange={e => setNewProduct(prev => ({ ...prev, price: e.target.value }))} placeholder="0" className="h-9 text-sm" /></div>
                    <div><Label className="text-xs">Stock</Label><Input type="number" value={newProduct.stock} onChange={e => setNewProduct(prev => ({ ...prev, stock: e.target.value }))} placeholder="0" className="h-9 text-sm" /></div>
                  </div>
                </div>
                <DialogFooter>
                  <Button onClick={handleAddProduct} className="bg-primary text-white text-sm">Add Product</Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
          </div>
          <ScrollArea className="h-[400px]">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="text-xs">Product</TableHead>
                  <TableHead className="text-xs">Category</TableHead>
                  <TableHead className="text-xs">Price</TableHead>
                  <TableHead className="text-xs">Stock</TableHead>
                  <TableHead className="text-xs">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {products.map(p => (
                  <TableRow key={p.id}>
                    <TableCell className="text-sm font-medium">{p.name}</TableCell>
                    <TableCell><Badge variant="secondary" className="text-xs">{p.category}</Badge></TableCell>
                    <TableCell className="text-sm">&#8377;{p.price}</TableCell>
                    <TableCell><Badge variant={p.stock < 15 ? 'destructive' : 'secondary'} className="text-xs">{p.stock}</Badge></TableCell>
                    <TableCell>
                      <button onClick={() => handleDeleteProduct(p.id)} className="text-destructive hover:bg-destructive/10 p-1 rounded"><FiTrash2 className="w-3.5 h-3.5" /></button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </ScrollArea>
        </TabsContent>

        {/* Orders */}
        <TabsContent value="orders" className="space-y-4 mt-4">
          <p className="text-sm text-muted-foreground">{displayOrders.length} orders</p>
          <ScrollArea className="h-[400px]">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="text-xs">Order ID</TableHead>
                  <TableHead className="text-xs">Items</TableHead>
                  <TableHead className="text-xs">Total</TableHead>
                  <TableHead className="text-xs">Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {displayOrders.map(o => (
                  <TableRow key={o.id}>
                    <TableCell className="text-sm font-mono">{o.id}</TableCell>
                    <TableCell className="text-sm">{Array.isArray(o?.items) ? o.items.length : 0} items</TableCell>
                    <TableCell className="text-sm">&#8377;{o.total}</TableCell>
                    <TableCell>
                      <Badge variant={o.status === 'Delivered' ? 'default' : 'secondary'} className="text-xs">{o.status}</Badge>
                    </TableCell>
                  </TableRow>
                ))}
                {displayOrders.length === 0 && (
                  <TableRow><TableCell colSpan={4} className="text-center text-sm text-muted-foreground py-8">No orders yet</TableCell></TableRow>
                )}
              </TableBody>
            </Table>
          </ScrollArea>
        </TabsContent>

        {/* Analytics */}
        <TabsContent value="analytics" className="space-y-4 mt-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Card className="backdrop-blur-md bg-white/75 border border-white/20">
              <CardHeader className="pb-2"><CardTitle className="text-sm">Revenue Trend</CardTitle></CardHeader>
              <CardContent>
                <div className="h-48">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={revenueData}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                      <XAxis dataKey="day" tick={{ fontSize: 11 }} />
                      <YAxis tick={{ fontSize: 11 }} />
                      <Tooltip />
                      <Line type="monotone" dataKey="revenue" stroke="hsl(160, 85%, 35%)" strokeWidth={2} />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>

            <Card className="backdrop-blur-md bg-white/75 border border-white/20">
              <CardHeader className="pb-2"><CardTitle className="text-sm">Top Products</CardTitle></CardHeader>
              <CardContent>
                <div className="h-48">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={topProductsData}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                      <XAxis dataKey="name" tick={{ fontSize: 9 }} />
                      <YAxis tick={{ fontSize: 11 }} />
                      <Tooltip />
                      <Bar dataKey="sales" fill="hsl(160, 85%, 35%)" radius={[4, 4, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* AI Insights */}
          <Card className="backdrop-blur-md bg-white/75 border border-white/20">
            <CardHeader className="pb-2">
              <div className="flex items-center justify-between">
                <CardTitle className="text-sm flex items-center gap-2"><FiBarChart2 className="w-4 h-4 text-primary" /> AI-Powered Insights</CardTitle>
                <Button size="sm" className="bg-primary text-white text-xs h-8" onClick={handleGenerateInsights} disabled={insightsLoading}>
                  {insightsLoading ? <FiRefreshCw className="w-3 h-3 mr-1 animate-spin" /> : <FiTrendingUp className="w-3 h-3 mr-1" />}
                  {insightsLoading ? 'Analyzing...' : 'Generate Insights'}
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              {insightError && <p className="text-sm text-destructive mb-3">{insightError}</p>}
              {!aiSummary && !insightsLoading && !insightError && (
                <p className="text-sm text-muted-foreground text-center py-6">Click "Generate Insights" to get AI-powered analysis of your store data</p>
              )}
              {aiSummary && (
                <div className="space-y-4">
                  <div className="bg-primary/5 rounded-lg p-3">
                    <p className="text-xs font-medium text-primary mb-1">Executive Summary</p>
                    <p className="text-sm">{aiSummary}</p>
                  </div>
                  {aiInsights.length > 0 && (
                    <div>
                      <p className="text-xs font-medium mb-2">Key Insights</p>
                      <div className="space-y-2">
                        {aiInsights.map((ins, i) => (
                          <div key={i} className="border rounded-lg p-3">
                            <div className="flex items-start justify-between gap-2">
                              <p className="text-sm font-medium">{ins?.title ?? ''}</p>
                              <Badge variant={ins?.priority === 'high' ? 'destructive' : 'secondary'} className="text-[10px] shrink-0">{ins?.priority ?? ''}</Badge>
                            </div>
                            <p className="text-xs text-muted-foreground mt-1">{ins?.description ?? ''}</p>
                            {ins?.metric_value && <p className="text-xs font-medium mt-1">Metric: {ins.metric_value}</p>}
                            {ins?.action_item && <p className="text-xs text-primary mt-1">Action: {ins.action_item}</p>}
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                  {aiAlerts.length > 0 && (
                    <div>
                      <p className="text-xs font-medium mb-2 flex items-center gap-1"><FiAlertTriangle className="w-3 h-3 text-destructive" /> Stock Alerts</p>
                      <div className="space-y-2">
                        {aiAlerts.map((alert, i) => (
                          <div key={i} className="border border-destructive/20 rounded-lg p-3 bg-destructive/5">
                            <p className="text-sm font-medium">{alert?.product_name ?? ''}</p>
                            <div className="flex gap-4 text-xs text-muted-foreground mt-1">
                              <span>Current: {alert?.current_stock ?? ''}</span>
                              <span>Reorder: {alert?.recommended_reorder ?? ''}</span>
                              <Badge variant="destructive" className="text-[10px]">{alert?.urgency ?? ''}</Badge>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                  {aiTrend && (
                    <div className="bg-muted/50 rounded-lg p-3">
                      <p className="text-xs font-medium mb-1">Trend Summary</p>
                      <p className="text-sm text-muted-foreground">{aiTrend}</p>
                    </div>
                  )}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}
