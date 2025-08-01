import React, { useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { Star, Heart, Bell, ExternalLink, ArrowLeft, TrendingUp } from 'lucide-react'
import { useQuery } from '@tanstack/react-query'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { ProductCard } from '@/components/ProductCard'
import { supabase, Product } from '@/lib/supabase'
import { toast } from 'sonner'

export function ProductPage() {
  const { id } = useParams<{ id: string }>()
  const [priceAlertTarget, setPriceAlertTarget] = useState('')

  // Fetch product details
  const { data: product, isLoading, error } = useQuery({
    queryKey: ['product', id],
    queryFn: async () => {
      if (!id) throw new Error('Product ID is required')
      
      const { data, error } = await supabase
        .from('products')
        .select('*')
        .eq('id', id)
        .maybeSingle()
      
      if (error) throw error
      if (!data) throw new Error('Product not found')
      
      return data as Product
    },
    enabled: !!id
  })

  // Fetch similar products
  const { data: similarProducts } = useQuery({
    queryKey: ['similar-products', id],
    queryFn: async () => {
      if (!id) return []
      
      const { data, error } = await supabase.functions.invoke('ai-recommendations', {
        body: { 
          productId: id,
          type: 'similar' 
        }
      })
      
      if (error) throw error
      return data.data.recommendations as Product[]
    },
    enabled: !!id
  })

  // Fetch price history
  const { data: priceHistory } = useQuery({
    queryKey: ['price-history', id],
    queryFn: async () => {
      if (!id) return []
      
      const { data, error } = await supabase.functions.invoke('price-tracking', {
        body: { 
          action: 'get_price_history',
          productId: id,
          days: 30
        }
      })
      
      if (error) throw error
      return data.data.history || []
    },
    enabled: !!id
  })

  const handleCreatePriceAlert = async () => {
    if (!priceAlertTarget || !product) {
      toast.error('Please enter a target price')
      return
    }

    const targetPrice = parseFloat(priceAlertTarget)
    if (isNaN(targetPrice) || targetPrice <= 0) {
      toast.error('Please enter a valid price')
      return
    }

    try {
      const session = await supabase.auth.getSession()
      if (!session.data.session) {
        toast.error('Please sign in to create price alerts')
        return
      }

      const { data, error } = await supabase.functions.invoke('price-tracking', {
        body: {
          action: 'create_alert',
          productId: product.id,
          targetPrice: targetPrice
        },
        headers: {
          Authorization: `Bearer ${session.data.session.access_token}`
        }
      })

      if (error) throw error
      
      toast.success('Price alert created successfully!')
      setPriceAlertTarget('')
    } catch (error: any) {
      toast.error(error.message || 'Failed to create price alert')
    }
  }

  const formatPrice = (price: number, currency: string = 'USD') => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: currency,
    }).format(price)
  }

  const renderRating = (rating?: number, reviewCount?: number) => {
    if (!rating) return null
    
    return (
      <div className="flex items-center space-x-2">
        <div className="flex items-center">
          {[...Array(5)].map((_, i) => (
            <Star
              key={i}
              className={`h-4 w-4 ${
                i < Math.floor(rating)
                  ? 'text-yellow-400 fill-current'
                  : 'text-gray-300'
              }`}
            />
          ))}
        </div>
        <span className="font-medium">{rating}</span>
        {reviewCount && (
          <span className="text-text-secondary">({reviewCount.toLocaleString()} reviews)</span>
        )}
      </div>
    )
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background">
        <div className="max-w-6xl mx-auto px-4 py-8">
          <div className="animate-pulse">
            <div className="h-8 bg-gray-200 rounded w-1/4 mb-8"></div>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              <div className="aspect-square bg-gray-200 rounded-lg"></div>
              <div className="space-y-4">
                <div className="h-8 bg-gray-200 rounded w-3/4"></div>
                <div className="h-4 bg-gray-200 rounded w-1/2"></div>
                <div className="h-6 bg-gray-200 rounded w-1/4"></div>
              </div>
            </div>
          </div>
        </div>
      </div>
    )
  }

  if (error || !product) {
    return (
      <div className="min-h-screen bg-background">
        <div className="max-w-6xl mx-auto px-4 py-8">
          <Card className="text-center py-12">
            <CardContent>
              <p className="text-destructive mb-4">Product not found</p>
              <Button asChild>
                <Link to="/">
                  <ArrowLeft className="h-4 w-4 mr-2" />
                  Back to Home
                </Link>
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-6xl mx-auto px-4 py-8">
        {/* Breadcrumb */}
        <div className="mb-6">
          <Button variant="ghost" asChild>
            <Link to="/search">
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back to Search
            </Link>
          </Button>
        </div>

        {/* Product Details */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-12">
          {/* Product Image */}
          <div className="space-y-4">
            <div className="aspect-square rounded-lg overflow-hidden bg-gray-100">
              <img
                src={product.image_url || 'https://images.unsplash.com/photo-1560472355-536de3962603?w=600'}
                alt={product.name}
                className="w-full h-full object-cover"
                onError={(e) => {
                  (e.target as HTMLImageElement).src = 'https://images.unsplash.com/photo-1560472355-536de3962603?w=600'
                }}
              />
            </div>
          </div>

          {/* Product Info */}
          <div className="space-y-6">
            <div>
              <div className="flex items-start justify-between mb-2">
                <h1 className="text-3xl font-bold text-text-primary pr-4">
                  {product.name}
                </h1>
                <Badge className="shrink-0">
                  {product.marketplace}
                </Badge>
              </div>
              
              {product.brand && (
                <p className="text-lg text-text-secondary mb-4">
                  by <span className="font-medium">{product.brand}</span>
                </p>
              )}
              
              {renderRating(product.rating, product.review_count)}
            </div>

            {/* Price */}
            <div className="border-t border-b border-border py-6">
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-4xl font-bold text-text-primary">
                    {formatPrice(product.price, product.currency)}
                  </div>
                  <p className="text-text-secondary mt-1">
                    Price from {product.marketplace}
                  </p>
                </div>
                
                <Badge 
                  variant={product.availability === 'in_stock' ? 'default' : 'destructive'}
                  className="text-sm px-3 py-1"
                >
                  {product.availability === 'in_stock' ? 'In Stock' : 'Out of Stock'}
                </Badge>
              </div>
            </div>

            {/* Actions */}
            <div className="space-y-4">
              {product.marketplace_url && (
                <Button size="lg" className="w-full" asChild>
                  <a 
                    href={product.marketplace_url} 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="flex items-center justify-center"
                  >
                    View on {product.marketplace}
                    <ExternalLink className="ml-2 h-4 w-4" />
                  </a>
                </Button>
              )}
              
              <div className="flex space-x-3">
                <Button variant="outline" className="flex-1">
                  <Heart className="h-4 w-4 mr-2" />
                  Add to Wishlist
                </Button>
              </div>
            </div>

            {/* Price Alert */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center text-lg">
                  <Bell className="h-5 w-5 mr-2 text-accent" />
                  Price Alert
                </CardTitle>
                <CardDescription>
                  Get notified when the price drops below your target
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex space-x-2">
                  <input
                    type="number"
                    placeholder="Target price ($)"
                    value={priceAlertTarget}
                    onChange={(e) => setPriceAlertTarget(e.target.value)}
                    className="flex-1 px-3 py-2 border border-border rounded-md focus:outline-none focus:ring-2 focus:ring-accent"
                  />
                  <Button onClick={handleCreatePriceAlert}>
                    Create Alert
                  </Button>
                </div>
                <p className="text-sm text-text-secondary">
                  Current price: {formatPrice(product.price, product.currency)}
                </p>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Tabs */}
        <Tabs defaultValue="description" className="mb-12">
          <TabsList>
            <TabsTrigger value="description">Description</TabsTrigger>
            <TabsTrigger value="price-history">Price History</TabsTrigger>
          </TabsList>
          
          <TabsContent value="description" className="mt-6">
            <Card>
              <CardContent className="pt-6">
                {product.description ? (
                  <p className="text-text-primary leading-relaxed">
                    {product.description}
                  </p>
                ) : (
                  <p className="text-text-secondary italic">
                    No description available for this product.
                  </p>
                )}
              </CardContent>
            </Card>
          </TabsContent>
          
          <TabsContent value="price-history" className="mt-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <TrendingUp className="h-5 w-5 mr-2 text-accent" />
                  Price History (Last 30 Days)
                </CardTitle>
              </CardHeader>
              <CardContent>
                {priceHistory && priceHistory.length > 0 ? (
                  <div className="space-y-2">
                    {priceHistory.slice(0, 10).map((entry: any) => (
                      <div key={entry.id} className="flex justify-between items-center py-2 border-b border-border last:border-0">
                        <span className="text-text-secondary">
                          {new Date(entry.recorded_at).toLocaleDateString()}
                        </span>
                        <span className="font-medium">
                          {formatPrice(entry.price, product.currency)}
                        </span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-text-secondary text-center py-8">
                    No price history available
                  </p>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>

        {/* Similar Products */}
        {similarProducts && similarProducts.length > 0 && (
          <div>
            <h2 className="text-2xl font-bold text-text-primary mb-6">
              Similar Products
            </h2>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {similarProducts.map((similarProduct) => (
                <ProductCard
                  key={similarProduct.id}
                  product={similarProduct}
                  showAddToWishlist={false}
                />
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}