import { createClient } from '@supabase/supabase-js'

const supabaseUrl = 'https://rwwdxuynduuorfqktlkg.supabase.co'
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InJ3d2R4dXluZHV1b3JmcWt0bGtnIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTQwMDgyNDksImV4cCI6MjA2OTU4NDI0OX0._VHKd98WBCmQYG-HuzXtz6cK8CaUYuXZ0DIoLxLRefU'

export const supabase = createClient(supabaseUrl, supabaseAnonKey)

// Types for our database
export interface Product {
  id: string
  external_id?: string
  name: string
  description?: string
  price: number
  currency: string
  image_url?: string
  marketplace: string
  marketplace_url?: string
  category?: string
  brand?: string
  rating?: number
  review_count?: number
  availability?: string
  last_updated?: string
  created_at?: string
}

export interface UserProfile {
  id: string
  user_id: string
  email?: string
  full_name?: string
  avatar_url?: string
  search_preferences?: Record<string, any>
  notification_preferences?: Record<string, any>
  created_at?: string
  updated_at?: string
}

export interface Wishlist {
  id: string
  user_id: string
  name: string
  description?: string
  is_public: boolean
  created_at?: string
  updated_at?: string
}

export interface WishlistItem {
  id: string
  wishlist_id: string
  product_id: string
  added_at?: string
  notes?: string
  product?: Product
}

export interface PriceAlert {
  id: string
  user_id: string
  product_id: string
  target_price: number
  current_price?: number
  is_active: boolean
  notification_sent: boolean
  created_at?: string
  updated_at?: string
  product?: Product
}

export interface SearchHistory {
  id: string
  user_id?: string
  query: string
  filters?: Record<string, any>
  result_count?: number
  search_type?: string
  created_at?: string
}