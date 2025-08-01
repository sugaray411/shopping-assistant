import React, { useState, useEffect } from 'react'
import { useLocation, useSearchParams } from 'react-router-dom'
import { Filter, Grid3X3, List, SortAsc } from 'lucide-react'
import { useQuery } from '@tanstack/react-query'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { ProductCard } from '@/components/ProductCard'
import { SearchFilters } from '@/components/SearchFilters'
import { supabase, Product } from '@/lib/supabase'
import { toast } from 'sonner'

export function SearchResultsPage() {
  const location = useLocation()
  const [searchParams] = useSearchParams()
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid')
  const [showFilters, setShowFilters] = useState(false)
  const [filters, setFilters] = useState({
    minPrice: '',
    maxPrice: '',
    category: '',
    marketplace: 'all',
    minRating: '',
    sortBy: 'relevance'
  })

  // Get search query from URL params
  const searchQuery = searchParams.get('q') || ''
  
  // Get image search results from navigation state
  const imageSearchResults = location.state?.imageSearchResults
  const uploadedImageUrl = location.state?.uploadedImageUrl
  const recognitionResults = location.state?.recognitionResults

  // Search products
  const { data: searchResults, isLoading, error, refetch } = useQuery({
    queryKey: ['search-products', searchQuery, filters],
    queryFn: async () => {
      if (imageSearchResults) {
        // Return image search results directly
        return imageSearchResults as Product[]
      }
      
      if (!searchQuery) {
        return []
      }

      const { data, error } = await supabase.functions.invoke('product-search', {
        body: {
          query: searchQuery,
          filters: filters,
          marketplace: filters.marketplace
        }
      })
      
      if (error) throw error
      return data.data.results as Product[]
    },
    enabled: !!(searchQuery || imageSearchResults),
    staleTime: 1000 * 60 * 5, // 5 minutes
  })

  // Update search when filters change (but not for image search)
  useEffect(() => {
    if (searchQuery && !imageSearchResults) {
      refetch()
    }
  }, [filters, searchQuery, imageSearchResults, refetch])

  const handleAddToWishlist = async (product: Product) => {
    // This would be implemented with actual wishlist functionality
    toast.success(`${product.name} added to wishlist!`)
  }

  const filteredResults = searchResults || []

  if (error) {
    return (
      <div className="min-h-screen bg-background px-4 py-8">
        <div className="max-w-6xl mx-auto">
          <Card className="text-center py-12">
            <CardContent>
              <p className="text-destructive mb-4">Failed to load search results</p>
              <Button onClick={() => refetch()}>Try Again</Button>
            </CardContent>
          </Card>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-6xl mx-auto px-4 py-8">
        {/* Search Header */}
        <div className="mb-8">
          {imageSearchResults ? (
            <div className="space-y-4">
              <h1 className="text-3xl font-bold text-text-primary">
                Image Search Results
              </h1>
              
              {recognitionResults && (
                <Card className="bg-accent/5 border-accent/20">
                  <CardHeader>
                    <CardTitle className="text-lg text-text-primary flex items-center">
                      AI Recognition Results
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <div>
                      <p className="text-sm font-medium text-text-secondary mb-2">Detected Objects:</p>
                      <div className="flex flex-wrap gap-2">
                        {recognitionResults.detectedObjects?.map((object: string, index: number) => (
                          <Badge key={index} variant="secondary">
                            {object}
                          </Badge>
                        ))}
                      </div>
                    </div>
                    
                    <div>
                      <p className="text-sm font-medium text-text-secondary mb-2">Categories:</p>
                      <div className="flex flex-wrap gap-2">
                        {recognitionResults.categories?.map((category: string, index: number) => (
                          <Badge key={index} variant="outline">
                            {category}
                          </Badge>
                        ))}
                      </div>
                    </div>
                    
                    {recognitionResults.confidence && (
                      <p className="text-sm text-text-secondary">
                        Confidence: {(recognitionResults.confidence * 100).toFixed(1)}%
                      </p>
                    )}
                  </CardContent>
                </Card>
              )}
            </div>
          ) : (
            <div>
              <h1 className="text-3xl font-bold text-text-primary mb-2">
                Search Results for "{searchQuery}"
              </h1>
              <p className="text-text-secondary">
                {filteredResults.length} products found
              </p>
            </div>
          )}
        </div>

        {/* Controls Bar */}
        <div className="flex items-center justify-between mb-6 bg-component-bg rounded-lg p-4 border border-border">
          <div className="flex items-center space-x-4">
            <Button
              variant={showFilters ? 'default' : 'outline'}
              size="sm"
              onClick={() => setShowFilters(!showFilters)}
              className="hidden sm:flex"
            >
              <Filter className="h-4 w-4 mr-2" />
              Filters
            </Button>
            
            <div className="text-sm text-text-secondary">
              {filteredResults.length} results
            </div>
          </div>
          
          <div className="flex items-center space-x-2">
            <Button
              variant={viewMode === 'grid' ? 'default' : 'outline'}
              size="icon"
              onClick={() => setViewMode('grid')}
              className="h-8 w-8"
            >
              <Grid3X3 className="h-4 w-4" />
            </Button>
            <Button
              variant={viewMode === 'list' ? 'default' : 'outline'}
              size="icon"
              onClick={() => setViewMode('list')}
              className="h-8 w-8"
            >
              <List className="h-4 w-4" />
            </Button>
          </div>
        </div>

        <div className="flex gap-6">
          {/* Filters Sidebar */}
          {showFilters && !imageSearchResults && (
            <div className="w-64 shrink-0">
              <SearchFilters
                filters={filters}
                onFiltersChange={setFilters}
              />
            </div>
          )}

          {/* Results */}
          <div className="flex-1">
            {isLoading ? (
              <div className={`grid gap-6 ${
                viewMode === 'grid' 
                  ? 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3' 
                  : 'grid-cols-1'
              }`}>
                {[...Array(6)].map((_, i) => (
                  <Card key={i} className="animate-pulse">
                    <CardContent className="p-4">
                      <div className="aspect-square bg-gray-200 rounded-lg mb-4"></div>
                      <div className="space-y-2">
                        <div className="h-4 bg-gray-200 rounded w-3/4"></div>
                        <div className="h-3 bg-gray-200 rounded w-1/2"></div>
                        <div className="h-6 bg-gray-200 rounded w-1/3"></div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            ) : filteredResults.length === 0 ? (
              <Card className="text-center py-12">
                <CardContent>
                  <p className="text-text-secondary mb-4">No products found</p>
                  <p className="text-sm text-text-secondary mb-6">
                    Try adjusting your search query or filters
                  </p>
                  <Button variant="outline" onClick={() => setFilters({
                    minPrice: '',
                    maxPrice: '',
                    category: '',
                    marketplace: 'all',
                    minRating: '',
                    sortBy: 'relevance'
                  })}>
                    Clear Filters
                  </Button>
                </CardContent>
              </Card>
            ) : (
              <div className={`grid gap-6 animate-fade-in ${
                viewMode === 'grid' 
                  ? 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3' 
                  : 'grid-cols-1'
              }`}>
                {filteredResults.map((product) => (
                  <ProductCard
                    key={product.id}
                    product={product}
                    onAddToWishlist={handleAddToWishlist}
                  />
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}