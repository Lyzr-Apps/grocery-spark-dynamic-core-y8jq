'use client'

import { useState, useCallback } from 'react'
import { callAIAgent } from '@/lib/aiAgent'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'
import { FiMapPin, FiPhone, FiPackage, FiCheck, FiTruck, FiRefreshCw, FiClock, FiUser, FiChevronRight } from 'react-icons/fi'

const DELIVERY_AGENT_ID = '69a31e8470705338bbd66d73'

interface DeliveryOrder {
  id: string
  customerName: string
  area: string
  address: string
  items: number
  value: number
  status: 'assigned' | 'picked_up' | 'en_route' | 'delivered'
  phone: string
}

interface RouteStep {
  step: string
  location: string
  estimated_time: string
  notes: string
}

interface DeliveryPartnerProps {
  sampleMode: boolean
}

const sampleDeliveryOrders: DeliveryOrder[] = [
  { id: 'GD100301', customerName: 'Priya Sharma', area: 'Koramangala', address: '42, 1st Cross, 4th Block, Koramangala, Bangalore - 560034', items: 5, value: 847, status: 'assigned', phone: '+91 98765 43210' },
  { id: 'GD100302', customerName: 'Arun Mehta', area: 'Indiranagar', address: '16, HAL 2nd Stage, 100ft Road, Indiranagar, Bangalore - 560038', items: 3, value: 456, status: 'picked_up', phone: '+91 87654 32109' },
  { id: 'GD100303', customerName: 'Deepa Reddy', area: 'HSR Layout', address: '23, Sector 2, HSR Layout, Bangalore - 560102', items: 8, value: 1290, status: 'en_route', phone: '+91 76543 21098' },
  { id: 'GD100304', customerName: 'Vikram Patel', area: 'JP Nagar', address: '8, 15th Cross, JP Nagar 6th Phase, Bangalore - 560078', items: 2, value: 230, status: 'delivered', phone: '+91 65432 10987' },
]

const statusColors: Record<string, string> = {
  assigned: 'bg-blue-100 text-blue-700',
  picked_up: 'bg-amber-100 text-amber-700',
  en_route: 'bg-purple-100 text-purple-700',
  delivered: 'bg-emerald-100 text-emerald-700',
}

const statusLabels: Record<string, string> = {
  assigned: 'Assigned',
  picked_up: 'Picked Up',
  en_route: 'En Route',
  delivered: 'Delivered',
}

