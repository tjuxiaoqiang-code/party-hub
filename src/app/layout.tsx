import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import './globals.css'
import { ConditionalLayout } from '@/components/layout/ConditionalLayout'

const inter = Inter({ subsets: ['latin'], variable: '--font-geist-sans' })

export const metadata: Metadata = {
  title: {
    default: 'PartyHub | Buy & Sell Second-Hand Party Supplies',
    template: '%s | PartyHub',
  },
  description: 'Marketplace for buying and selling second-hand party supplies. Wedding decorations, balloons, lighting, photo booth props and more.',
  openGraph: {
    title: 'PartyHub | Buy & Sell Second-Hand Party Supplies',
    description: 'Marketplace for party supplies. Find deals on decorations, balloons, and event props.',
    type: 'website',
  },
  robots: {
    index: true,
    follow: true,
  },
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en" className={inter.variable}>
      <body className="min-h-screen flex flex-col antialiased">
        <ConditionalLayout>{children}</ConditionalLayout>
      </body>
    </html>
  )
}
