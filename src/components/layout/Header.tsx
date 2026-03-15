'use client'

import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { useEffect, useState, useRef } from 'react'
import type { User } from '@supabase/supabase-js'
import { signout } from '@/lib/actions/auth'
import { HeaderSearchBar } from '@/components/listings/HeaderSearchBar'

const iconClass = 'w-4 h-4 shrink-0'

const GuideIcon = () => (
  <svg className={iconClass} fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden>
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8.228 9c.549-1.165 2.03-2 3.772-2 2.21 0 4 1.343 4 3 0 1.4-1.278 2.575-3.006 2.907-.542.104-.994.54-.994 1.093m0 3h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
  </svg>
)
const OrderTrackingIcon = () => (
  <svg className={iconClass} fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden>
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" />
  </svg>
)
const UserIcon = () => (
  <svg className={iconClass} fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden>
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
  </svg>
)
const VendorIcon = () => (
  <svg className={iconClass} fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden>
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
  </svg>
)
const HeartIcon = () => (
  <svg className={iconClass} fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden>
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
  </svg>
)
const CartIcon = () => (
  <svg className={iconClass} fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden>
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" />
  </svg>
)
const MenuIcon = () => (
  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden>
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
  </svg>
)

const mainNav = [
  { href: '/', label: 'Home' },
  { href: '/partyshare', label: 'Party Share' },
  { href: '/vendorshare', label: 'Vendor Share' },
  { href: '/marketplace', label: 'Party Items Trade' },
  { href: '/post', label: 'Become A Vendor' },
  { href: '/about', label: 'About Us' },
  { href: '/contact', label: 'Contact Us' },
]

type ProfileRole = 'user' | 'vendor' | 'admin'

