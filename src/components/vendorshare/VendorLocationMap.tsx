'use client'

import { useEffect, useRef, useState } from 'react'
import { ProductLocationMap } from '@/components/listings/ProductLocationMap'

interface VendorLocationMapProps {
  address: string
  lat?: number | null
  lng?: number | null
  /** 紧凑模式：高度减半 */
  compact?: boolean
}

/** 商家位置地图：支持经纬度或地址，优先使用经纬度 */
export function VendorLocationMap({ address, lat, lng, compact }: VendorLocationMapProps) {
  const hasCoords = lat != null && lng != null && !Number.isNaN(lat) && !Number.isNaN(lng)

  if (hasCoords) {
    return (
      <ProductLocationMap
        lat={Number(lat)}
        lng={Number(lng)}
        address={address}
        compact={compact}
      />
    )
  }

  // 仅有地址时使用 embed 或高德 Geocoder
  return <VendorAddressMap address={address} compact={compact} />
}

const DEFAULT_CENTER = { lng: 2.1734035, lat: 41.3850639 }

/** 仅根据地址显示地图（无经纬度时使用） */
function VendorAddressMap({ address, compact }: { address: string; compact?: boolean }) {
  const aspectClass = compact ? 'aspect-[32/9]' : 'aspect-[21/9] sm:aspect-video'
  const [isChina, setIsChina] = useState<boolean | null>(null)
  const [amapReady, setAmapReady] = useState(false)
  const containerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    fetch('/api/geo')
      .then((r) => r.json())
      .then(({ isChina: china }) => setIsChina(china))
      .catch(() => setIsChina(false))
  }, [])

  // 高德地图 + Geocoder 解析地址
  useEffect(() => {
    if (isChina !== true) return
    const key = process.env.NEXT_PUBLIC_AMAP_KEY
    if (!key || !containerRef.current) return

    const loadAndGeocode = () => {
      const AMap = (window as unknown as { AMap: unknown }).AMap
      if (!AMap) return
      const A = AMap as {
        plugin: (names: string[], cb: () => void) => void
        Map: new (el: HTMLElement, o: object) => { add: (l: unknown) => void }
        Geocoder: new () => { getLocation: (addr: string, cb: (status: string, result: { geocodes?: { location?: string }[] }) => void) => void }
        Marker: new (o: { position: [number, number] }) => unknown
      }
      A.plugin(['AMap.Geocoder'], () => {
        const geocoder = new A.Geocoder()
        geocoder.getLocation(address, (status: string, result: { info?: string; geocodes?: { location?: string }[] }) => {
          if (status === 'complete' && result?.info === 'OK' && result?.geocodes?.[0]?.location) {
            const [lng, lat] = result.geocodes[0].location.split(',').map(Number)
            if (!Number.isNaN(lat) && !Number.isNaN(lng)) {
              initAmapWithCenter(key, lat, lng)
              return
            }
          }
          initAmapWithCenter(key, DEFAULT_CENTER.lat, DEFAULT_CENTER.lng)
        })
      })
    }

    const initAmapWithCenter = (k: string, lat: number, lng: number) => {
      const AMap = (window as unknown as { AMap: unknown }).AMap
      if (!AMap || !containerRef.current) return
      const A = AMap as {
        Map: new (el: HTMLElement, o: object) => { add: (l: unknown) => void }
        createDefaultLayer: () => unknown
        Marker: new (o: { position: [number, number] }) => unknown
      }
      const map = new A.Map(containerRef.current, {
        zoom: 14,
        center: [lng, lat],
        layers: [A.createDefaultLayer()],
      })
      map.add(new A.Marker({ position: [lng, lat] }))
      setAmapReady(true)
    }

    if ((window as unknown as { AMap: unknown }).AMap) {
      loadAndGeocode()
      return
    }
    const script = document.createElement('script')
    script.src = `https://webapi.amap.com/maps?v=2.0&key=${key}`
    script.async = true
    script.onload = loadAndGeocode
    document.head.appendChild(script)
    return () => script.remove()
  }, [isChina, address])

  if (isChina === null) {
    return (
      <div className={`${aspectClass} rounded-xl bg-slate-200 animate-pulse flex items-center justify-center`}>
        <span className="text-slate-500 text-sm">加载地图中...</span>
      </div>
    )
  }

  if (isChina && process.env.NEXT_PUBLIC_AMAP_KEY) {
    return (
      <div className={`${aspectClass} rounded-xl overflow-hidden relative border border-slate-200 bg-slate-100`}>
        <div ref={containerRef} className="absolute inset-0 w-full h-full" />
        {!amapReady && (
          <div className="absolute inset-0 flex items-center justify-center bg-slate-100">
            <span className="text-slate-500 text-sm">解析地址中...</span>
          </div>
        )}
      </div>
    )
  }

  // Google Maps embed
  const q = encodeURIComponent(address)
  const googleKey = process.env.NEXT_PUBLIC_GOOGLE_MAPS_KEY
  const url = googleKey
    ? `https://www.google.com/maps/embed/v1/place?key=${googleKey}&q=${q}&zoom=14`
    : `https://maps.google.com/maps?q=${q}&output=embed`

  return (
    <div className={`${aspectClass} rounded-xl overflow-hidden relative border border-slate-200 bg-slate-100`}>
      <iframe
        src={url}
        title="Vendor location"
        className="absolute inset-0 w-full h-full border-0"
        allowFullScreen
        loading="lazy"
        referrerPolicy="no-referrer-when-downgrade"
      />
    </div>
  )
}
