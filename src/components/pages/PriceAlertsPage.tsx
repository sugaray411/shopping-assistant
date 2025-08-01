import React from 'react'
import { Bell, Plus } from 'lucide-react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { useAuth } from '@/hooks/useAuth'

export function PriceAlertsPage() {
  const { user } = useAuth()

  if (!user) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Card className="text-center p-8">
          <CardContent>
            <Bell className="h-12 w-12 text-text-secondary mx-auto mb-4" />
            <p className="text-text-secondary mb-4">Please sign in to view your price alerts</p>
            <Button>Sign In</Button>
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-6xl mx-auto px-4 py-8">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-text-primary mb-2">
              Price Alerts
            </h1>
            <p className="text-text-secondary">
              Get notified when prices drop on your favorite products
            </p>
          </div>
        </div>

        {/* Coming Soon */}
        <Card className="text-center py-16">
          <CardContent>
            <Bell className="h-16 w-16 text-text-secondary mx-auto mb-6" />
            <CardTitle className="text-2xl mb-4">Enhanced Price Alerts Coming Soon</CardTitle>
            <CardDescription className="text-lg mb-6">
              We're building a comprehensive price alert system that will notify you instantly when your target prices are reached.
            </CardDescription>
            <p className="text-text-secondary mb-6">
              You can already create price alerts from individual product pages!
            </p>
            <Button variant="outline">
              Browse Products
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}