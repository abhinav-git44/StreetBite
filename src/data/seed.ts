/*
 * DEMO DATASET — every vendor, location and review in this file is fictional.
 * Locality names are real Bengaluru neighbourhoods so the pilot framing reads
 * naturally, but vendor names, landmarks, coordinates, prices and reviews are
 * invented and must be replaced with verified data before any real pilot.
 */
import type { Category, Locality, Review, Vendor, Dimension } from './types'

export const CATEGORIES: Category[] = [
  { id: 'chaat', label: 'Chaat', glyph: '🥙', colors: ['#F59E0B', '#B45309'] },
  { id: 'dosa', label: 'Dosa', glyph: '🫓', colors: ['#EAB308', '#A16207'] },
  { id: 'momos', label: 'Momos', glyph: '🥟', colors: ['#F2E8DC', '#C9B49A'] },
  { id: 'rolls', label: 'Rolls', glyph: '🌯', colors: ['#EF4444', '#991B1B'] },
  { id: 'chole-bhature', label: 'Chole Bhature', glyph: '🫘', colors: ['#D97706', '#7C2D12'] },
  { id: 'pav-bhaji', label: 'Pav Bhaji', glyph: '🍛', colors: ['#F97316', '#9A3412'] },
  { id: 'sweets', label: 'Sweets', glyph: '🍮', colors: ['#EC4899', '#9D174D'] },
  { id: 'beverages', label: 'Beverages', glyph: '🍵', colors: ['#84CC16', '#3F6212'] },
  { id: 'south-indian', label: 'South Indian', glyph: '🍚', colors: ['#10B981', '#065F46'] },
  { id: 'north-indian', label: 'North Indian', glyph: '🍲', colors: ['#B91C1C', '#450A0A'] },
]

export const LOCALITIES: Locality[] = [
  { id: 'jayanagar', name: 'Jayanagar', lat: 12.9308, lng: 77.5838 },
  { id: 'vv-puram', name: 'VV Puram', lat: 12.9480, lng: 77.5720 },
  { id: 'malleshwaram', name: 'Malleshwaram', lat: 13.0035, lng: 77.5710 },
  { id: 'koramangala', name: 'Koramangala', lat: 12.9352, lng: 77.6245 },
  { id: 'indiranagar', name: 'Indiranagar', lat: 12.9719, lng: 77.6412 },
  { id: 'hsr', name: 'HSR Layout', lat: 12.9116, lng: 77.6474 },
  { id: 'shivajinagar', name: 'Shivajinagar', lat: 12.9857, lng: 77.6050 },
]

type V = Omit<Vendor, 'lat' | 'lng'> & { d: [number, number] }

