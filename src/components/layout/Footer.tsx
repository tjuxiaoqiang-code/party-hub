import Link from 'next/link'

const aboutLinks = [
  { href: '/about', label: 'About Party Repeat' },
  { href: '/post', label: 'Sell On Repeat' },
  { href: '/about#affiliate', label: 'Affiliate Program' },
  { href: '/about#careers', label: 'Careers' },
  { href: '/about#terms', label: 'Terms & Conditions' },
  { href: '/about#privacy', label: 'Privacy Policy' },
]

const helpLinks = [
  { href: '/marketplace#guide', label: 'Help Center' },
  { href: '/marketplace#guide', label: 'How To Buy' },
  { href: '/marketplace#guide', label: 'Shipping & Delivery' },
  { href: '/marketplace#guide', label: 'Product Policy' },
  { href: '/marketplace#guide', label: 'How To Return' },
]

export function Footer() {
  return (
    <footer className="bg-slate-900 text-slate-300">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {/* Contact Us */}
          <div>
            <h3 className="font-semibold text-white mb-4">Contact Us</h3>
            <p className="text-sm">
              <span className="text-slate-500">HOTLINE:</span> 658 567-5839
            </p>
            <p className="text-sm mt-1">Drive Call, 8:00 - 22:00</p>
            <p className="text-sm mt-2">
              Address: 7639 Grandrow, St. Lumberton, NC 26158
            </p>
            <p className="text-sm mt-1">
              Email: contact@partyrepeat.com
            </p>
          </div>

          {/* About */}
          <div>
            <h3 className="font-semibold text-white mb-4">About</h3>
            <ul className="space-y-2">
              {aboutLinks.map(({ href, label }) => (
                <li key={href}>
                  <Link href={href} className="text-sm hover:text-white transition">
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Help & Guide */}
          <div>
            <h3 className="font-semibold text-white mb-4">Help & Guide</h3>
            <ul className="space-y-2">
              {helpLinks.map(({ href, label }) => (
                <li key={label}>
                  <Link href={href} className="text-sm hover:text-white transition">
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Subscribe Newsletter */}
          <div>
            <h3 className="font-semibold text-white mb-4">Subscribe Newsletter</h3>
            <p className="text-sm text-slate-400 mb-3">
              Don&apos;t miss out on thousands of super cool products and promotions.
            </p>
            <form className="flex gap-0 rounded-lg overflow-hidden">
              <input
                type="email"
                placeholder="Enter your email here..."
                className="flex-1 px-4 py-2.5 text-slate-900 text-sm focus:outline-none"
              />
              <button
                type="submit"
                className="bg-primary-500 text-white px-4 py-2.5 hover:bg-primary-600 transition shrink-0"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                </svg>
              </button>
            </form>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="mt-12 pt-8 border-t border-slate-700 flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-4">
            <span className="text-sm text-slate-500">Accepted Payment</span>
            <div className="flex items-center gap-2">
              <span className="text-xs font-semibold bg-slate-700 px-2 py-1 rounded">Visa</span>
              <span className="text-xs font-semibold bg-slate-700 px-2 py-1 rounded">Mastercard</span>
              <span className="text-xs font-semibold bg-slate-700 px-2 py-1 rounded">Amex</span>
              <span className="text-xs font-semibold bg-slate-700 px-2 py-1 rounded">PayPal</span>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <span className="text-sm text-slate-500">Stay Connected</span>
            <div className="flex gap-2">
              {['Facebook', 'Twitter', 'Pinterest', 'YouTube', 'Instagram'].map((name) => (
                <a
                  key={name}
                  href="#"
                  className="w-8 h-8 rounded-full bg-slate-700 flex items-center justify-center text-slate-400 hover:text-white transition"
                  aria-label={name}
                >
                  <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M12 2C6.477 2 2 6.477 2 12c0 5.523 4.477 10 10 10s10-4.477 10-10c0-5.523-4.477-10-10-10z" />
                  </svg>
                </a>
              ))}
            </div>
          </div>
          <span className="text-sm text-slate-500">© partyrepeat {new Date().getFullYear()}</span>
        </div>
      </div>
    </footer>
  )
}
