import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { VendorSidebar } from '@/components/dashboard/VendorSidebar'
import { DashboardHeader } from '@/components/dashboard/DashboardHeader'

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login/vendor?redirect=/dashboard')
  const { data: profile } = await supabase.from('profiles').select('role').eq('id', user.id).single()
  if (profile?.role === 'user') redirect('/marketplace')

  const { count: ordersCount } = await supabase
    .from('orders')
    .select('*', { count: 'exact', head: true })
    .eq('seller_id', user.id)

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <div className="flex flex-1 justify-center">
        <div className="w-full max-w-[1536px] flex flex-1 flex-col">
          <DashboardHeader user={user} />
          <div className="flex flex-1 min-h-0 shadow-lg">
            <VendorSidebar ordersCount={ordersCount ?? 0} />
            <div className="flex-1 flex flex-col min-w-0 bg-primary-50/30">
              <div className="flex-1 p-4 sm:p-6">{children}</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
