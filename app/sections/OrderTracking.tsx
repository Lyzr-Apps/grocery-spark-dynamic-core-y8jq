'use client'

import { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion'
import { FiCheck, FiPackage, FiTruck, FiMapPin, FiPhone, FiClock, FiUser, FiArrowLeft } from 'react-icons/fi'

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

interface OrderTrackingProps {
  orders: Order[]
  onNavigate: (page: string) => void
  sampleMode: boolean
}

const steps = [
  { label: 'Order Confirmed', icon: FiCheck, desc: 'Your order has been placed successfully' },
  { label: 'Preparing', icon: FiPackage, desc: 'Store is preparing your items' },
  { label: 'Out for Delivery', icon: FiTruck, desc: 'Your order is on the way' },
  { label: 'Delivered', icon: FiMapPin, desc: 'Order delivered to your doorstep' },
]

export default function OrderTracking({ orders, onNavigate, sampleMode }: OrderTrackingProps) {
  const [activeStep, setActiveStep] = useState(0)
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null)

  const latestOrder = orders.length > 0 ? orders[orders.length - 1] : null

  useEffect(() => {
    if (sampleMode || latestOrder) {
      setActiveStep(0)
      const timer = setInterval(() => {
        setActiveStep(prev => {
          if (prev >= 3) {
            clearInterval(timer)
            return 3
          }
          return prev + 1
        })
      }, 5000)
      return () => clearInterval(timer)
    }
  }, [sampleMode, latestOrder])

  const displayOrder = selectedOrder ?? latestOrder

  if (!displayOrder && !sampleMode) {
    return (
      <div className="flex flex-col items-center justify-center py-16 text-center space-y-3">
        <div className="w-16 h-16 rounded-full bg-muted flex items-center justify-center">
          <FiPackage className="w-8 h-8 text-muted-foreground" />
        </div>
        <h2 className="text-lg font-semibold">No Active Orders</h2>
        <p className="text-sm text-muted-foreground">Place an order to start tracking</p>
        <Button onClick={() => onNavigate('shop')} className="bg-primary text-white mt-2">Start Shopping</Button>
      </div>
    )
  }

  const sampleOrder: Order = {
    id: 'GD847291',
    items: [
      { id: 's1', name: 'Amul Taaza Toned Milk', brand: 'Amul', price: 29, quantity: 2, category: 'Dairy', weight: '500ml' },
      { id: 's2', name: 'Fortune Sunlite Oil', brand: 'Fortune', price: 185, quantity: 1, category: 'Staples', weight: '1L' },
      { id: 's3', name: 'Tata Tea Gold', brand: 'Tata', price: 280, quantity: 1, category: 'Beverages', weight: '500g' },
    ],
    total: 552,
    status: 'Out for Delivery',
    address: 'Raj Kumar, 42 MG Road, Indira Nagar, Bangalore - 560038',
    paymentMethod: 'UPI',
    createdAt: '2024-01-15T14:30:00Z',
  }

  const order = displayOrder ?? sampleOrder
  const orderItems = Array.isArray(order?.items) ? order.items : []

  const stepTimes = [
    order?.createdAt ? new Date(order.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '--:--',
    'In progress',
    'Pending',
    'Pending',
  ]

  return (
    <div className="space-y-4 pb-24 md:pb-6">
      <button onClick={() => onNavigate('home')} className="flex items-center gap-1 text-sm text-primary font-medium">
        <FiArrowLeft className="w-4 h-4" /> Back
      </button>

      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold">Order Tracking</h2>
        <Badge variant="secondary" className="font-mono text-xs">{order?.id ?? 'N/A'}</Badge>
      </div>

      {/* Stepper */}
      <Card className="backdrop-blur-md bg-white/75 border border-white/20">
        <CardContent className="pt-6">
          <div className="space-y-0">
            {steps.map((stepItem, i) => {
              const Icon = stepItem.icon
              const isActive = i === activeStep
              const isComplete = i < activeStep
              return (
                <div key={i} className="flex gap-4">
                  <div className="flex flex-col items-center">
                    <div className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 transition-all duration-500 ${isComplete ? 'bg-primary text-white' : isActive ? 'bg-primary text-white shadow-lg shadow-primary/30 animate-pulse' : 'bg-muted text-muted-foreground'}`}>
                      <Icon className="w-5 h-5" />
                    </div>
                    {i < steps.length - 1 && (
                      <div className={`w-0.5 h-12 transition-all duration-500 ${isComplete ? 'bg-primary' : 'bg-muted'}`} />
                    )}
                  </div>
                  <div className="pt-1.5 pb-8">
                    <p className={`text-sm font-medium ${isActive || isComplete ? 'text-foreground' : 'text-muted-foreground'}`}>{stepItem.label}</p>
                    <p className="text-xs text-muted-foreground">{stepItem.desc}</p>
                    <p className="text-xs text-muted-foreground mt-0.5 flex items-center gap-1">
                      <FiClock className="w-3 h-3" /> {isComplete ? stepTimes[0] : isActive ? 'Now' : stepTimes[i]}
                    </p>
                  </div>
                </div>
              )
            })}
          </div>
        </CardContent>
      </Card>

      {/* Delivery Partner Info */}
      <Card className="backdrop-blur-md bg-white/75 border border-white/20">
        <CardHeader className="pb-2">
          <CardTitle className="text-sm">Delivery Partner</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center">
              <FiUser className="w-5 h-5 text-primary" />
            </div>
            <div className="flex-1">
              <p className="text-sm font-medium">Ravi Kumar</p>
              <p className="text-xs text-muted-foreground flex items-center gap-1"><FiPhone className="w-3 h-3" /> +91 98765 43210</p>
            </div>
            <Button variant="outline" size="sm" className="text-xs h-8">
              <FiPhone className="w-3 h-3 mr-1" /> Call
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Order Details */}
      <Accordion type="single" collapsible defaultValue="details">
        <AccordionItem value="details" className="backdrop-blur-md bg-white/75 border border-white/20 rounded-xl px-4">
          <AccordionTrigger className="text-sm font-medium">Order Details ({orderItems.length} items)</AccordionTrigger>
          <AccordionContent>
            <div className="space-y-2">
              {orderItems.map(item => (
                <div key={item.id} className="flex justify-between text-sm py-1">
                  <span>{item.name} <span className="text-muted-foreground">x{item.quantity}</span></span>
                  <span className="font-medium">&#8377;{item.price * item.quantity}</span>
                </div>
              ))}
              <Separator />
              <div className="flex justify-between font-semibold text-sm">
                <span>Total</span>
                <span className="text-primary">&#8377;{order?.total ?? 0}</span>
              </div>
              <div className="text-xs text-muted-foreground mt-2">
                <p className="flex items-center gap-1"><FiMapPin className="w-3 h-3" /> {order?.address ?? 'N/A'}</p>
                <p className="mt-1">Payment: {order?.paymentMethod ?? 'N/A'}</p>
              </div>
            </div>
          </AccordionContent>
        </AccordionItem>
      </Accordion>

      {/* Previous Orders */}
      {orders.length > 1 && (
        <div>
          <h3 className="text-sm font-medium mb-2">Previous Orders</h3>
          <div className="space-y-2">
            {orders.slice(0, -1).reverse().map(o => (
              <button key={o.id} onClick={() => setSelectedOrder(o)} className="w-full text-left backdrop-blur-md bg-white/75 border border-white/20 rounded-xl p-3 flex items-center justify-between hover:shadow-sm transition-shadow">
                <div>
                  <p className="text-sm font-mono font-medium">{o.id}</p>
                  <p className="text-xs text-muted-foreground">{Array.isArray(o.items) ? o.items.length : 0} items - &#8377;{o.total}</p>
                </div>
                <Badge variant="secondary" className="text-xs">{o.status}</Badge>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
