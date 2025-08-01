import React from 'react'
import { Link } from 'react-router-dom'
import { Search, Heart, Bell, TrendingUp, ShoppingBag, Star } from 'lucide-react'
import { useQuery } from '@tanstack/react-query'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { ProductCard } from '@/components/ProductCard'
import { useAuth } from '@/hooks/useAuth'
import { supabase, Product } from '@/lib/supabase'

export function DashboardPage() {
  const { user } = useAuth()

  // Fetch user's recent search history
  const { data: searchHistory } = useQuery({
    queryKey: ['search-history', user?.id],
    queryFn: async () => {
      if (!user) return []
      const { data, error } = await supabase
        .from('search_history')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false })
        .limit(5)
      if (error) throw error
      return data
    },
    enabled: !!user
  })

  // Fetch personalized recommendations
  const { data: recommendations } = useQuery({
    queryKey: ['recommendations', user?.id],
    queryFn: async () => {
      const { data, error } = await supabase.functions.invoke('ai-recommendations', {
        body: { 
          userId: user?.id,
          type: 'personalized' 
        }
      })
      if (error) throw error
      return data.data.recommendations as Product[]
    },
    enabled: !!user
  })

  // Fetch user's active price alerts
  const { data: priceAlerts } = useQuery({
    queryKey: ['price-alerts', user?.id],
    queryFn: async () => {
      if (!user) return []
      const { data, error } = await supabase.functions.invoke('price-tracking', {
        method: 'GET',
        body: { action: 'get_alerts' },
        headers: {
          Authorization: `Bearer ${(await supabase.auth.getSession()).data.session?.access_token}`
        }
      })
      if (error) throw error
      return data.data.alerts || []
    },
    enabled: !!user
  })

  // Fetch user's wishlists count
  const { data: wishlistsCount } = useQuery({
    queryKey: ['wishlists-count', user?.id],
    queryFn: async () => {
      if (!user) return 0
      const { count, error } = await supabase
        .from('wishlists')
        .select('*', { count: 'exact', head: true })
        .eq('user_id', user.id)
      if (error) throw error
      return count || 0
    },
    enabled: !!user
  })

  if (!user) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Card className="text-center p-8">
          <CardContent>
            <p className="text-text-secondary mb-4">Please sign in to view your dashboard</p>
            <Button asChild>
              <Link to="/auth">Sign In</Link>
            </Button>
          </CardContent>
        </Card>
      </div>
    )
  }

  const dashboardStats = [
    {
      title: 'Active Price Alerts',
      value: priceAlerts?.length || 0,
      icon: Bell,
      description: 'Get notified when prices drop',
      href: '/price-alerts'
    },
    {
      title: 'Wishlists',
      value: wishlistsCount || 0,
      icon: Heart,
      description: 'Saved products you love',
      href: '/wishlists'
    },
    {
      title: 'Recent Searches',
      value: searchHistory?.length || 0,
      icon: Search,
      description: 'Your search history',
      href: '/search'
    }
  ]

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-6xl mx-auto px-4 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-text-primary mb-2">
            Welcome back, {user.user_metadata?.full_name || user.email?.split('@')[0]}!
          </h1>
          <p className="text-text-secondary">
            Here's what's happening with your shopping activity
          </p>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          {dashboardStats.map((stat, index) => (
            <Link key={index} to={stat.href} className="block">
              <Card className="hover:shadow-card transition-shadow cursor-pointer">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium text-text-secondary">
                    {stat.title}
                  </CardTitle>
                  <stat.icon className="h-4 w-4 text-text-secondary" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-text-primary">{stat.value}</div>
                  <p className="text-xs text-text-secondary mt-1">
                    {stat.description}
                  </p>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Recent Search History */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <Search className="h-5 w-5 mr-2 text-accent" />
                Recent Searches
              </CardTitle>
              <CardDescription>
                Your latest product searches
              </CardDescription>
            </CardHeader>
            <CardContent>
              {searchHistory && searchHistory.length > 0 ? (
                <div className="space-y-3">
                  {searchHistory.slice(0, 5).map((search: any) => (
                    <div key={search.id} className="flex items-center justify-between py-2 border-b border-border last:border-0">
                      <div className="flex-1">
                        <p className="font-medium text-text-primary">{search.query}</p>
                        <div className="flex items-center text-sm text-text-secondary mt-1">
                          <Badge variant="outline" className="mr-2">
                            {search.search_type}
                          </Badge>
                          <span>{search.result_count} results</span>
                        </div>
                      </div>
                      <Button 
                        variant="ghost" 
                        size="sm"
                        asChild
                      >
                        <Link to={`/search?q=${encodeURIComponent(search.query)}`}>
                          Search Again
                        </Link>
                      </Button>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-4">
                  <p className="text-text-secondary mb-4">No recent searches</p>
                  <Button variant="outline" asChild>
                    <Link to="/">
                      Start Searching
                    </Link>
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Active Price Alerts */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <Bell className="h-5 w-5 mr-2 text-accent" />
                Price Alerts
              </CardTitle>
              <CardDescription>
                Products you're watching for price drops
              </CardDescription>
            </CardHeader>
            <CardContent>
              {priceAlerts && priceAlerts.length > 0 ? (
                <div className="space-y-3">
                  {priceAlerts.slice(0, 3).map((alert: any) => (
                    <div key={alert.id} className="flex items-center justify-between py-2 border-b border-border last:border-0">
                      <div className="flex-1">
                        <p className="font-medium text-text-primary line-clamp-1">
                          {alert.product?.name || 'Product'}
                        </p>
                        <div className="flex items-center text-sm text-text-secondary mt-1">
                          <span>Target: ${alert.target_price}</span>
                          <span className="mx-2">•</span>
                          <span>Current: ${alert.current_price}</span>
                        </div>
                      </div>
                      <Badge 
                        variant={alert.current_price <= alert.target_price ? 'default' : 'secondary'}
                      >
                        {alert.current_price <= alert.target_price ? 'Target Reached!' : 'Watching'}
                      </Badge>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-4">
                  <p className="text-text-secondary mb-4">No active price alerts</p>
                  <Button variant="outline" asChild>
                    <Link to="/price-alerts">
                      Create Alert
                    </Link>
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Personalized Recommendations */}
        {recommendations && recommendations.length > 0 && (
          <div className="mt-8">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold text-text-primary">
                Recommended for You
              </h2>
              <Button variant="outline" asChild>
                <Link to="/search">
                  View All
                </Link>
              </Button>
            </div>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {recommendations.slice(0, 4).map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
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