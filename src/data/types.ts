export type CategoryId =
  | 'chaat' | 'dosa' | 'momos' | 'rolls' | 'chole-bhature'
  | 'pav-bhaji' | 'sweets' | 'beverages' | 'south-indian' | 'north-indian'

export interface Category {
  id: CategoryId
  label: string
  glyph: string
  /** two colours used for the illustrated cover */
  colors: [string, string]
}

export interface Locality {
  id: string
  name: string
  lat: number
  lng: number
}

export interface Dish {
  name: string
  price: number
}

export interface Vendor {
  id: string
  name: string
  category: CategoryId
  localityId: string
  landmark: string
  lat: number
  lng: number
  dishes: Dish[]
  /** null when timings are unknown */
  hours: string | null
  addedDaysAgo: number
}

export type Dimension = 'taste' | 'hygiene' | 'value' | 'portion'

export interface Review {
  id: string
  vendorId: string
  author: string
  /** 'me' for reviews written in this browser */
  authorId: string
  overall: number
  dims: Partial<Record<Dimension, number>>
  dish: string | null
  text: string
  photo: string | null
  createdAt: string
  updatedAt?: string
  demo: boolean
}

export interface Suggestion {
  id: string
  name: string
  category: CategoryId
  localityId: string
  address: string
  dish: string
  photo: string | null
  createdAt: string
  status: 'pending'
}

export interface Report {
  reviewId: string
  reason: string
  at: string
}

export interface AnalyticsEvent {
  name: string
  at: string
  props?: Record<string, string | number | boolean>
}

export interface UserProfile {
  name: string
  bio: string
  joinedAt: string
}
