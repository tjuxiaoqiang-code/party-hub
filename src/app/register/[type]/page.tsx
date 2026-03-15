import Link from 'next/link'
import { RegisterForm } from '@/components/auth/RegisterForm'
import { notFound } from 'next/navigation'

export const metadata = {
  title: 'Register',
  description: 'Create your PartyHub account.',
}

const LABELS = {
  user: { title: 'User Register', desc: 'Create a buyer account to browse and place orders.', loginHref: '/login/user', backHref: '/' },
  vendor: { title: 'Vendor Register', desc: 'Create a seller account to list items and manage orders.', loginHref: '/login/vendor', backHref: '/' },
} as const

type Props = { params: Promise<{ type: string }> }

export default async function RegisterTypePage({ params }: Props) {
  const { type } = await params
  if (type !== 'user' && type !== 'vendor') notFound()
  const labels = LABELS[type]

  return (
    <div className="max-w-md mx-auto px-4 py-16">
      <Link href={labels.backHref} className="text-sm text-slate-500 hover:text-slate-700 mb-4 inline-block">
        ← Back
      </Link>
      <h1 className="text-2xl font-bold text-slate-900 mb-2">{labels.title}</h1>
      <p className="text-slate-600 mb-8">{labels.desc}</p>
      <RegisterForm entryType={type} />
      <p className="mt-6 text-center text-sm text-slate-600">
        Already have an account?{' '}
        <Link href={labels.loginHref} className="text-primary-600 font-medium hover:underline">
          Log in
        </Link>
      </p>
    </div>
  )
}
