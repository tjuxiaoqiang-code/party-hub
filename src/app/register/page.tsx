import Link from 'next/link'

export const metadata = {
  title: 'Register',
  description: 'Create a PartyHub account as User or Vendor.',
}

export default function RegisterEntryPage() {
  return (
    <div className="max-w-lg mx-auto px-4 py-16">
      <h1 className="text-2xl font-bold text-slate-900 mb-2">Register</h1>
      <p className="text-slate-600 mb-8">
        Select your account type to continue.
      </p>
      <div className="grid sm:grid-cols-2 gap-4">
        <Link
          href="/register/user"
          className="flex flex-col items-center justify-center rounded-xl border-2 border-slate-200 bg-white p-8 text-center transition hover:border-primary-500 hover:bg-primary-50/50"
        >
          <span className="text-4xl mb-3">👤</span>
          <span className="font-semibold text-slate-900">User Register</span>
          <span className="text-sm text-slate-500 mt-1">Buyer · Browse & order</span>
        </Link>
        <Link
          href="/register/vendor"
          className="flex flex-col items-center justify-center rounded-xl border-2 border-slate-200 bg-white p-8 text-center transition hover:border-primary-500 hover:bg-primary-50/50"
        >
          <span className="text-4xl mb-3">🏪</span>
          <span className="font-semibold text-slate-900">Vendor Register</span>
          <span className="text-sm text-slate-500 mt-1">Seller · List items & manage orders</span>
        </Link>
      </div>
      <p className="mt-8 text-center text-sm text-slate-600">
        Already have an account?{' '}
        <Link href="/login" className="text-primary-600 font-medium hover:underline">
          Log in
        </Link>
      </p>
    </div>
  )
}