export default function DeliveryPartner({ sampleMode }: DeliveryPartnerProps) {
  const [deliveryOrders, setDeliveryOrders] = useState<DeliveryOrder[]>(sampleMode ? sampleDeliveryOrders : [])
  const [expandedOrder, setExpandedOrder] = useState<string | null>(null)
  const [routeSuggestion, setRouteSuggestion] = useState('')
  const [deliverySequence, setDeliverySequence] = useState<RouteStep[]>([])
  const [statusMessage, setStatusMessage] = useState('')
  const [deliveryTips, setDeliveryTips] = useState<string[]>([])
  const [routeLoading, setRouteLoading] = useState(false)
  const [routeError, setRouteError] = useState('')

  const activeOrders = deliveryOrders.filter(o => o.status !== 'delivered')
  const completedOrders = deliveryOrders.filter(o => o.status === 'delivered')

  const handleStatusUpdate = (orderId: string) => {
    setDeliveryOrders(prev => prev.map(o => {
      if (o.id !== orderId) return o
      const flow: Record<string, 'picked_up' | 'en_route' | 'delivered'> = { assigned: 'picked_up', picked_up: 'en_route', en_route: 'delivered' }
      const nextStatus = flow[o.status]
      return nextStatus ? { ...o, status: nextStatus } : o
    }))
  }

  const handleAccept = (orderId: string) => {
    // Already accepted (assigned), just expand
    setExpandedOrder(orderId)
  }

  const handleReject = (orderId: string) => {
    setDeliveryOrders(prev => prev.filter(o => o.id !== orderId))
  }

  const handleGetRoute = useCallback(async () => {
    setRouteLoading(true)
    setRouteError('')
    try {
      const orderLocations = activeOrders.map(o => `${o.customerName} at ${o.area} (${o.address})`).join('; ')
      const message = `I have ${activeOrders.length} deliveries to make in Bangalore. Locations: ${orderLocations}. Suggest the optimal delivery route and sequence.`
      const result = await callAIAgent(message, DELIVERY_AGENT_ID)
      if (result.success) {
        let parsed = result?.response?.result
        if (typeof parsed === 'string') {
          try { parsed = JSON.parse(parsed) } catch { parsed = { route_suggestion: parsed } }
        }
        setRouteSuggestion(parsed?.route_suggestion ?? '')
        setDeliverySequence(Array.isArray(parsed?.delivery_sequence) ? parsed.delivery_sequence : [])
        setStatusMessage(parsed?.status_message ?? '')
        setDeliveryTips(Array.isArray(parsed?.delivery_tips) ? parsed.delivery_tips : [])
      } else {
        setRouteError(result?.error ?? 'Failed to get route suggestion')
      }
    } catch {
      setRouteError('Network error getting route')
    }
    setRouteLoading(false)
  }, [activeOrders])

  // If not in sample mode and no orders
  if (!sampleMode && deliveryOrders.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-16 text-center space-y-3">
        <div className="w-16 h-16 rounded-full bg-muted flex items-center justify-center">
          <FiTruck className="w-8 h-8 text-muted-foreground" />
        </div>
        <h2 className="text-lg font-semibold">No Deliveries Assigned</h2>
        <p className="text-sm text-muted-foreground">New delivery assignments will appear here</p>
      </div>
    )
  }

  return (
    <div className="space-y-4 pb-24 md:pb-6">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold">Delivery Partner</h2>
        <Badge className="bg-primary text-white text-xs">{activeOrders.length} Active</Badge>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-3">
        <Card className="backdrop-blur-md bg-white/75 border border-white/20">
          <CardContent className="pt-3 pb-2 text-center">
            <p className="text-xl font-semibold text-primary">{activeOrders.length}</p>
            <p className="text-[10px] text-muted-foreground">Pending</p>
          </CardContent>
        </Card>
        <Card className="backdrop-blur-md bg-white/75 border border-white/20">
          <CardContent className="pt-3 pb-2 text-center">
            <p className="text-xl font-semibold text-emerald-600">{completedOrders.length}</p>
            <p className="text-[10px] text-muted-foreground">Delivered</p>
          </CardContent>
        </Card>
        <Card className="backdrop-blur-md bg-white/75 border border-white/20">
          <CardContent className="pt-3 pb-2 text-center">
            <p className="text-xl font-semibold">&#8377;{deliveryOrders.reduce((s, o) => s + o.value, 0)}</p>
            <p className="text-[10px] text-muted-foreground">Total Value</p>
          </CardContent>
        </Card>
      </div>

      {/* Route Suggestion Button */}
      {activeOrders.length > 0 && (
        <Button className="w-full bg-primary text-white h-10 text-sm" onClick={handleGetRoute} disabled={routeLoading}>
          {routeLoading ? <FiRefreshCw className="w-4 h-4 mr-2 animate-spin" /> : <FiMapPin className="w-4 h-4 mr-2" />}
          {routeLoading ? 'Getting Route...' : 'Get AI Route Suggestion'}
        </Button>
      )}

      {/* Route Suggestion Display */}
      {routeError && <p className="text-sm text-destructive">{routeError}</p>}
      {routeSuggestion && (
        <Card className="backdrop-blur-md bg-white/75 border border-white/20 border-l-4 border-l-primary">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm flex items-center gap-2"><FiMapPin className="w-4 h-4 text-primary" /> AI Route Suggestion</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <p className="text-sm">{routeSuggestion}</p>
            {statusMessage && <p className="text-xs text-muted-foreground italic">{statusMessage}</p>}
            {deliverySequence.length > 0 && (
              <div>
                <p className="text-xs font-medium mb-2">Delivery Sequence:</p>
                <div className="space-y-2">
                  {deliverySequence.map((step, i) => (
                    <div key={i} className="flex gap-3">
                      <div className="flex flex-col items-center">
                        <div className="w-7 h-7 rounded-full bg-primary text-white text-xs flex items-center justify-center font-medium">{i + 1}</div>
                        {i < deliverySequence.length - 1 && <div className="w-0.5 h-6 bg-primary/20" />}
                      </div>
                      <div className="pb-3">
                        <p className="text-sm font-medium">{step?.step ?? `Stop ${i + 1}`}</p>
                        <p className="text-xs text-muted-foreground">{step?.location ?? ''}</p>
                        <div className="flex items-center gap-3 text-xs text-muted-foreground mt-0.5">
                          {step?.estimated_time && <span className="flex items-center gap-1"><FiClock className="w-3 h-3" /> {step.estimated_time}</span>}
                          {step?.notes && <span>{step.notes}</span>}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
            {deliveryTips.length > 0 && (
              <div>
                <p className="text-xs font-medium mb-1">Tips:</p>
                {deliveryTips.map((tip, i) => (
                  <p key={i} className="text-xs text-muted-foreground flex items-start gap-1 mb-0.5">
                    <FiChevronRight className="w-3 h-3 mt-0.5 shrink-0 text-primary" /> {tip}
                  </p>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {/* Active Orders */}
      {activeOrders.length > 0 && (
        <div>
          <h3 className="text-sm font-medium mb-2">Active Deliveries</h3>
          <div className="space-y-3">
            {activeOrders.map(order => (
              <Card key={order.id} className="backdrop-blur-md bg-white/75 border border-white/20">
                <CardContent className="pt-4">
                  <div className="flex items-start justify-between mb-2">
                    <div>
                      <p className="text-sm font-mono font-medium">{order.id}</p>
                      <p className="text-xs text-muted-foreground">{order.customerName}</p>
                    </div>
                    <Badge className={`text-xs ${statusColors[order.status] ?? 'bg-muted text-muted-foreground'}`}>{statusLabels[order.status] ?? order.status}</Badge>
                  </div>
                  <div className="flex items-center gap-4 text-xs text-muted-foreground mb-2">
                    <span className="flex items-center gap-1"><FiMapPin className="w-3 h-3" /> {order.area}</span>
                    <span className="flex items-center gap-1"><FiPackage className="w-3 h-3" /> {order.items} items</span>
                    <span>&#8377;{order.value}</span>
                  </div>

                  {expandedOrder === order.id && (
                    <div className="mt-3 pt-3 border-t space-y-2">
                      <p className="text-xs"><span className="font-medium">Address:</span> {order.address}</p>
                      <p className="text-xs flex items-center gap-1"><FiPhone className="w-3 h-3" /> {order.phone}</p>
                    </div>
                  )}

                  <div className="flex gap-2 mt-3">
                    {order.status === 'assigned' && (
                      <>
                        <Button size="sm" className="flex-1 bg-primary text-white text-xs h-8" onClick={() => handleAccept(order.id)}>Accept</Button>
                        <Button size="sm" variant="outline" className="flex-1 text-xs h-8 text-destructive border-destructive/30" onClick={() => handleReject(order.id)}>Reject</Button>
                      </>
                    )}
                    {order.status !== 'assigned' && order.status !== 'delivered' && (
                      <Button size="sm" className="flex-1 bg-primary text-white text-xs h-8" onClick={() => handleStatusUpdate(order.id)}>
                        {order.status === 'picked_up' ? <><FiTruck className="w-3 h-3 mr-1" /> Mark En Route</> : <><FiCheck className="w-3 h-3 mr-1" /> Mark Delivered</>}
                      </Button>
                    )}
                    <Button size="sm" variant="outline" className="text-xs h-8 px-3" onClick={() => setExpandedOrder(expandedOrder === order.id ? null : order.id)}>
                      {expandedOrder === order.id ? 'Less' : 'More'}
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      )}

      {/* Completed */}
      {completedOrders.length > 0 && (
        <div>
          <h3 className="text-sm font-medium mb-2">Completed Today</h3>
          <div className="space-y-2">
            {completedOrders.map(order => (
              <div key={order.id} className="backdrop-blur-md bg-white/75 border border-white/20 rounded-xl p-3 flex items-center justify-between opacity-70">
                <div>
                  <p className="text-sm font-mono">{order.id}</p>
                  <p className="text-xs text-muted-foreground">{order.customerName} - {order.area}</p>
                </div>
                <Badge className="bg-emerald-100 text-emerald-700 text-xs">Delivered</Badge>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
