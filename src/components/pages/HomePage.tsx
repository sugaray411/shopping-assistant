import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Search, Upload, Zap, Shield, TrendingUp, Users } from 'lucide-react'
import { useQuery } from '@tanstack/react-query'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { ProductCard } from '@/components/ProductCard'
import { ImageUploadModal } from '@/components/ImageUploadModal'
import { supabase, Product } from '@/lib/supabase'
import { toast } from 'sonner'

export function HomePage() {
  const navigate = useNavigate()
  const [searchQuery, setSearchQuery] = useState('')
  const [isImageModalOpen, setIsImageModalOpen] = useState(false)

  // Fetch trending products
  const { data: trendingProducts, isLoading: loadingTrending } = useQuery({
    queryKey: ['trending-products'],
    queryFn: async () => {
      const { data, error } = await supabase.functions.invoke('ai-recommendations', {
        body: { type: 'trending' }
      })
      if (error) throw error
      return data.data.recommendations as Product[]
    },
    staleTime: 1000 * 60 * 10, // 10 minutes
  })

  const handleSearch = () => {
    if (searchQuery.trim()) {
      navigate(`/search?q=${encodeURIComponent(searchQuery.trim())}`)
    }
  }

  const handleImageSearch = async (imageFile: File) => {
    try {
      // Convert file to base64
      const reader = new FileReader()
      reader.onloadend = async () => {
        const base64Data = reader.result as string
        
        const { data, error } = await supabase.functions.invoke('image-search', {
          body: {
            imageData: base64Data,
            fileName: imageFile.name
          }
        })
        
        if (error) throw error
        
        // Navigate to search results with image data
        navigate('/search', { 
          state: { 
            imageSearchResults: data.data.searchResults,
            uploadedImageUrl: data.data.uploadedImageUrl,
            recognitionResults: data.data.recognitionResults
          } 
        })
      }
      reader.readAsDataURL(imageFile)
    } catch (error) {
      console.error('Image search error:', error)
      toast.error('Failed to search by image. Please try again.')
    }
  }

  const features = [
    {
      icon: Search,
      title: 'Multi-Marketplace Search',
      description: 'Search across Amazon, eBay, Shopify and more from one place'
    },
    {
      icon: Upload,
      title: 'Image-Based Search',
      description: 'Upload a photo to find similar products using AI recognition'
    },
    {
      icon: Zap,
      title: 'AI-Powered Recommendations',
      description: 'Get personalized product suggestions based on your preferences'
    },
    {
      icon: Shield,
      title: 'Price Alerts',
      description: 'Set price alerts and never miss a deal on your favorite products'
    },
    {
      icon: TrendingUp,
      title: 'Price Tracking',
      description: 'Monitor price history and trends to make informed decisions'
    },
    {
      icon: Users,
      title: 'Smart Comparison',
      description: 'Compare prices, ratings, and reviews across marketplaces'
    }
  ]

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="gradient-hero py-24 px-4">
        <div className="max-w-4xl mx-auto text-center">
          <h1 className="text-5xl font-bold text-brand-primary mb-6">
            Your AI-Powered Shopping Assistant
          </h1>
          <p className="text-xl text-text-secondary mb-8 max-w-2xl mx-auto">
            Search across multiple marketplaces, compare prices, and get personalized recommendations
            all in one intelligent platform.
          </p>
          
          {/* Search Section */}
          <div className="bg-component-bg rounded-xl shadow-card p-8 mb-8">
            <div className="flex flex-col sm:flex-row gap-4 max-w-2xl mx-auto">
              {/* Text Search */}
              <div className="flex-1 relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-text-secondary" />
                <input
                  type="text"
                  placeholder="Search for any product..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
                  className="w-full pl-10 pr-4 py-4 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-accent focus:border-accent text-lg"
                />
              </div>
              
              <Button onClick={handleSearch} size="lg" className="px-8">
                Search
              </Button>
            </div>
            
            <div className="mt-4">
              <Button 
                variant="outline" 
                onClick={() => setIsImageModalOpen(true)}
                className="text-accent border-accent hover:bg-accent hover:text-white"
              >
                <Upload className="h-4 w-4 mr-2" />
                Search by Image
              </Button>
            </div>
          </div>
          
          {/* Quick Stats */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 max-w-2xl mx-auto">
            <div className="text-center">
              <div className="text-3xl font-bold text-accent mb-1">3+</div>
              <div className="text-text-secondary">Marketplaces</div>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold text-accent mb-1">AI</div>
              <div className="text-text-secondary">Powered Search</div>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold text-accent mb-1">24/7</div>
              <div className="text-text-secondary">Price Monitoring</div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 px-4 bg-component-bg">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-brand-primary mb-4">
              Powerful Features for Smart Shopping
            </h2>
            <p className="text-xl text-text-secondary max-w-2xl mx-auto">
              Everything you need to find the best deals and make informed purchasing decisions.
            </p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {features.map((feature, index) => (
              <Card key={index} className="border-border hover:shadow-card transition-all duration-200">
                <CardHeader>
                  <div className="mb-4">
                    <feature.icon className="h-10 w-10 text-accent" />
                  </div>
                  <CardTitle className="text-text-primary">
                    {feature.title}
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <CardDescription className="text-text-secondary">
                    {feature.description}
                  </CardDescription>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Trending Products Section */}
      <section className="py-20 px-4">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-4xl font-bold text-brand-primary mb-4">
              Trending Products
            </h2>
            <p className="text-xl text-text-secondary">
              Discover what's popular across all marketplaces
            </p>
          </div>
          
          {loadingTrending ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {[...Array(8)].map((_, i) => (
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
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {trendingProducts?.slice(0, 8).map((product) => (
                <ProductCard 
                  key={product.id} 
                  product={product}
                  showAddToWishlist={false}
                />
              ))}
            </div>
          )}
          
          <div className="text-center mt-8">
            <Button 
              variant="outline" 
              size="lg"
              onClick={() => navigate('/search')}
            >
              View All Products
            </Button>
          </div>
        </div>
      </section>

      {/* Image Upload Modal */}
      <ImageUploadModal
        isOpen={isImageModalOpen}
        onClose={() => setIsImageModalOpen(false)}
        onImageUpload={handleImageSearch}
      />
    </div>
  )
}