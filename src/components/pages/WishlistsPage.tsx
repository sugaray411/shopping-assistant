import React from 'react'
import { Heart, Plus } from 'lucide-react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { useAuth } from '@/hooks/useAuth'

export function WishlistsPage() {
  const { user } = useAuth()

  if (!user) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Card className="text-center p-8">
          <CardContent>
            <Heart className="h-12 w-12 text-text-secondary mx-auto mb-4" />
            <p className="text-text-secondary mb-4">Please sign in to view your wishlists</p>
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
              My Wishlists
            </h1>
            <p className="text-text-secondary">
              Keep track of products you love
            </p>
          </div>
          
          <Button>
            <Plus className="h-4 w-4 mr-2" />
            Create Wishlist
          </Button>
        </div>

        {/* Coming Soon */}
        <Card className="text-center py-16">
          <CardContent>
            <Heart className="h-16 w-16 text-text-secondary mx-auto mb-6" />
            <CardTitle className="text-2xl mb-4">Wishlists Coming Soon</CardTitle>
            <CardDescription className="text-lg mb-6">
              We're working on an amazing wishlist feature that will let you save and organize your favorite products.
            </CardDescription>
            <p className="text-text-secondary">
              In the meantime, you can continue browsing and discovering great products!
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}