import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { GettingStartedPage } from '@/components/dashboard/GettingStartedPage'

export const metadata = { title: 'Getting Started | Knowledge Base' }

export default async function GettingStartedRoute() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login/vendor?redirect=/dashboard/knowledge/getting-started')

  return <GettingStartedPage />
}