const raw: V[] = [
  { id: 'v01', name: 'Ramu Anna Chaat Cart', category: 'chaat', localityId: 'vv-puram', landmark: 'Demo location · food street, east end', d: [1, 2],
    dishes: [{ name: 'Masala Puri', price: 50 }, { name: 'Pani Puri', price: 40 }, { name: 'Dahi Papdi', price: 60 }], hours: '5:00 pm – 10:30 pm', addedDaysAgo: 40 },
  { id: 'v02', name: 'Thatte Corner', category: 'dosa', localityId: 'vv-puram', landmark: 'Demo location · near temple gate', d: [-2, 1],
    dishes: [{ name: 'Benne Dosa', price: 70 }, { name: 'Thatte Idli', price: 45 }, { name: 'Rava Dosa', price: 75 }], hours: '6:30 am – 11:30 am, 5 pm – 9 pm', addedDaysAgo: 38 },
  { id: 'v03', name: 'Kaveri Holige Stall', category: 'sweets', localityId: 'vv-puram', landmark: 'Demo location · middle of the lane', d: [2, -1],
    dishes: [{ name: 'Obbattu (Holige)', price: 40 }, { name: 'Jalebi', price: 50 }, { name: 'Gulab Jamun', price: 40 }], hours: '4:00 pm – 10:00 pm', addedDaysAgo: 35 },
  { id: 'v04', name: 'Sri Ganesha Akki Roti', category: 'south-indian', localityId: 'vv-puram', landmark: 'Demo location · corner by bus stop', d: [0, -3],
    dishes: [{ name: 'Akki Roti', price: 50 }, { name: 'Ragi Roti', price: 55 }, { name: 'Avarekalu Usli', price: 60 }], hours: '7:00 am – 12:00 pm', addedDaysAgo: 30 },
  { id: 'v05', name: 'Bhaiya Pav Bhaji', category: 'pav-bhaji', localityId: 'jayanagar', landmark: 'Demo location · 4th Block, outside complex', d: [2, 1],
    dishes: [{ name: 'Butter Pav Bhaji', price: 90 }, { name: 'Masala Pav', price: 60 }, { name: 'Tawa Pulao', price: 100 }], hours: '5:30 pm – 11:00 pm', addedDaysAgo: 33 },
  { id: 'v06', name: 'Shanti Filter Coffee Cart', category: 'beverages', localityId: 'jayanagar', landmark: 'Demo location · near park entrance', d: [-1, -2],
    dishes: [{ name: 'Filter Coffee', price: 25 }, { name: 'Badam Milk', price: 40 }, { name: 'Ginger Tea', price: 20 }], hours: '6:00 am – 10:00 am', addedDaysAgo: 29 },
  { id: 'v07', name: 'Delhi Wale Chole Bhature', category: 'chole-bhature', localityId: 'jayanagar', landmark: 'Demo location · 9th Block main road', d: [3, -2],
    dishes: [{ name: 'Chole Bhature', price: 120 }, { name: 'Chole Kulche', price: 100 }, { name: 'Lassi', price: 50 }], hours: '11:00 am – 4:00 pm', addedDaysAgo: 22 },
  { id: 'v08', name: 'Gowda Benne Masala', category: 'dosa', localityId: 'jayanagar', landmark: 'Demo location · behind shopping complex', d: [-3, 2],
    dishes: [{ name: 'Benne Masala Dosa', price: 80 }, { name: 'Set Dosa', price: 60 }], hours: null, addedDaysAgo: 6 },
  { id: 'v09', name: 'Malleshwaram Mandakki', category: 'chaat', localityId: 'malleshwaram', landmark: 'Demo location · 8th Cross', d: [1, 1],
    dishes: [{ name: 'Churumuri', price: 30 }, { name: 'Masala Mandakki', price: 35 }, { name: 'Sev Puri', price: 45 }], hours: '4:30 pm – 9:30 pm', addedDaysAgo: 27 },
  { id: 'v10', name: 'Annapoorna Idli Cart', category: 'south-indian', localityId: 'malleshwaram', landmark: 'Demo location · near market', d: [-2, 0],
    dishes: [{ name: 'Idli Vada', price: 40 }, { name: 'Kesari Bath', price: 35 }, { name: 'Khara Bath', price: 35 }], hours: '6:30 am – 11:00 am', addedDaysAgo: 31 },
  { id: 'v11', name: 'Kalyan Badam Milk', category: 'beverages', localityId: 'malleshwaram', landmark: 'Demo location · 15th Cross', d: [2, -2],
    dishes: [{ name: 'Hot Badam Milk', price: 35 }, { name: 'Rose Milk', price: 35 }, { name: 'Kokum Juice', price: 30 }], hours: '5:00 pm – 11:00 pm', addedDaysAgo: 12 },
  { id: 'v12', name: 'Margosa Mysore Pak', category: 'sweets', localityId: 'malleshwaram', landmark: 'Demo location · Margosa Road corner', d: [0, 3],
    dishes: [{ name: 'Mysore Pak', price: 30 }, { name: 'Dharwad Peda', price: 25 }], hours: null, addedDaysAgo: 3 },
  { id: 'v13', name: 'Tashi Momo Point', category: 'momos', localityId: 'koramangala', landmark: 'Demo location · 5th Block, near college', d: [1, -1],
    dishes: [{ name: 'Steamed Veg Momos', price: 70 }, { name: 'Chicken Momos', price: 100 }, { name: 'Fried Momos', price: 90 }, { name: 'Thukpa', price: 120 }], hours: '12:00 pm – 11:00 pm', addedDaysAgo: 36 },
  { id: 'v14', name: 'Roll Express', category: 'rolls', localityId: 'koramangala', landmark: 'Demo location · 6th Block lane', d: [-2, 2],
    dishes: [{ name: 'Paneer Kathi Roll', price: 110 }, { name: 'Egg Roll', price: 80 }, { name: 'Chicken Tikka Roll', price: 140 }], hours: '1:00 pm – 12:00 am', addedDaysAgo: 34 },
  { id: 'v15', name: 'Punjabi Tadka Cart', category: 'north-indian', localityId: 'koramangala', landmark: 'Demo location · 7th Block, opposite gym', d: [3, 1],
    dishes: [{ name: 'Rajma Chawal', price: 110 }, { name: 'Aloo Paratha', price: 80 }, { name: 'Dal Makhani Rice', price: 120 }], hours: '12:00 pm – 3:30 pm, 7 pm – 10:30 pm', addedDaysAgo: 25 },
  { id: 'v16', name: 'Mumbai Masala Pav', category: 'pav-bhaji', localityId: 'koramangala', landmark: 'Demo location · near water tank', d: [-1, -3],
    dishes: [{ name: 'Pav Bhaji', price: 90 }, { name: 'Vada Pav', price: 40 }, { name: 'Dabeli', price: 45 }], hours: '4:00 pm – 11:00 pm', addedDaysAgo: 19 },
  { id: 'v17', name: 'Sikkim Steam House', category: 'momos', localityId: 'indiranagar', landmark: 'Demo location · 12th Main side lane', d: [1, 2],
    dishes: [{ name: 'Pork Momos', price: 120 }, { name: 'Veg Momos', price: 80 }, { name: 'Laphing', price: 70 }], hours: '5:00 pm – 11:30 pm', addedDaysAgo: 28 },
  { id: 'v18', name: 'CMH Road Chaat Bhandar', category: 'chaat', localityId: 'indiranagar', landmark: 'Demo location · near metro exit', d: [-2, -1],
    dishes: [{ name: 'Ragda Pattice', price: 70 }, { name: 'Bhel Puri', price: 50 }, { name: 'Aloo Tikki', price: 60 }], hours: '4:00 pm – 10:00 pm', addedDaysAgo: 24 },
  { id: 'v19', name: 'Kolkata Kathi Junction', category: 'rolls', localityId: 'indiranagar', landmark: 'Demo location · 100 Ft Road service lane', d: [2, -2],
    dishes: [{ name: 'Double Egg Chicken Roll', price: 150 }, { name: 'Mutton Roll', price: 180 }, { name: 'Veg Roll', price: 90 }], hours: '6:00 pm – 1:00 am', addedDaysAgo: 9 },
  { id: 'v20', name: 'Nimbu Soda Wala', category: 'beverages', localityId: 'indiranagar', landmark: 'Demo location · outside park', d: [0, 3],
    dishes: [{ name: 'Masala Soda', price: 30 }, { name: 'Sugarcane Juice', price: 40 }], hours: '11:00 am – 8:00 pm', addedDaysAgo: 2 },
  { id: 'v21', name: 'Andhra Pesarattu Stop', category: 'dosa', localityId: 'hsr', landmark: 'Demo location · Sector 2 market', d: [1, 1],
    dishes: [{ name: 'Pesarattu Upma', price: 80 }, { name: 'Onion Uttapam', price: 70 }, { name: 'Ghee Karam Dosa', price: 85 }], hours: '7:00 am – 11:30 am', addedDaysAgo: 26 },
  { id: 'v22', name: 'Bihari Litti Corner', category: 'north-indian', localityId: 'hsr', landmark: 'Demo location · near 27th Main signal', d: [-2, 1],
    dishes: [{ name: 'Litti Chokha', price: 70 }, { name: 'Sattu Sharbat', price: 40 }], hours: '5:00 pm – 10:00 pm', addedDaysAgo: 15 },
  { id: 'v23', name: 'HSR Amritsari Kulcha', category: 'chole-bhature', localityId: 'hsr', landmark: 'Demo location · Sector 7 lane', d: [2, -2],
    dishes: [{ name: 'Amritsari Kulcha', price: 120 }, { name: 'Chole Bhature', price: 110 }], hours: '8:00 am – 2:00 pm', addedDaysAgo: 5 },
  { id: 'v24', name: 'Bismillah Sulaimani Cart', category: 'beverages', localityId: 'shivajinagar', landmark: 'Demo location · near the market lane', d: [1, -1],
    dishes: [{ name: 'Sulaimani Tea', price: 20 }, { name: 'Irani Chai', price: 25 }, { name: 'Osmania Biscuit', price: 10 }], hours: '6:00 am – 11:00 pm', addedDaysAgo: 32 },
  { id: 'v25', name: 'Shivaji Seekh & Rolls', category: 'rolls', localityId: 'shivajinagar', landmark: 'Demo location · evening food lane', d: [-1, 2],
    dishes: [{ name: 'Seekh Roll', price: 120 }, { name: 'Chicken Shawarma', price: 110 }], hours: '6:30 pm – 12:30 am', addedDaysAgo: 21 },
  { id: 'v26', name: 'Phirni Ghar', category: 'sweets', localityId: 'shivajinagar', landmark: 'Demo location · beside bakery', d: [2, 2],
    dishes: [{ name: 'Phirni', price: 40 }, { name: 'Sheer Khurma', price: 60 }, { name: 'Malpua', price: 50 }], hours: '5:00 pm – 11:00 pm', addedDaysAgo: 14 },
]

