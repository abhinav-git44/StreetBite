import { CATEGORIES, LOCALITIES, VENDORS } from '../data/seed'
import type { Dimension, Review, Vendor } from '../data/types'

export const DIMENSIONS: { id: Dimension | 'overall'; label: string; hint: string }[] = [
  { id: 'taste', label: 'Taste', hint: 'How good was the food?' },
  { id: 'hygiene', label: 'Hygiene', hint: 'Your impression of cleanliness' },
  { id: 'value', label: 'Value for money', hint: 'Worth what you paid?' },
  { id: 'portion', label: 'Portion size', hint: 'Enough for the price?' },
]

/** below this many reviews a vendor is shown as "New" and is kept out of Top rated */
export const MIN_REVIEWS_FOR_SCORE = 3
const PRIOR_MEAN = 3.6
const PRIOR_WEIGHT = 4

export interface VendorStats {
  count: number
  avg: number
  /** Bayesian-smoothed score used for ranking so one 5★ review can't top the chart */
  rankScore: number
  dims: Record<Dimension, { avg: number; count: number }>
  distribution: number[] // index 0 => 1★ ... 4 => 5★
  recent14: number
  lastReviewAt: string | null
  avgPrice: number
  isNew: boolean
}

export function computeStats(vendor: Vendor, reviews: Review[], hiddenIds: Set<string>): VendorStats {
  const rs = reviews.filter((r) => r.vendorId === vendor.id && !hiddenIds.has(r.id))
  const count = rs.length
  const sum = rs.reduce((a, r) => a + r.overall, 0)
  const avg = count ? sum / count : 0
  const rankScore = (sum + PRIOR_MEAN * PRIOR_WEIGHT) / (count + PRIOR_WEIGHT)
  const dims = {} as VendorStats['dims']
  ;(['taste', 'hygiene', 'value', 'portion'] as Dimension[]).forEach((d) => {
    const vals = rs.map((r) => r.dims[d]).filter((x): x is number => typeof x === 'number')
    dims[d] = { avg: vals.length ? vals.reduce((a, b) => a + b, 0) / vals.length : 0, count: vals.length }
  })
  const distribution = [0, 0, 0, 0, 0]
  rs.forEach((r) => distribution[r.overall - 1]++)
  const cutoff = Date.now() - 14 * 86400000
  const recent14 = rs.filter((r) => new Date(r.createdAt).getTime() > cutoff).length
  const lastReviewAt = rs.reduce<string | null>((a, r) => (!a || r.createdAt > a ? r.createdAt : a), null)
  const avgPrice = vendor.dishes.reduce((a, d) => a + d.price, 0) / vendor.dishes.length
  return { count, avg, rankScore, dims, distribution, recent14, lastReviewAt, avgPrice, isNew: count < MIN_REVIEWS_FOR_SCORE }
}

export function priceBand(avg: number): { band: 1 | 2 | 3; label: string } {
  if (avg < 60) return { band: 1, label: '₹' }
  if (avg <= 110) return { band: 2, label: '₹₹' }
  return { band: 3, label: '₹₹₹' }
}

export function priceRange(v: Vendor) {
  const ps = v.dishes.map((d) => d.price)
  return `₹${Math.min(...ps)}–${Math.max(...ps)}`
}

export const categoryOf = (id: string) => CATEGORIES.find((c) => c.id === id)!
export const localityOf = (id: string) => LOCALITIES.find((l) => l.id === id)!
export const vendorById = (id: string) => VENDORS.find((v) => v.id === id)

export function distanceKm(a: { lat: number; lng: number }, b: { lat: number; lng: number }) {
  const R = 6371
  const dLat = ((b.lat - a.lat) * Math.PI) / 180
  const dLng = ((b.lng - a.lng) * Math.PI) / 180
  const x = Math.sin(dLat / 2) ** 2 + Math.cos((a.lat * Math.PI) / 180) * Math.cos((b.lat * Math.PI) / 180) * Math.sin(dLng / 2) ** 2
  return 2 * R * Math.asin(Math.sqrt(x))
}

export function fmtDistance(km: number) {
  return km < 1 ? `${Math.round(km * 1000 / 50) * 50} m` : `${km.toFixed(1)} km`
}

export function timeAgo(iso: string) {
  const s = (Date.now() - new Date(iso).getTime()) / 1000
  if (s < 60) return 'just now'
  if (s < 3600) return `${Math.floor(s / 60)} min ago`
  if (s < 86400) return `${Math.floor(s / 3600)} h ago`
  const d = Math.floor(s / 86400)
  if (d === 1) return 'yesterday'
  if (d < 30) return `${d} days ago`
  return new Date(iso).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })
}

/** loose name comparison used to catch duplicate vendor suggestions */
export function normalizeName(s: string) {
  return s.toLowerCase().replace(/[^a-z0-9]/g, '').replace(/(stall|cart|corner|point|shop|wala|wale)/g, '')
}
