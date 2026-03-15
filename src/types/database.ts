export type UserRole = 'user' | 'vendor' | 'admin'
export type ListingCondition = 'new' | 'used'
export type OrderStatus = 'pending' | 'paid' | 'completed' | 'cancelled' | 'refunded'
export type ListingStatus = 'active' | 'sold' | 'removed'

export type CategoryId =
  | 'wedding'
  | 'birthday'
  | 'balloon'
  | 'event-props'
  | 'tables-chairs'
  | 'lighting'
  | 'photo-booth'
  | 'beauty'

export interface Category {
  id: CategoryId
  name: string
  slug: string
  icon: string | null
}

export interface Profile {
  id: string
  full_name: string | null
  avatar_url: string | null
  location: string | null
  role: UserRole
  is_banned: boolean
  seller_rating: number | null
  total_reviews: number
  created_at: string
  updated_at: string
}

export interface Listing {
  id: string
  seller_id: string
  title: string
  description: string | null
  price: number
  category_id: CategoryId
  location: string
  condition: ListingCondition
  availability: boolean
  status: ListingStatus
  is_featured: boolean
  created_at: string
  updated_at: string
  seller?: Profile | null
  listing_photos?: ListingPhoto[]
  category?: Category | null
  sku?: string | null
  original_price?: number | null
  brand?: string | null
  tags?: string[] | null
  location_lat?: number | null
  location_lng?: number | null
  inventory?: number | null
  rating?: number | null
  votes_count?: number | null
}

export interface ListingPhoto {
  id: string
  listing_id: string
  url: string
  sort_order: number
  created_at: string
}

export interface Favorite {
  user_id: string
  listing_id: string
  created_at: string
  listings?: Listing | null
}

export type FulfillmentStatus = 'ready' | 'shipped' | 'received'

export interface Order {
  id: string
  buyer_id: string
  seller_id: string
  listing_id: string
  amount: number
  stripe_payment_intent_id: string | null
  stripe_payment_status: string | null
  status: OrderStatus
  order_number: string | null
  fulfillment_status: FulfillmentStatus | null
  created_at: string
  updated_at: string
  listings?: Listing | null
  buyer?: Profile | null
  seller?: Profile | null
}

export interface Review {
  id: string
  order_id: string
  reviewer_id: string
  reviewee_id: string
  rating: number
  comment: string | null
  created_at: string
  reviewer?: Profile | null
}

export interface Chat {
  id: string
  listing_id: string
  buyer_id: string
  seller_id: string
  created_at: string
  updated_at: string
  listings?: Listing | null
  messages?: Message[]
}

export interface Message {
  id: string
  chat_id: string
  sender_id: string
  content: string
  read_at: string | null
  created_at: string
  sender?: Profile | null
}

export const CATEGORIES: { id: CategoryId; name: string; slug: string; icon: string }[] = [
  { id: 'wedding', name: 'Wedding decorations', slug: 'wedding-decorations', icon: '💒' },
  { id: 'birthday', name: 'Birthday party supplies', slug: 'birthday-party-supplies', icon: '🎂' },
  { id: 'balloon', name: 'Balloon decorations', slug: 'balloon-decorations', icon: '🎈' },
  { id: 'event-props', name: 'Event props', slug: 'event-props', icon: '🎪' },
  { id: 'tables-chairs', name: 'Party tables & chairs', slug: 'party-tables-chairs', icon: '🪑' },
  { id: 'lighting', name: 'Lighting equipment', slug: 'lighting-equipment', icon: '💡' },
  { id: 'photo-booth', name: 'Photo booth props', slug: 'photo-booth-props', icon: '📸' },
  { id: 'beauty', name: 'Beauty', slug: 'beauty', icon: '💄' },
]

export const CONDITION_LABELS: Record<ListingCondition, string> = {
  new: 'New',
  used: 'Used',
}

export const ORDER_STATUS_LABELS: Record<OrderStatus, string> = {
  pending: 'Pending',
  paid: 'Paid',
  completed: 'Completed',
  cancelled: 'Cancelled',
  refunded: 'Refunded',
}