// Offsets are in "steps" of ~250 m so distances feel realistic inside a locality.
const STEP = 0.00225
export const VENDORS: Vendor[] = raw.map(({ d, ...v }) => {
  const loc = LOCALITIES.find((l) => l.id === v.localityId)!
  return { ...v, lat: loc.lat + d[0] * STEP, lng: loc.lng + d[1] * STEP }
})

/* ---------- demo reviews (deterministic, clearly flagged demo:true) ---------- */

function rng(seed: number) {
  let s = seed >>> 0
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0
    return s / 4294967296
  }
}

const AUTHORS = ['Ananya R.', 'Karthik S.', 'Meera P.', 'Rahul V.', 'Divya N.', 'Arjun K.', 'Sneha M.', 'Vikram B.',
  'Priya D.', 'Nikhil G.', 'Fatima Z.', 'Suresh H.', 'Lakshmi T.', 'Rohan J.', 'Aisha K.', 'Manoj C.']

const GOOD = [
  'Worth the queue. Came here after a long day and it hit the spot.',
  'Consistently good every time I have been. Fresh and hot.',
  'Generous portion for the price. The chutney is the star.',
  'Clean counter and the vendor uses gloves. Will come back.',
  'Best I have had in this area so far. Go early before it gets crowded.',
  'Simple, tasty and quick. Exactly what street food should be.',
]
const MID = [
  'Tasty but a bit oily today. Prices have gone up slightly.',
  'Decent, nothing special. Long wait in the evening.',
  'Good taste, but the area around the cart could be cleaner.',
  'Portion felt small for the price. Flavour was fine.',
]
const LOW = [
  'Was cold when served and the plate was not clean. Disappointed.',
  'Too much salt and waited 25 minutes. Not going again soon.',
]

