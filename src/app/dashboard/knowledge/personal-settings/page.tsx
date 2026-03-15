import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { PersonalSettingsPage } from '@/components/dashboard/PersonalSettingsPage'

export const metadata = { title: 'Personal Settings | Knowledge Base' }

export default async function PersonalSettingsRoute() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login/vendor?redirect=/dashboard/knowledge/personal-settings')

  return <PersonalSettingsPage />
}
