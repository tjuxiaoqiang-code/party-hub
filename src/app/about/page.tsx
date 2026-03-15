import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'About Us',
  description: 'Learn about PartyHub - the marketplace for second-hand party supplies.',
}

export default function AboutPage() {
  return (
    <div className="max-w-3xl mx-auto px-4 py-16">
      <h1 className="text-3xl font-bold text-slate-900 mb-6">About Us</h1>
      <p className="text-slate-600 leading-relaxed">
        PartyHub is a marketplace where you can buy and sell second-hand party supplies. We help you find decorations, balloons, lighting, and more for your next event while giving used items a second life.
      </p>
    </div>
  )
}
