import React from 'react'
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { AuthProvider } from '@/hooks/useAuth'
import { Toaster } from 'sonner'

// Components
import { Header } from '@/components/Header'
import { HomePage } from '@/components/pages/HomePage'
import { SearchResultsPage } from '@/components/pages/SearchResultsPage'
import { ProductPage } from '@/components/pages/ProductPage'
import { DashboardPage } from '@/components/pages/DashboardPage'
import { AuthPage } from '@/components/pages/AuthPage'
import { WishlistsPage } from '@/components/pages/WishlistsPage'
import { PriceAlertsPage } from '@/components/pages/PriceAlertsPage'

// Create a client
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 1000 * 60 * 5, // 5 minutes
      retry: 1,
    },
  },
})

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <Router>
          <div className="min-h-screen bg-background">
            <Header />
            <main className="flex-1">
              <Routes>
                <Route path="/" element={<HomePage />} />
                <Route path="/search" element={<SearchResultsPage />} />
                <Route path="/product/:id" element={<ProductPage />} />
                <Route path="/dashboard" element={<DashboardPage />} />
                <Route path="/auth" element={<AuthPage />} />
                <Route path="/wishlists" element={<WishlistsPage />} />
                <Route path="/price-alerts" element={<PriceAlertsPage />} />
              </Routes>
            </main>
            <Toaster 
              position="top-right" 
              toastOptions={{
                style: {
                  background: 'var(--component-bg)',
                  border: '1px solid var(--border)',
                  color: 'var(--text-primary)',
                },
              }}
            />
          </div>
        </Router>
      </AuthProvider>
    </QueryClientProvider>
  )
}

export default App