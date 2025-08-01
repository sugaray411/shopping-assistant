import React from 'react'
import { Link } from 'react-router-dom'
import { Star, Heart, ExternalLink } from 'lucide-react'
import { Card, CardContent, CardFooter } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Product } from '@/lib/supabase'

interface ProductCardProps {
  product: Product & {
    similarity_score?: number
    recommendation_score?: number
    recommendation_reason?: string
  }
  onAddToWishlist?: (product: Product) => void
  showAddToWishlist?: boolean
}

export function ProductCard({ 
  product, 
  onAddToWishlist, 
  showAddToWishlist = true 
}: ProductCardProps) {
  const formatPrice = (price: number, currency: string = 'USD') => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: currency,
    }).format(price)
  }

  const getMarketplaceBadgeColor = (marketplace: string) => {
    switch (marketplace.toLowerCase()) {
      case 'amazon':
        return 'bg-orange-100 text-orange-800 border-orange-200'
      case 'ebay':
        return 'bg-blue-100 text-blue-800 border-blue-200'
      case 'shopify':
        return 'bg-green-100 text-green-800 border-green-200'
      default:
        return 'bg-gray-100 text-gray-800 border-gray-200'
    }
  }

  const renderRating = (rating?: number, reviewCount?: number) => {
    if (!rating) return null
    
    return (
      <div className="flex items-center space-x-1 text-sm">
        <div className="flex items-center">
          {[...Array(5)].map((_, i) => (
            <Star
              key={i}
              className={`h-3 w-3 ${
                i < Math.floor(rating)
                  ? 'text-yellow-400 fill-current'
                  : 'text-gray-300'
              }`}
            />
          ))}
        </div>
        <span className="text-text-secondary font-medium">{rating}</span>
        {reviewCount && (
          <span className="text-text-secondary">({reviewCount.toLocaleString()})</span>
        )}
      </div>
    )
  }

  return (
    <Card className="group hover:shadow-lg transition-all duration-200 animate-fade-in">
      <CardContent className="p-4">
        {/* Product Image */}
        <div className="relative aspect-square mb-3 overflow-hidden rounded-lg bg-gray-100">
          <img
            src={product.image_url || '/placeholder-product.jpg'}
            alt={product.name}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-200"
            onError={(e) => {
              (e.target as HTMLImageElement).src = 'https://images.unsplash.com/photo-1560472355-536de3962603?w=400'
            }}
          />
          
          {/* Marketplace Badge */}
          <Badge 
            className={`absolute top-2 left-2 ${getMarketplaceBadgeColor(product.marketplace)}`}
            variant="outline"
          >
            {product.marketplace}
          </Badge>
          
          {/* Wishlist Button */}
          {showAddToWishlist && onAddToWishlist && (
            <Button
              size="icon"
              variant="ghost"
              className="absolute top-2 right-2 h-8 w-8 bg-white/80 hover:bg-white"
              onClick={(e) => {
                e.preventDefault()
                e.stopPropagation()
                onAddToWishlist(product)
              }}
            >
              <Heart className="h-4 w-4" />
            </Button>
          )}
        </div>

        {/* Product Info */}
        <div className="space-y-2">
          <h3 className="font-semibold text-text-primary line-clamp-2 group-hover:text-accent transition-colors">
            {product.name}
          </h3>
          
          {product.description && (
            <p className="text-sm text-text-secondary line-clamp-2">
              {product.description}
            </p>
          )}
          
          {/* Rating */}
          {renderRating(product.rating, product.review_count)}
          
          {/* Price */}
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <span className="text-xl font-bold text-text-primary">
                {formatPrice(product.price, product.currency)}
              </span>
            </div>
            
            {product.availability && (
              <Badge 
                variant={product.availability === 'in_stock' ? 'default' : 'destructive'}
                className="text-xs"
              >
                {product.availability === 'in_stock' ? 'In Stock' : 'Out of Stock'}
              </Badge>
            )}
          </div>
          
          {/* Brand */}
          {product.brand && (
            <p className="text-sm text-text-secondary">
              by <span className="font-medium">{product.brand}</span>
            </p>
          )}
          
          {/* Recommendation Reason */}
          {product.recommendation_reason && (
            <p className="text-xs text-accent bg-accent/10 px-2 py-1 rounded">
              {product.recommendation_reason}
            </p>
          )}
        </div>
      </CardContent>
      
      <CardFooter className="p-4 pt-0 flex space-x-2">
        <Button asChild className="flex-1">
          <Link to={`/product/${product.id}`}>
            View Details
          </Link>
        </Button>
        
        {product.marketplace_url && (
          <Button variant="outline" size="icon" asChild>
            <a 
              href={product.marketplace_url} 
              target="_blank" 
              rel="noopener noreferrer"
              className="flex items-center justify-center"
            >
              <ExternalLink className="h-4 w-4" />
            </a>
          </Button>
        )}
      </CardFooter>
    </Card>
  )
}