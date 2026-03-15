import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { CommercePage } from '@/components/dashboard/CommercePage'

export const metadata = { title: 'Commerce | Knowledge Base' }

export default async function CommerceRoute() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login/vendor?redirect=/dashboard/knowledge/commerce')

  return <CommercePage />
}
