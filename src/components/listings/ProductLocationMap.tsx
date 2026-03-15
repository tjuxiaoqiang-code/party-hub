'use client'

import { useEffect, useRef, useState } from 'react'

type MapType = 'map' | 'satellite'

interface ProductLocationMapProps {
  lat: number
  lng: number
  address?: string
  /** 紧凑模式：高度减半 */
  compact?: boolean
}

export function ProductLocationMap({ lat, lng, address, compact }: ProductLocationMapProps) {
  const aspectClass = compact ? 'aspect-[32/9]' : 'aspect-video'
  const [isChina, setIsChina] = useState<boolean | null>(null)
  const [mapType, setMapType] = useState<MapType>('map')
  const [amapLoaded, setAmapLoaded] = useState(false)
  const containerRef = useRef<HTMLDivElement>(null)
  const mapRef = useRef<{
    map: { add: (l: unknown) => void; remove: (l: unknown) => void }
    defaultLayer: unknown
    satelliteLayer: unknown
    roadNetLayer: unknown
  } | null>(null)
  const prevMapTypeRef = useRef<MapType | null>(null)

  useEffect(() => {
    fetch('/api/geo')
      .then((r) => r.json())
      .then(({ isChina: china }) => setIsChina(china))
      .catch(() => setIsChina(false))
  }, [])

  useEffect(() => {
    if (!mapRef.current || !amapLoaded) return
    if (prevMapTypeRef.current === mapType) return
    if (prevMapTypeRef.current === null && mapType === 'map') {
      prevMapTypeRef.current = 'map'
      return
    }
    prevMapTypeRef.current = mapType
    const { map, defaultLayer, satelliteLayer, roadNetLayer } = mapRef.current
    if (mapType === 'satellite') {
      map.remove(defaultLayer)
      map.add(satelliteLayer)
      map.add(roadNetLayer)
    } else {
      map.remove(satelliteLayer)
      map.remove(roadNetLayer)
      map.add(defaultLayer)
    }
  }, [amapLoaded, mapType])

  useEffect(() => {
    if (isChina !== true) return
    const key = process.env.NEXT_PUBLIC_AMAP_KEY
    if (!key) {
      setAmapLoaded(false)
      return
    }
    if ((window as unknown as { AMap: unknown }).AMap) {
      initAmap(key)
      return
    }
    const script = document.createElement('script')
    script.src = `https://webapi.amap.com/maps?v=2.0&key=${key}`
    script.async = true
    script.onload = () => initAmap(key)
    document.head.appendChild(script)
    return () => script.remove()
  }, [isChina])

  function initAmap(key: string) {
    const AMap = (window as unknown as { AMap: unknown }).AMap
    if (!AMap || !containerRef.current) return
    const A = AMap as {
      Map: new (el: HTMLElement, o: object) => { add: (l: unknown) => void; remove: (l: unknown) => void }
      createDefaultLayer: () => unknown
      TileLayer: { Satellite: new () => unknown; RoadNet: new () => unknown }
      Marker: new (o: { position: [number, number] }) => unknown
    }
    const defaultLayer = A.createDefaultLayer()
    const satelliteLayer = new A.TileLayer.Satellite()
    const roadNetLayer = new A.TileLayer.RoadNet()
    const map = new A.Map(containerRef.current, {
      zoom: 14,
      center: [lng, lat],
      layers: [defaultLayer],
    })
    const marker = new A.Marker({ position: [lng, lat] })
    map.add(marker)
    mapRef.current = { map, defaultLayer, satelliteLayer, roadNetLayer }
    setAmapLoaded(true)
  }

  const toggleButtons = (
    <div className="absolute top-2 left-2 z-10 flex gap-1">
      <button
        type="button"
        onClick={() => setMapType('map')}
        className={`px-2 py-1 rounded text-xs font-medium shadow ${mapType === 'map' ? 'bg-white' : 'bg-white/80'}`}
      >
        地图
      </button>
      <button
        type="button"
        onClick={() => setMapType('satellite')}
        className={`px-2 py-1 rounded text-xs font-medium shadow ${mapType === 'satellite' ? 'bg-white' : 'bg-white/80'}`}
      >
        卫星图像
      </button>
    </div>
  )

  if (isChina === null) {
    return <div className={`${aspectClass} rounded-lg bg-slate-200 animate-pulse`} />
  }

  if (isChina && process.env.NEXT_PUBLIC_AMAP_KEY) {
    return (
      <div className={`${aspectClass} rounded-lg overflow-hidden relative bg-slate-100`}>
        <div ref={containerRef} className="absolute inset-0 w-full h-full" />
        {toggleButtons}
      </div>
    )
  }

  const q = encodeURIComponent(address || `${lat},${lng}`)
  const maptype = mapType === 'satellite' ? 'satellite' : 'roadmap'
  const url = process.env.NEXT_PUBLIC_GOOGLE_MAPS_KEY
    ? `https://www.google.com/maps/embed/v1/place?key=${process.env.NEXT_PUBLIC_GOOGLE_MAPS_KEY}&q=${q}&maptype=${maptype}&zoom=14`
    : `https://www.google.com/maps/embed?pb=!1m14!1m12!1m3!1d1000!2d${lng}!3d${lat}!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!5e${maptype === 'satellite' ? '1' : '0'}!3m2!1sen!2sus`

  return (
    <div className={`${aspectClass} rounded-lg overflow-hidden relative`}>
      <iframe key={maptype} src={url} title="Product location" className="absolute inset-0 w-full h-full border-0" allowFullScreen loading="lazy" />
      {toggleButtons}
    </div>
  )
}