/** number of demo reviews per vendor — deliberately uneven to show cold-start states */
const COUNTS: Record<string, number> = {
  v01: 9, v02: 11, v03: 5, v04: 6, v05: 8, v06: 7, v07: 4, v08: 1, v09: 6, v10: 10, v11: 3, v12: 0,
  v13: 12, v14: 7, v15: 5, v16: 4, v17: 8, v18: 5, v19: 2, v20: 0, v21: 6, v22: 3, v23: 1, v24: 9, v25: 6, v26: 4,
}
/** a per-vendor quality bias so averages differ */
const BIAS: Record<string, number> = { v02: 0.6, v13: 0.5, v10: 0.5, v01: 0.3, v24: 0.4, v16: -0.6, v07: -0.3, v22: 0.2, v14: -0.2 }

const clamp = (n: number) => Math.max(1, Math.min(5, Math.round(n)))

export function buildDemoReviews(now = Date.now()): Review[] {
  const out: Review[] = []
  VENDORS.forEach((v, vi) => {
    const r = rng(vi * 97 + 13)
    const n = COUNTS[v.id] ?? 3
    const bias = BIAS[v.id] ?? 0
    for (let i = 0; i < n; i++) {
      const base = 3.7 + bias + (r() - 0.5) * 2.2
      const overall = clamp(base)
      const dims: Partial<Record<Dimension, number>> = {}
      ;(['taste', 'hygiene', 'value', 'portion'] as Dimension[]).forEach((d) => {
        if (r() > 0.15) dims[d] = clamp(base + (r() - 0.5) * 1.6 + (d === 'hygiene' ? -0.3 : 0))
      })
      const pool = overall >= 4 ? GOOD : overall === 3 ? MID : LOW
      const text = r() > 0.12 ? pool[Math.floor(r() * pool.length)] : ''
      const daysAgo = Math.floor(r() * Math.min(60, v.addedDaysAgo + 1))
      out.push({
        id: `d-${v.id}-${i}`,
        vendorId: v.id,
        author: AUTHORS[Math.floor(r() * AUTHORS.length)],
        authorId: `demo-${i}`,
        overall,
        dims,
        dish: r() > 0.25 ? v.dishes[Math.floor(r() * v.dishes.length)].name : null,
        text,
        photo: null,
        createdAt: new Date(now - daysAgo * 86400000 - Math.floor(r() * 86400000)).toISOString(),
        demo: true,
      })
    }
  })
  return out
}
