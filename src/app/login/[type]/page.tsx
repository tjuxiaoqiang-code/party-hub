import Link from 'next/link'
import { LoginForm } from '@/components/auth/LoginForm'
import { notFound } from 'next/navigation'

export const metadata = {
  title: 'Login',
  description: 'Log in to your PartyHub account.',
}

const LABELS = {
  user: { title: 'User Login', desc: 'Log in as a buyer to browse and place orders.', registerHref: '/register/user', backHref: '/' },
  vendor: { title: 'Vendor Login', desc: 'Log in as a seller to manage listings and orders.', registerHref: '/register/vendor', backHref: '/' },
} as const

type Props = { params: Promise<{ type: string }> }

export default async function LoginTypePage({ params }: Props) {
  const { type } = await params
  if (type !== 'user' && type !== 'vendor') notFound()
  const labels = LABELS[type]

  return (
    <div className="max-w-md mx-auto px-4 py-16">
      <Link href={labels.backHref} className="text-sm text-slate-500 hover:text-slate-700 mb-4 inline-block">
        ← Back
      </Link>
      <h1 className="text-2xl font-bold text-slate-900 mb-2">{labels.title}</h1>
      <p className="text-slate-600 mb-6">{labels.desc}</p>
      <p className="text-sm text-slate-500 mb-4">
        If you don&apos;t have an account, click the <Link href={labels.registerHref} className="text-primary-600 font-medium hover:underline">Register</Link> link below to sign up.
      </p>
      <LoginForm entryType={type} />
      <p className="mt-6 text-center text-sm text-slate-600">
        Don&apos;t have an account?{' '}
        <Link href={labels.registerHref} className="text-primary-600 font-medium hover:underline">
          Register
        </Link>
      </p>
    </div>
  )
}
