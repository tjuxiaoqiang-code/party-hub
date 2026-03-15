import { NextResponse } from 'next/server'
import { headers } from 'next/headers'

/**
 * 根据用户 IP 地址选择地图服务商：
 * - 中国 IP → 高德地图
 * - 非中国 IP → Google Maps
 */
export async function GET() {
  try {
    const h = await headers()

    // 1. 优先使用 Vercel 提供的 geo 信息（部署在 Vercel 时）
    const vercelCountry = h.get('x-vercel-ip-country')
    if (vercelCountry) {
      return NextResponse.json({ country: vercelCountry, isChina: vercelCountry === 'CN' })
    }

    // 2. 环境变量强制指定（用于本地调试）
    const forced = process.env.NEXT_PUBLIC_MAP_PROVIDER
    if (forced === 'amap' || forced === 'gaode') {
      return NextResponse.json({ country: 'CN', isChina: true })
    }
    if (forced === 'google') {
      return NextResponse.json({ country: 'US', isChina: false })
    }

    // 3. 根据客户端 IP 调用 IP 地理位置 API
    const clientIp =
      h.get('x-forwarded-for')?.split(',')[0]?.trim() ||
      h.get('x-real-ip') ||
      h.get('cf-connecting-ip') ||
      ''

    if (clientIp && !['127.0.0.1', '::1', 'localhost'].includes(clientIp)) {
      try {
        const res = await fetch(
          `http://ip-api.com/json/${encodeURIComponent(clientIp)}?fields=status,countryCode`,
          { signal: AbortSignal.timeout(3000) }
        )
        const data = (await res.json()) as { status?: string; countryCode?: string }
        if (data.status === 'success' && data.countryCode) {
          return NextResponse.json({
            country: data.countryCode,
            isChina: data.countryCode === 'CN',
          })
        }
      } catch {
        // IP API 失败时继续使用默认值
      }
    }

    // 4. 本地调试（localhost 或无法获取 IP）→ 高德地图
    return NextResponse.json({ country: 'CN', isChina: true })
  } catch {
    return NextResponse.json({ country: 'US', isChina: false })
  }
}
