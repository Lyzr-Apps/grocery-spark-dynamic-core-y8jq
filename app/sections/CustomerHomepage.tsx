'use client'

import { useState, useEffect, useCallback, useRef } from 'react'
import { callAIAgent } from '@/lib/aiAgent'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription } from '@/components/ui/sheet'
import { FiMessageCircle, FiSend, FiChevronRight, FiStar, FiShoppingCart, FiClock, FiSun, FiDroplet, FiHeart, FiCoffee, FiBox, FiGrid } from 'react-icons/fi'

const CUSTOMER_AGENT_ID = '69a31e83ca382aad35aa3fa5'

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

interface ChatMessage {
  role: 'user' | 'bot'
  text: string
  recommendations?: Array<{ product_name: string; brand: string; price: string; category: string; reason: string }>
  search_tips?: string[]
}

interface CustomerHomepageProps {
  onNavigate: (page: string) => void
  onAddToCart: (product: CartItem) => void
  sampleMode: boolean
  trendingProducts: Product[]
  dealProducts: Product[]
}

const categories = [
  { name: 'Fruits', icon: FiSun, color: 'bg-orange-100 text-orange-600' },
  { name: 'Vegetables', icon: FiGrid, color: 'bg-green-100 text-green-600' },
  { name: 'Dairy', icon: FiDroplet, color: 'bg-blue-100 text-blue-600' },
  { name: 'Snacks', icon: FiCoffee, color: 'bg-yellow-100 text-yellow-600' },
  { name: 'Beverages', icon: FiCoffee, color: 'bg-purple-100 text-purple-600' },
  { name: 'Bakery', icon: FiHeart, color: 'bg-pink-100 text-pink-600' },
  { name: 'Frozen', icon: FiBox, color: 'bg-cyan-100 text-cyan-600' },
  { name: 'Personal Care', icon: FiStar, color: 'bg-teal-100 text-teal-600' },
]

const heroSlides = [
  { title: 'Fresh Vegetables Delivered', subtitle: 'Up to 30% off on farm-fresh veggies', gradient: 'from-emerald-500 to-teal-600' },
  { title: 'Dairy Essentials Sale', subtitle: 'Amul, Mother Dairy & more at best prices', gradient: 'from-sky-500 to-blue-600' },
  { title: 'Weekend Snack Fest', subtitle: 'Buy 2 Get 1 Free on all snacks', gradient: 'from-amber-500 to-orange-600' },
  { title: 'Staples & Grains', subtitle: 'Stock up on atta, rice & dal at flat 20% off', gradient: 'from-emerald-600 to-green-700' },
]