export function Header() {
  const pathname = usePathname()
  const router = useRouter()
  const [user, setUser] = useState<User | null>(null)
  const [profileRole, setProfileRole] = useState<ProfileRole | null>(null)
  const [accountOpen, setAccountOpen] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  const accountRef = useRef<HTMLDivElement>(null)
  const supabase = createClient()

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (accountRef.current && !accountRef.current.contains(e.target as Node)) {
        setAccountOpen(false)
      }
    }
    if (accountOpen) document.addEventListener('click', handleClickOutside)
    return () => document.removeEventListener('click', handleClickOutside)
  }, [accountOpen])

  useEffect(() => {
    supabase.auth.getUser().then(({ data: { user } }) => setUser(user))
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_e, session) =>
      setUser(session?.user ?? null)
    )
    return () => subscription.unsubscribe()
  }, [supabase.auth])

  useEffect(() => {
    if (!user) {
      setProfileRole(null)
      return
    }
    supabase.from('profiles').select('role').eq('id', user.id).single()
      .then(({ data }) => setProfileRole((data?.role as ProfileRole) ?? null))
  }, [user?.id, supabase])

  return (
    <header className="sticky top-0 z-50 bg-white shadow-sm">
      {/* Top bar - bright pink */}
      <div className="bg-primary-500 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-1.5">
          <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
            <span>Shopping Hotline: (+1) 658 567 - 5839</span>
            <div className="flex items-center gap-4">
              <Link href="/marketplace#guide" className="flex items-center gap-1.5 hover:opacity-90 transition">
                <GuideIcon />
                <span>Guide & Support</span>
              </Link>
              <Link href="/orders" className="flex items-center gap-1.5 hover:opacity-90 transition">
                <OrderTrackingIcon />
                <span>Order Tracking</span>
              </Link>
              {user ? (
                <div className="relative" ref={accountRef}>
                  <button
                    type="button"
                    onClick={() => setAccountOpen((o) => !o)}
                    className="flex items-center gap-1.5 hover:opacity-90 transition"
                  >
                    <UserIcon />
                    <span className="max-w-[120px] truncate">
                      {(user.user_metadata?.full_name as string) || user.email?.split('@')[0] || 'Account'}
                    </span>
                  </button>
                  {accountOpen && (
                    <ul className="absolute right-0 top-full mt-1 min-w-[160px] rounded-lg border border-slate-200 bg-white text-slate-700 py-1 shadow-lg z-50">
                      <li>
                        <Link href="/profile" className="flex items-center gap-2 px-4 py-2 text-sm hover:bg-slate-50" onClick={() => setAccountOpen(false)}>
                          Profile
                        </Link>
                      </li>
                      <li>
                        <Link href="/favorites" className="block px-4 py-2 text-sm hover:bg-slate-50" onClick={() => setAccountOpen(false)}>Favorites</Link>
                      </li>
                      <li>
                        <Link href="/orders" className="block px-4 py-2 text-sm hover:bg-slate-50" onClick={() => setAccountOpen(false)}>Orders</Link>
                      </li>
                      <li className="border-t border-slate-100">
                        <form action={signout} className="block">
                          <button type="submit" className="w-full text-left px-4 py-2 text-sm hover:bg-slate-50">
                            Sign out
                          </button>
                        </form>
                      </li>
                    </ul>
                  )}
                </div>
              ) : (
                <Link href="/login" className="flex items-center gap-1.5 hover:opacity-90 transition">
                  <UserIcon />
                  <span>Login Or Register</span>
                </Link>
              )}
              {user && (profileRole === 'vendor' || profileRole === 'admin') ? (
                <Link href="/dashboard" className="flex items-center gap-1.5 hover:opacity-90 transition">
                  <VendorIcon />
                  <span>Vendor</span>
                </Link>
              ) : (
                <Link href="/vendor" className="flex items-center gap-1.5 hover:opacity-90 transition">
                  <VendorIcon />
                  <span>Vendor</span>
                </Link>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Main header - white */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3">
        <div className="flex flex-col lg:flex-row lg:items-center gap-4">
          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => setMenuOpen((o) => !o)}
              className="lg:hidden p-1.5 text-slate-600 hover:text-slate-900"
              aria-label="Menu"
            >
              <MenuIcon />
            </button>
            <Link href="/" className="flex items-center gap-2">
              <span className="flex w-10 h-10 rounded-full bg-primary-500 flex items-center justify-center text-white text-lg font-bold">
                P
              </span>
              <span className="font-bold text-primary-500 tracking-tight text-xl">Party</span>
            </Link>
          </div>

          <div className="flex-1 w-full lg:max-w-xl">
            <HeaderSearchBar />
          </div>

          <div className="flex items-center gap-4 shrink-0 ml-auto">
            <Link href="/favorites" className="flex items-center gap-2 text-slate-600 hover:text-primary-600 transition">
              <HeartIcon />
              <span className="text-sm font-medium">0</span>
            </Link>
            <Link href="/orders" className="flex items-center gap-2 text-slate-600 hover:text-primary-600 transition">
              <CartIcon />
              <span className="text-sm font-medium">0</span>
              <span className="text-sm font-medium text-slate-900">$0.00</span>
            </Link>
          </div>
        </div>
      </div>

      {/* Pink nav bar */}
      <nav className="bg-primary-500">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-center justify-between gap-1 sm:gap-6 py-2">
            <div className="flex flex-wrap items-center gap-1 sm:gap-6">
              {mainNav.map(({ href, label }) => (
                <Link
                  key={href}
                  href={href}
                  className={`text-sm font-medium transition px-2 py-1 rounded ${
                    pathname === href || (href !== '/' && pathname.startsWith(href))
                      ? 'bg-white/20 text-white'
                      : 'text-white hover:bg-white/10'
                  }`}
                >
                  {label}
                </Link>
              ))}
            </div>
            <button
              type="button"
              onClick={() => router.back()}
              className="text-sm font-medium text-white hover:bg-white/10 px-2 py-1 rounded transition shrink-0"
            >
              ← Previous page
            </button>
          </div>
        </div>
      </nav>
    </header>
  )
}
