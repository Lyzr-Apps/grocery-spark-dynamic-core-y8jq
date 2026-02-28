'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Separator } from '@/components/ui/separator'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { FiPlus, FiMinus, FiTrash2, FiShoppingCart, FiCheck, FiMapPin, FiArrowLeft } from 'react-icons/fi'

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

interface CartCheckoutProps {
  cart: CartItem[]
  onUpdateQty: (id: string, qty: number) => void
  onRemoveItem: (id: string) => void
  onPlaceOrder: (order: Order) => void
  onNavigate: (page: string) => void
  sampleMode: boolean
}

export default function CartCheckout({ cart, onUpdateQty, onRemoveItem, onPlaceOrder, onNavigate, sampleMode }: CartCheckoutProps) {
  const [step, setStep] = useState<'cart' | 'checkout' | 'success'>('cart')
  const [orderId, setOrderId] = useState('')
  const [address, setAddress] = useState({ name: '', street: '', city: '', pincode: '', phone: '' })
  const [paymentMethod, setPaymentMethod] = useState('cod')
  const [formError, setFormError] = useState('')

  const subtotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0)
  const tax = Math.round(subtotal * 0.05)
  const deliveryFee = subtotal > 0 ? 29 : 0
  const total = subtotal + tax + deliveryFee

  const handlePlaceOrder = () => {
    if (!address.name.trim() || !address.street.trim() || !address.city.trim() || !address.pincode.trim() || !address.phone.trim()) {
      setFormError('Please fill in all delivery details')
      return
    }
    setFormError('')
    const id = `GD${Date.now().toString().slice(-6)}`
    setOrderId(id)
    const order: Order = {
      id,
      items: [...cart],
      total,
      status: 'Confirmed',
      address: `${address.name}, ${address.street}, ${address.city} - ${address.pincode}`,
      paymentMethod,
      createdAt: new Date().toISOString(),
    }
    onPlaceOrder(order)
    setStep('success')
  }

  if (step === 'success') {
    return (
      <div className="flex flex-col items-center justify-center py-16 text-center space-y-4">
        <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center">
          <FiCheck className="w-8 h-8 text-primary" />
        </div>
        <h2 className="text-xl font-semibold">Order Confirmed!</h2>
        <p className="text-muted-foreground text-sm">Your order <span className="font-mono font-semibold text-foreground">{orderId}</span> has been placed successfully.</p>
        <p className="text-xs text-muted-foreground">Estimated delivery: 30-45 minutes</p>
        <div className="flex gap-3 mt-4">
          <Button onClick={() => onNavigate('track')} className="bg-primary text-white">Track Order</Button>
          <Button variant="outline" onClick={() => { setStep('cart'); onNavigate('home') }}>Continue Shopping</Button>
        </div>
      </div>
    )
  }

  if (cart.length === 0 && step === 'cart') {
    return (
      <div className="flex flex-col items-center justify-center py-16 text-center space-y-3">
        <div className="w-16 h-16 rounded-full bg-muted flex items-center justify-center">
          <FiShoppingCart className="w-8 h-8 text-muted-foreground" />
        </div>
        <h2 className="text-lg font-semibold">Your cart is empty</h2>
        <p className="text-sm text-muted-foreground">Add items from our store to get started</p>
        <Button onClick={() => onNavigate('shop')} className="bg-primary text-white mt-2">Browse Products</Button>
      </div>
    )
  }

  return (
    <div className="space-y-4 pb-24 md:pb-6">
      {step === 'checkout' && (
        <button onClick={() => setStep('cart')} className="flex items-center gap-1 text-sm text-primary font-medium mb-2">
          <FiArrowLeft className="w-4 h-4" /> Back to Cart
        </button>
      )}

      {step === 'cart' && (
        <>
          <h2 className="text-lg font-semibold">Shopping Cart ({cart.length} items)</h2>
          <div className="space-y-3">
            {cart.map(item => (
              <div key={item.id} className="backdrop-blur-md bg-white/75 border border-white/20 rounded-xl p-3 flex items-center gap-3">
                <div className="w-14 h-14 rounded-lg bg-primary/10 flex items-center justify-center text-lg font-bold text-primary shrink-0">
                  {item.name.charAt(0)}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium truncate">{item.name}</p>
                  <p className="text-xs text-muted-foreground">{item.brand} | {item.weight}</p>
                  <p className="text-sm font-semibold text-primary mt-0.5">&#8377;{item.price * item.quantity}</p>
                </div>
                <div className="flex items-center gap-1">
                  <div className="flex items-center border rounded-lg">
                    <button onClick={() => onUpdateQty(item.id, Math.max(0, item.quantity - 1))} className="p-1.5 hover:bg-muted rounded-l-lg">
                      <FiMinus className="w-3 h-3" />
                    </button>
                    <span className="px-3 text-sm font-medium min-w-[28px] text-center">{item.quantity}</span>
                    <button onClick={() => onUpdateQty(item.id, item.quantity + 1)} className="p-1.5 hover:bg-muted rounded-r-lg">
                      <FiPlus className="w-3 h-3" />
                    </button>
                  </div>
                  <button onClick={() => onRemoveItem(item.id)} className="p-1.5 text-destructive hover:bg-destructive/10 rounded-lg">
                    <FiTrash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* Price Breakdown */}
          <Card className="backdrop-blur-md bg-white/75 border border-white/20">
            <CardContent className="pt-4 space-y-2">
              <div className="flex justify-between text-sm"><span className="text-muted-foreground">Subtotal</span><span>&#8377;{subtotal}</span></div>
              <div className="flex justify-between text-sm"><span className="text-muted-foreground">Tax (5%)</span><span>&#8377;{tax}</span></div>
              <div className="flex justify-between text-sm"><span className="text-muted-foreground">Delivery Fee</span><span>&#8377;{deliveryFee}</span></div>
              <Separator />
              <div className="flex justify-between text-base font-semibold"><span>Total</span><span className="text-primary">&#8377;{total}</span></div>
            </CardContent>
          </Card>
          <Button className="w-full bg-primary text-white h-11 text-sm font-medium" onClick={() => setStep('checkout')} disabled={cart.length === 0}>
            Proceed to Checkout
          </Button>
        </>
      )}

      {step === 'checkout' && (
        <>
          <h2 className="text-lg font-semibold">Checkout</h2>
          {/* Delivery Address */}
          <Card className="backdrop-blur-md bg-white/75 border border-white/20">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm flex items-center gap-2"><FiMapPin className="w-4 h-4 text-primary" /> Delivery Address</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div>
                <Label className="text-xs">Full Name</Label>
                <Input value={address.name} onChange={e => setAddress(prev => ({ ...prev, name: e.target.value }))} placeholder="Enter your name" className="h-9 text-sm" />
              </div>
              <div>
                <Label className="text-xs">Street Address</Label>
                <Input value={address.street} onChange={e => setAddress(prev => ({ ...prev, street: e.target.value }))} placeholder="House no, street, area" className="h-9 text-sm" />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <Label className="text-xs">City</Label>
                  <Input value={address.city} onChange={e => setAddress(prev => ({ ...prev, city: e.target.value }))} placeholder="City" className="h-9 text-sm" />
                </div>
                <div>
                  <Label className="text-xs">Pincode</Label>
                  <Input value={address.pincode} onChange={e => setAddress(prev => ({ ...prev, pincode: e.target.value }))} placeholder="6-digit code" className="h-9 text-sm" />
                </div>
              </div>
              <div>
                <Label className="text-xs">Phone Number</Label>
                <Input value={address.phone} onChange={e => setAddress(prev => ({ ...prev, phone: e.target.value }))} placeholder="+91 XXXXX XXXXX" className="h-9 text-sm" />
              </div>
            </CardContent>
          </Card>

          {/* Payment */}
          <Card className="backdrop-blur-md bg-white/75 border border-white/20">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm">Payment Method</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              {[{ value: 'upi', label: 'UPI (GPay, PhonePe, Paytm)' }, { value: 'card', label: 'Credit / Debit Card' }, { value: 'cod', label: 'Cash on Delivery' }].map(method => (
                <button key={method.value} onClick={() => setPaymentMethod(method.value)} className={`w-full text-left px-4 py-3 rounded-lg border text-sm transition-all ${paymentMethod === method.value ? 'border-primary bg-primary/5 font-medium' : 'border-border hover:bg-muted/50'}`}>
                  <div className="flex items-center gap-3">
                    <div className={`w-4 h-4 rounded-full border-2 flex items-center justify-center ${paymentMethod === method.value ? 'border-primary' : 'border-muted-foreground/30'}`}>
                      {paymentMethod === method.value && <div className="w-2 h-2 rounded-full bg-primary" />}
                    </div>
                    {method.label}
                  </div>
                </button>
              ))}
            </CardContent>
          </Card>

          {/* Order Summary */}
          <Card className="backdrop-blur-md bg-white/75 border border-white/20">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm">Order Summary</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              {cart.map(item => (
                <div key={item.id} className="flex justify-between text-sm">
                  <span className="text-muted-foreground">{item.name} x{item.quantity}</span>
                  <span>&#8377;{item.price * item.quantity}</span>
                </div>
              ))}
              <Separator />
              <div className="flex justify-between text-sm"><span className="text-muted-foreground">Subtotal</span><span>&#8377;{subtotal}</span></div>
              <div className="flex justify-between text-sm"><span className="text-muted-foreground">Tax (5%)</span><span>&#8377;{tax}</span></div>
              <div className="flex justify-between text-sm"><span className="text-muted-foreground">Delivery Fee</span><span>&#8377;{deliveryFee}</span></div>
              <Separator />
              <div className="flex justify-between font-semibold"><span>Total</span><span className="text-primary">&#8377;{total}</span></div>
            </CardContent>
          </Card>

          {formError && <p className="text-sm text-destructive font-medium">{formError}</p>}

          <Button className="w-full bg-primary text-white h-11 text-sm font-medium" onClick={handlePlaceOrder}>
            Place Order - &#8377;{total}
          </Button>
        </>
      )}
    </div>
  )
}
