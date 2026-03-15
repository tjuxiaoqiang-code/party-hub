import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'

export const metadata = { title: 'Coupons | Vendor Dashboard' }

export default async function DashboardCouponsPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  return (
    <div>
      <h1 className="text-2xl font-bold text-slate-900 mb-6">Coupons</h1>
      <p className="text-slate-600">Create and manage discount codes. Coming soon.</p>
    </div>
  )
}
