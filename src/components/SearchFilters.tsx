import React from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'

interface SearchFiltersProps {
  filters: {
    minPrice: string
    maxPrice: string
    category: string
    marketplace: string
    minRating: string
    sortBy: string
  }
  onFiltersChange: (filters: any) => void
}

export function SearchFilters({ filters, onFiltersChange }: SearchFiltersProps) {
  const updateFilter = (key: string, value: string) => {
    onFiltersChange({
      ...filters,
      [key]: value
    })
  }

  const clearFilters = () => {
    onFiltersChange({
      minPrice: '',
      maxPrice: '',
      category: '',
      marketplace: 'all',
      minRating: '',
      sortBy: 'relevance'
    })
  }

  const marketplaces = [
    { value: 'all', label: 'All Marketplaces' },
    { value: 'amazon', label: 'Amazon' },
    { value: 'ebay', label: 'eBay' },
    { value: 'shopify', label: 'Shopify' }
  ]

  const categories = [
    'Electronics',
    'Clothing',
    'Home & Garden',
    'Sports & Outdoors',
    'Books',
    'Toys & Games',
    'Health & Beauty',
    'Automotive'
  ]

  const sortOptions = [
    { value: 'relevance', label: 'Relevance' },
    { value: 'price_low', label: 'Price: Low to High' },
    { value: 'price_high', label: 'Price: High to Low' },
    { value: 'rating', label: 'Highest Rated' },
    { value: 'reviews', label: 'Most Reviews' }
  ]

  return (
    <div className="space-y-6">
      {/* Sort */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Sort By</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2">
          {sortOptions.map((option) => (
            <label key={option.value} className="flex items-center space-x-2 cursor-pointer">
              <input
                type="radio"
                name="sortBy"
                value={option.value}
                checked={filters.sortBy === option.value}
                onChange={(e) => updateFilter('sortBy', e.target.value)}
                className="text-accent focus:ring-accent"
              />
              <span className="text-sm">{option.label}</span>
            </label>
          ))}
        </CardContent>
      </Card>

      {/* Price Range */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Price Range</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <div>
            <label className="text-sm text-text-secondary mb-1 block">Min Price</label>
            <Input
              type="number"
              placeholder="$0"
              value={filters.minPrice}
              onChange={(e) => updateFilter('minPrice', e.target.value)}
            />
          </div>
          <div>
            <label className="text-sm text-text-secondary mb-1 block">Max Price</label>
            <Input
              type="number"
              placeholder="$1000"
              value={filters.maxPrice}
              onChange={(e) => updateFilter('maxPrice', e.target.value)}
            />
          </div>
        </CardContent>
      </Card>

      {/* Marketplace */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Marketplace</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2">
          {marketplaces.map((marketplace) => (
            <label key={marketplace.value} className="flex items-center space-x-2 cursor-pointer">
              <input
                type="radio"
                name="marketplace"
                value={marketplace.value}
                checked={filters.marketplace === marketplace.value}
                onChange={(e) => updateFilter('marketplace', e.target.value)}
                className="text-accent focus:ring-accent"
              />
              <span className="text-sm">{marketplace.label}</span>
            </label>
          ))}
        </CardContent>
      </Card>

      {/* Category */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Category</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap gap-2">
            {categories.map((category) => (
              <Badge
                key={category}
                variant={filters.category === category ? 'default' : 'outline'}
                className="cursor-pointer transition-colors"
                onClick={() => 
                  updateFilter('category', filters.category === category ? '' : category)
                }
              >
                {category}
              </Badge>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Rating */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Minimum Rating</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2">
          {[4, 3, 2, 1].map((rating) => (
            <label key={rating} className="flex items-center space-x-2 cursor-pointer">
              <input
                type="radio"
                name="minRating"
                value={rating.toString()}
                checked={filters.minRating === rating.toString()}
                onChange={(e) => updateFilter('minRating', e.target.value)}
                className="text-accent focus:ring-accent"
              />
              <span className="text-sm">{rating}+ Stars</span>
            </label>
          ))}
        </CardContent>
      </Card>

      {/* Clear Filters */}
      <Button 
        variant="outline" 
        onClick={clearFilters}
        className="w-full"
      >
        Clear All Filters
      </Button>
    </div>
  )
}