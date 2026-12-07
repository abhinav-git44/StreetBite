import { useMemo } from 'react'
import { VENDORS } from '../data/seed'
import type { Vendor } from '../data/types'
import { computeStats, distanceKm, localityOf, type VendorStats } from './ratings'
import { allReviews, useStore } from './store'

export interface VendorRow { vendor: Vendor; stats: VendorStats; km: number }

export function useHiddenIds() {
  const reports = useStore((s) => s.reports)
  return useMemo(() => new Set(reports.map((r) => r.reviewId)), [reports])
}

export function useOrigin() {
  const localityId = useStore((s) => s.localityId)
  const coords = useStore((s) => s.coords)
  return useMemo(() => {
    if (coords) return coords
    const l = localityOf(localityId ?? 'jayanagar')
    return { lat: l.lat, lng: l.lng }
  }, [localityId, coords])
}

export function useVendorRows(): VendorRow[] {
  const myReviews = useStore((s) => s.myReviews)
  const hidden = useHiddenIds()
  const origin = useOrigin()
  return useMemo(() => {
    const reviews = allReviews()
    return VENDORS.map((v) => ({ vendor: v, stats: computeStats(v, reviews, hidden), km: distanceKm(origin, v) }))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [myReviews, hidden, origin])
}
