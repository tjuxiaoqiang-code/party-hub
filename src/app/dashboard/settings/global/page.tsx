import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { ChoosePlanContent } from '@/components/dashboard/ChoosePlanContent'

export const metadata = { title: 'Choose a Plan | Global Settings' }

export default async function GlobalSettingsPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login/vendor?redirect=/dashboard/settings/global')

  const { data: profileData } = await supabase.from('profiles').select('role').eq('id', user.id).single()
  if (profileData?.role === 'user') redirect('/marketplace')

  return (
    <div className="space-y-8">
      <ChoosePlanContent />
    </div>
  )
}
