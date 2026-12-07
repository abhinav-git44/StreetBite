import AsyncStorage from '@react-native-async-storage/async-storage'
import { useSyncExternalStore } from 'react'
import { buildDemoReviews } from '../data/seed'
import type { AnalyticsEvent, Report, Review, Suggestion, UserProfile } from '../data/types'

/**
 * Local demonstration data layer (AsyncStorage on device, localStorage on web).
 * Shape mirrors the planned Supabase tables so the persistence layer can be swapped here.
 */
export interface State {
  version: 1
  seedEpoch: number
  onboarded: boolean
  localityId: string | null
  coords: { lat: number; lng: number } | null
  user: UserProfile
  myReviews: Review[]
  saved: string[]
  recent: string[]
  recentSearches: string[]
  suggestions: Suggestion[]
  reports: Report[]
  events: AnalyticsEvent[]
  simulateOffline: boolean
  tipDismissed: boolean
}

const KEY = 'streetbite:v1'

function fresh(): State {
  return {
    version: 1, seedEpoch: Date.now(), onboarded: false, localityId: null, coords: null,
    user: { name: 'Guest foodie', bio: '', joinedAt: new Date().toISOString() },
    myReviews: [], saved: [], recent: [], recentSearches: [], suggestions: [], reports: [], events: [], simulateOffline: false, tipDismissed: false,
  }
}

export let storageAvailable = true
let state: State = fresh()
let demoReviews: Review[] = buildDemoReviews(state.seedEpoch)
const listeners = new Set<() => void>()
let writeTimer: ReturnType<typeof setTimeout> | null = null

export async function hydrate() {
  try {
    const raw = await AsyncStorage.getItem(KEY)
    if (raw) {
      const parsed = JSON.parse(raw) as State
      if (parsed.version === 1) state = { ...fresh(), ...parsed }
    }
  } catch {
    storageAvailable = false
  }
  demoReviews = buildDemoReviews(state.seedEpoch)
  cacheKey = null
  listeners.forEach((l) => l())
}

function persist() {
  if (writeTimer) clearTimeout(writeTimer)
  writeTimer = setTimeout(() => {
    AsyncStorage.setItem(KEY, JSON.stringify(state)).catch(() => { storageAvailable = false })
  }, 150)
}

export function setState(fn: (s: State) => State) {
  state = fn(state)
  persist()
  listeners.forEach((l) => l())
}

export const getState = () => state

export function useStore<T>(select: (s: State) => T): T {
  return useSyncExternalStore(
    (cb) => { listeners.add(cb); return () => { listeners.delete(cb) } },
    () => select(state),
    () => select(state),
  )
}

let cacheKey: Review[] | null = null
let cacheVal: Review[] = []
export function allReviews(s: State = state): Review[] {
  if (cacheKey !== s.myReviews) {
    cacheKey = s.myReviews
    cacheVal = [...demoReviews, ...s.myReviews]
  }
  return cacheVal
}

export async function resetDemo() {
  try { await AsyncStorage.removeItem(KEY) } catch { /* ignore */ }
  state = fresh()
  demoReviews = buildDemoReviews(state.seedEpoch)
  cacheKey = null
  listeners.forEach((l) => l())
}

export function track(name: string, props?: AnalyticsEvent['props']) {
  setState((s) => ({ ...s, events: [...s.events.slice(-499), { name, at: new Date().toISOString(), props }] }))
}

export const uid = () => Math.random().toString(36).slice(2, 10)

export function toggleSave(vendorId: string) {
  const isSaved = state.saved.includes(vendorId)
  setState((s) => ({ ...s, saved: isSaved ? s.saved.filter((x) => x !== vendorId) : [vendorId, ...s.saved] }))
  track(isSaved ? 'vendor_unsaved' : 'vendor_saved', { vendorId })
  return !isSaved
}

export function markVisited(vendorId: string) {
  setState((s) => ({ ...s, recent: [vendorId, ...s.recent.filter((x) => x !== vendorId)].slice(0, 12) }))
}

export function fakeRequest<T>(fn: () => T, ms = 700): Promise<T> {
  return new Promise((resolve, reject) => {
    setTimeout(() => (state.simulateOffline ? reject(new Error('offline')) : resolve(fn())), ms)
  })
}
