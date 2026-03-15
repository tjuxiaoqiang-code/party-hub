'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'

const mainNav = [
  { href: '/dashboard', label: 'Dashboard', icon: '🏠' },
  { href: '/dashboard/orders', label: 'Orders', icon: '📋', badgeKey: 'orders' },
  { href: '/dashboard/products', label: 'Products', icon: '🏷️' },
  { href: '/dashboard/categories', label: 'Categories', icon: '📁' },
  { href: '/dashboard/customers', label: 'Customers', icon: '👥' },
  { href: '/dashboard/reports', label: 'Reports', icon: '📊' },
  { href: '/dashboard/coupons', label: 'Coupons', icon: '⭐' },
  { href: '/dashboard/inbox', label: 'Inbox', icon: '✉️' },
]

const QuestionCircleIcon = () => (
  <svg className="w-5 h-5 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8.228 9c.549-1.165 2.03-2 3.772-2 2.21 0 4 1.343 4 3 0 1.4-1.278 2.575-3.006 2.907-.542.104-.994.54-.994 1.093m0 3h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
  </svg>
)

const otherNav = [
  { href: '/dashboard/knowledge', label: 'Knowledge Base', icon: 'question-circle' },
  { href: '/dashboard/updates', label: 'Product Updates', icon: '🎀' },
]

const settingsNav = [
  { href: '/dashboard/settings', label: 'Personal Settings', icon: '👤' },
  { href: '/dashboard/settings/global', label: 'Global Settings', icon: '⚙️' },
]

interface VendorSidebarProps {
  ordersCount?: number
}

export function VendorSidebar({ ordersCount = 0 }: VendorSidebarProps) {
  const pathname = usePathname()

  return (
    <aside className="w-64 shrink-0 bg-primary-600 flex flex-col">
      <nav className="flex-1 overflow-y-auto py-4">
        <ul className="space-y-0.5 px-3">
          {mainNav.map((item) => {
            const isActive = pathname === item.href || (item.href !== '/dashboard' && pathname.startsWith(item.href))
            return (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition ${
                    isActive ? 'bg-white text-primary-600 border border-primary-400' : 'text-white hover:bg-white/10'
                  }`}
                >
                  <span className="text-lg w-6 text-center">{item.icon}</span>
                  <span className="flex-1">{item.label}</span>
                  {item.badgeKey === 'orders' && ordersCount > 0 && (
                    <span className="bg-red-500 text-white text-xs font-bold px-2 py-0.5 rounded-full">{ordersCount}</span>
                  )}
                </Link>
              </li>
            )
          })}
        </ul>

        <p className="px-4 pt-6 pb-2 text-primary-200 text-xs font-semibold uppercase tracking-wider">Other Information</p>
        <ul className="space-y-0.5 px-3">
          {otherNav.map((item) => (
            <li key={item.href}>
              <Link
                href={item.href}
                className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-white text-sm hover:bg-white/10 transition"
              >
                {item.icon === 'question-circle' ? (
                  <span className="w-6 flex items-center justify-center"><QuestionCircleIcon /></span>
                ) : (
                  <span className="text-lg w-6 text-center">{item.icon}</span>
                )}
                <span>{item.label}</span>
              </Link>
            </li>
          ))}
        </ul>

        <p className="px-4 pt-6 pb-2 text-primary-200 text-xs font-semibold uppercase tracking-wider">Settings</p>
        <ul className="space-y-0.5 px-3">
          {settingsNav.map((item) => {
            const isActive = pathname === item.href
            return (
            <li key={item.href}>
              <Link
                href={item.href}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition ${
                  isActive ? 'bg-white text-primary-600 border border-primary-400' : 'text-white hover:bg-white/10'
                }`}
              >
                <span className="text-lg w-6 text-center">{item.icon}</span>
                <span>{item.label}</span>
              </Link>
            </li>
            )
          })}
        </ul>
      </nav>

      <div className="p-4">
        <div className="rounded-xl p-4 border border-primary-500 overflow-hidden relative bg-gradient-to-br from-primary-700 via-primary-800 to-blue-900">
          <div className="absolute inset-0 opacity-30">
            <div className="absolute top-0 right-0 w-20 h-20 bg-primary-400 rounded-full blur-2xl" />
            <div className="absolute bottom-0 left-0 w-16 h-16 bg-blue-400 rounded-full blur-xl" />
          </div>
          <div className="relative">
            <h4 className="font-bold text-white text-sm">Grow Business</h4>
            <p className="text-primary-200 text-xs mt-1">Explore our marketing solutions</p>
            <Link
              href="/post"
              className="mt-3 inline-block rounded-lg border-2 border-white px-3 py-1.5 text-white text-xs font-medium hover:bg-white/10 transition"
            >
              Read More
            </Link>
            <div className="mt-2 flex justify-end gap-1 text-2xl opacity-80">
              <span>❤️</span>
              <span>📦</span>
            </div>
          </div>
        </div>
      </div>
    </aside>
  )
}
