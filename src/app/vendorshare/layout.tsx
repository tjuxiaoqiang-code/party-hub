import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Vendor Share',
  description: 'Discover party supply vendors near you. Browse stores, locations, and follow your favorites.',
}

export default function VendorShareLayout({ children }: { children: React.ReactNode }) {
  return children
}
