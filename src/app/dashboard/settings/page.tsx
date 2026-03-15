import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { getProfile } from '@/lib/actions/profile'
import { VendorSettingsForm } from '@/components/dashboard/VendorSettingsForm'

export const metadata = { title: 'Settings | Vendor Dashboard' }

export default async function DashboardSettingsPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login/vendor?redirect=/dashboard/settings')

  const { data: profileData } = await supabase.from('profiles').select('role').eq('id', user.id).single()
  if (profileData?.role === 'user') redirect('/marketplace')

  const profile = await getProfile(user.id)

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <h1 className="text-2xl font-bold text-slate-900">Settings</h1>
      </div>

      <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm">
        <VendorSettingsForm
          userId={user.id}
          initialProfile={{
            full_name: profile?.full_name,
            avatar_url: profile?.avatar_url,
            email: profile?.email,
            phone: profile?.phone,
            language: profile?.language ?? 'en',
            timezone: profile?.timezone ?? 'UTC',
          }}
          authEmail={user.email}
        />
      </div>
    </div>
  )
}