export default function CustomerHomepage({ onNavigate, onAddToCart, sampleMode, trendingProducts, dealProducts }: CustomerHomepageProps) {
  const [heroIndex, setHeroIndex] = useState(0)
  const [chatOpen, setChatOpen] = useState(false)
  const [chatInput, setChatInput] = useState('')
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([])
  const [chatLoading, setChatLoading] = useState(false)
  const chatEndRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const timer = setInterval(() => {
      setHeroIndex(prev => (prev + 1) % heroSlides.length)
    }, 4000)
    return () => clearInterval(timer)
  }, [])

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [chatMessages])

  useEffect(() => {
    if (sampleMode && chatMessages.length === 0) {
      setChatMessages([
        { role: 'user', text: 'Can you recommend some healthy breakfast items?' },
        { role: 'bot', text: 'Here are some great breakfast options for you! I recommend starting your day with a mix of whole grains, dairy, and fruits.', recommendations: [
          { product_name: 'Quaker Oats', brand: 'Quaker', price: '199', category: 'Breakfast', reason: 'High in fiber and heart-healthy' },
          { product_name: 'Amul Butter', brand: 'Amul', price: '56', category: 'Dairy', reason: 'Perfect spread for toast' },
        ], search_tips: ['Try searching for "muesli" for more options', 'Check our Dairy section for fresh milk'] },
      ])
    }
    if (!sampleMode) {
      setChatMessages([])
    }
  }, [sampleMode])

  const handleChatSend = useCallback(async () => {
    if (!chatInput.trim()) return
    const userMsg = chatInput.trim()
    setChatInput('')
    setChatMessages(prev => [...prev, { role: 'user', text: userMsg }])
    setChatLoading(true)
    try {
      const result = await callAIAgent(userMsg, CUSTOMER_AGENT_ID)
      if (result.success) {
        let parsed = result?.response?.result
        if (typeof parsed === 'string') {
          try { parsed = JSON.parse(parsed) } catch { parsed = { message: parsed } }
        }
        const msg = parsed?.message ?? 'Here are my suggestions.'
        const recs = Array.isArray(parsed?.recommendations) ? parsed.recommendations : []
        const tips = Array.isArray(parsed?.search_tips) ? parsed.search_tips : []
        setChatMessages(prev => [...prev, { role: 'bot', text: msg, recommendations: recs, search_tips: tips }])
      } else {
        setChatMessages(prev => [...prev, { role: 'bot', text: result?.error ?? 'Sorry, something went wrong. Please try again.' }])
      }
    } catch {
      setChatMessages(prev => [...prev, { role: 'bot', text: 'Network error. Please try again.' }])
    }
    setChatLoading(false)
  }, [chatInput])

  const slide = heroSlides[heroIndex]

  return (
    <div className="space-y-6 pb-24 md:pb-6">
      {/* Hero Banner */}
      <div className={`relative rounded-2xl overflow-hidden bg-gradient-to-r ${slide?.gradient ?? 'from-emerald-500 to-teal-600'} p-6 md:p-10 text-white shadow-lg transition-all duration-500`}>
        <div className="relative z-10">
          <h2 className="text-2xl md:text-4xl font-semibold tracking-tight mb-2">{slide?.title ?? ''}</h2>
          <p className="text-white/90 text-sm md:text-lg mb-4">{slide?.subtitle ?? ''}</p>
          <Button onClick={() => onNavigate('shop')} className="bg-white text-emerald-700 hover:bg-white/90 font-medium">
            Shop Now <FiChevronRight className="ml-1" />
          </Button>
        </div>
        <div className="absolute top-4 right-4 flex gap-1.5">
          {heroSlides.map((_, i) => (
            <button key={i} onClick={() => setHeroIndex(i)} className={`w-2 h-2 rounded-full transition-all ${i === heroIndex ? 'bg-white w-6' : 'bg-white/40'}`} />
          ))}
        </div>
      </div>

      {/* Categories */}
      <div>
        <h3 className="text-lg font-semibold tracking-tight mb-3">Shop by Category</h3>
        <div className="flex gap-3 overflow-x-auto pb-2 scrollbar-hide">
          {categories.map(cat => {
            const Icon = cat.icon
            return (
              <button key={cat.name} onClick={() => onNavigate('shop')} className={`flex flex-col items-center gap-1.5 min-w-[72px] p-3 rounded-xl backdrop-blur-md bg-white/75 border border-white/20 shadow-sm hover:shadow-md transition-all`}>
                <div className={`w-10 h-10 rounded-full flex items-center justify-center ${cat.color}`}>
                  <Icon className="w-5 h-5" />
                </div>
                <span className="text-xs font-medium text-foreground whitespace-nowrap">{cat.name}</span>
              </button>
            )
          })}
        </div>
      </div>

      {/* Trending Near You */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-lg font-semibold tracking-tight">Trending Near You</h3>
          <button onClick={() => onNavigate('shop')} className="text-sm text-primary font-medium flex items-center gap-0.5">
            See All <FiChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>
        <div className="flex gap-3 overflow-x-auto pb-2 scrollbar-hide">
          {trendingProducts.slice(0, 8).map(product => (
            <div key={product.id} className="min-w-[160px] backdrop-blur-md bg-white/75 border border-white/20 rounded-xl shadow-sm p-3 flex flex-col">
              <div className={`w-full h-24 rounded-lg mb-2 flex items-center justify-center text-2xl font-bold text-white ${product.color}`}>
                {product.name.charAt(0)}
              </div>
              <p className="text-xs text-muted-foreground">{product.brand}</p>
              <p className="text-sm font-medium truncate">{product.name}</p>
              <p className="text-xs text-muted-foreground">{product.weight}</p>
              <div className="flex items-center justify-between mt-auto pt-2">
                <span className="text-sm font-semibold text-primary">&#8377;{product.price}</span>
                <Button size="sm" variant="outline" className="h-7 text-xs px-2 border-primary text-primary hover:bg-primary hover:text-white" onClick={() => onAddToCart({ ...product, quantity: 1 })}>
                  <FiShoppingCart className="w-3 h-3 mr-1" /> Add
                </Button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Deals of the Day */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-lg font-semibold tracking-tight flex items-center gap-2">
            <FiClock className="text-primary" /> Deals of the Day
          </h3>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {dealProducts.slice(0, 4).map(product => (
            <div key={product.id} className="backdrop-blur-md bg-white/75 border border-white/20 rounded-xl shadow-sm p-3 flex flex-col relative">
              {product.originalPrice && (
                <Badge className="absolute top-2 left-2 bg-destructive text-destructive-foreground text-[10px] px-1.5">
                  {Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)}% OFF
                </Badge>
              )}
              <div className={`w-full h-24 rounded-lg mb-2 flex items-center justify-center text-2xl font-bold text-white ${product.color}`}>
                {product.name.charAt(0)}
              </div>
              <p className="text-xs text-muted-foreground">{product.brand}</p>
              <p className="text-sm font-medium truncate">{product.name}</p>
              <div className="flex items-center gap-2 mt-1">
                <span className="text-sm font-semibold text-primary">&#8377;{product.price}</span>
                {product.originalPrice && (
                  <span className="text-xs text-muted-foreground line-through">&#8377;{product.originalPrice}</span>
                )}
              </div>
              <Button size="sm" className="mt-2 h-7 text-xs bg-primary text-white hover:bg-primary/90" onClick={() => onAddToCart({ ...product, quantity: 1 })}>
                <FiShoppingCart className="w-3 h-3 mr-1" /> Add to Cart
              </Button>
            </div>
          ))}
        </div>
      </div>

      {/* GrocerBot FAB */}
      <button onClick={() => setChatOpen(true)} className="fixed bottom-20 right-4 md:bottom-6 md:right-6 z-40 w-14 h-14 rounded-full bg-primary text-white shadow-lg shadow-primary/30 flex items-center justify-center hover:scale-105 transition-transform">
        <FiMessageCircle className="w-6 h-6" />
      </button>

      {/* GrocerBot Chat Sheet */}
      <Sheet open={chatOpen} onOpenChange={setChatOpen}>
        <SheetContent className="w-full sm:max-w-md p-0 flex flex-col">
          <SheetHeader className="p-4 border-b bg-primary text-white">
            <SheetTitle className="text-white flex items-center gap-2">
              <FiMessageCircle className="w-5 h-5" /> GrocerBot
            </SheetTitle>
            <SheetDescription className="text-white/80 text-xs">Your AI grocery assistant</SheetDescription>
          </SheetHeader>
          <ScrollArea className="flex-1 p-4">
            <div className="space-y-4">
              {chatMessages.length === 0 && (
                <div className="text-center py-8 text-muted-foreground">
                  <FiMessageCircle className="w-10 h-10 mx-auto mb-3 opacity-40" />
                  <p className="text-sm font-medium">Ask me anything about groceries!</p>
                  <p className="text-xs mt-1">Product recommendations, recipes, deals and more</p>
                </div>
              )}
              {chatMessages.map((msg, i) => (
                <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                  <div className={`max-w-[85%] rounded-2xl px-4 py-2.5 text-sm ${msg.role === 'user' ? 'bg-primary text-white rounded-br-sm' : 'bg-muted text-foreground rounded-bl-sm'}`}>
                    <p>{msg.text}</p>
                    {Array.isArray(msg.recommendations) && msg.recommendations.length > 0 && (
                      <div className="mt-3 space-y-2">
                        <p className="text-xs font-semibold opacity-80">Recommended:</p>
                        {msg.recommendations.map((rec, j) => (
                          <div key={j} className="bg-white/20 backdrop-blur-sm rounded-lg p-2.5 text-xs">
                            <div className="flex justify-between items-start">
                              <div>
                                <p className="font-medium">{rec.product_name ?? ''}</p>
                                <p className="opacity-70">{rec.brand ?? ''} - {rec.category ?? ''}</p>
                              </div>
                              <Badge variant="secondary" className="text-[10px] shrink-0 ml-2">&#8377;{rec.price ?? ''}</Badge>
                            </div>
                            {rec.reason && <p className="mt-1 opacity-80 italic">{rec.reason}</p>}
                          </div>
                        ))}
                      </div>
                    )}
                    {Array.isArray(msg.search_tips) && msg.search_tips.length > 0 && (
                      <div className="mt-2 space-y-1">
                        <p className="text-xs font-semibold opacity-80">Tips:</p>
                        {msg.search_tips.map((tip, j) => (
                          <p key={j} className="text-xs flex items-start gap-1 opacity-80">
                            <FiStar className="w-3 h-3 mt-0.5 shrink-0" /> {tip}
                          </p>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              ))}
              {chatLoading && (
                <div className="flex justify-start">
                  <div className="bg-muted rounded-2xl rounded-bl-sm px-4 py-3">
                    <div className="flex gap-1">
                      <span className="w-2 h-2 rounded-full bg-muted-foreground/40 animate-bounce" />
                      <span className="w-2 h-2 rounded-full bg-muted-foreground/40 animate-bounce" style={{ animationDelay: '0.1s' }} />
                      <span className="w-2 h-2 rounded-full bg-muted-foreground/40 animate-bounce" style={{ animationDelay: '0.2s' }} />
                    </div>
                  </div>
                </div>
              )}
              <div ref={chatEndRef} />
            </div>
          </ScrollArea>
          <div className="p-4 border-t bg-card">
            <div className="flex gap-2">
              <Input placeholder="Ask about products, recipes..." value={chatInput} onChange={e => setChatInput(e.target.value)} onKeyDown={e => e.key === 'Enter' && handleChatSend()} className="flex-1" />
              <Button size="sm" className="bg-primary text-white px-3" onClick={handleChatSend} disabled={chatLoading || !chatInput.trim()}>
                <FiSend className="w-4 h-4" />
              </Button>
            </div>
          </div>
        </SheetContent>
      </Sheet>
    </div>
  )
}
