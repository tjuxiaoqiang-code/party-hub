'use client'

import { useEffect, useRef, useState } from 'react'

// Barcelona 中心点
const DEFAULT_CENTER = { lng: 2.1734035, lat: 41.3850639 }
const DEFAULT_ZOOM = 12

type MapType = 'map' | 'satellite'

export function VendorMap() {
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

  useEffect(() => {
    fetch('/api/geo')
      .then((r) => r.json())
      .then(({ isChina: china }) => setIsChina(china))
      .catch(() => setIsChina(false))
  }, [])

  // 高德地图：根据 mapType 切换图层
  const prevMapTypeRef = useRef<MapType | null>(null)
  useEffect(() => {
    if (!mapRef.current || !amapLoaded) return
    if (prevMapTypeRef.current === mapType) return
    // 初始化时已是地图模式，仅记录状态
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

  // 加载高德地图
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
    return () => {
      script.remove()
    }
  }, [isChina])

  function initAmap(key: string) {
    const AMap = (window as unknown as { AMap: unknown }).AMap
    if (!AMap || !containerRef.current) return
    const A = AMap as {
      Map: new (el: HTMLElement, opts: object) => { add: (l: unknown) => void; remove: (l: unknown) => void }
      createDefaultLayer: () => unknown
      TileLayer: { Satellite: new () => unknown; RoadNet: new () => unknown }
    }
    const defaultLayer = A.createDefaultLayer()
    const satelliteLayer = new A.TileLayer.Satellite()
    const roadNetLayer = new A.TileLayer.RoadNet()
    const map = new A.Map(containerRef.current, {
      zoom: DEFAULT_ZOOM,
      center: [DEFAULT_CENTER.lng, DEFAULT_CENTER.lat],
      layers: [defaultLayer],
    })
    mapRef.current = { map, defaultLayer, satelliteLayer, roadNetLayer }
    setAmapLoaded(true)
  }

  const toggleButtons = (
    <div className="absolute top-3 left-3 z-10 flex gap-2">
      <button
        type="button"
        onClick={() => setMapType('map')}
        className={`px-3 py-1.5 rounded-md text-sm font-medium shadow transition ${
          mapType === 'map' ? 'bg-white text-slate-900' : 'bg-white/80 text-slate-600 hover:bg-white'
        }`}
      >
        地图
      </button>
      <button
        type="button"
        onClick={() => setMapType('satellite')}
        className={`px-3 py-1.5 rounded-md text-sm font-medium shadow transition ${
          mapType === 'satellite' ? 'bg-white text-slate-900' : 'bg-white/80 text-slate-600 hover:bg-white'
        }`}
      >
        卫星图像
      </button>
    </div>
  )

  if (isChina === null) {
    return (
      <div className="aspect-[21/9] relative bg-slate-200 flex items-center justify-center">
        <span className="text-slate-500">加载地图中...</span>
      </div>
    )
  }

  if (isChina) {
    const key = process.env.NEXT_PUBLIC_AMAP_KEY
    if (!key) {
      return (
        <div className="aspect-[21/9] relative bg-slate-200 flex items-center justify-center">
          {toggleButtons}
          <p className="text-slate-600 text-sm">
            请在 .env.local 中配置 NEXT_PUBLIC_AMAP_KEY 以使用高德地图
          </p>
        </div>
      )
    }
    return (
      <div className="aspect-[21/9] relative bg-slate-100">
        <div ref={containerRef} className="absolute inset-0 w-full h-full" />
        {toggleButtons}
      </div>
    )
  }

  // Google Maps（非中国）
  const googleKey = process.env.NEXT_PUBLIC_GOOGLE_MAPS_KEY
  const googleMaptype = mapType === 'satellite' ? 'satellite' : 'roadmap'

  if (!googleKey) {
    // 无 API key 时使用基础 embed（仅地图，无卫星切换）
    const fallbackUrl =
      mapType === 'satellite'
        ? 'https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d95777.339063!2d2.1734035!3d41.3850639!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x12a4a2dcd83dfb93%3A0x9bd8aac21bc3c680!2sBarcelona!5e1!3m2!1sen!2sus'
        : 'https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d95777.339063!2d2.1734035!3d41.3850639!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x12a4a2dcd83dfb93%3A0x9bd8aac21bc3c680!2sBarcelona!5e0!3m2!1sen!2sus'
    return (
      <div className="aspect-[21/9] relative">
        <iframe
          key={googleMaptype}
          src={fallbackUrl}
          title="Map"
          className="absolute inset-0 w-full h-full border-0"
          allowFullScreen
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
        />
        {toggleButtons}
      </div>
    )
  }

  const googleEmbedUrl = `https://www.google.com/maps/embed/v1/place?key=${googleKey}&q=Barcelona,Spain&maptype=${googleMaptype}&zoom=${DEFAULT_ZOOM}`
  return (
    <div className="aspect-[21/9] relative">
      <iframe
        key={googleMaptype}
        src={googleEmbedUrl}
        title="Map"
        className="absolute inset-0 w-full h-full border-0"
        allowFullScreen
        loading="lazy"
        referrerPolicy="no-referrer-when-downgrade"
      />
      {toggleButtons}
    </div>
  )
}
