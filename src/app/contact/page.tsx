import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Contact Us',
  description: 'Get in touch with PartyHub.',
}

export default function ContactPage() {
  return (
    <div className="max-w-3xl mx-auto px-4 py-16">
      <h1 className="text-3xl font-bold text-slate-900 mb-6">Contact Us</h1>
      <p className="text-slate-600 leading-relaxed">
        Have a question? Reach out at support@partyhub.example.com or use the in-app chat for order-related help.
      </p>
    </div>
  )
}
