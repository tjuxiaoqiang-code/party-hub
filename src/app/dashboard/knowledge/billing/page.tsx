import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { BillingPage } from '@/components/dashboard/BillingPage'

export const metadata = { title: 'Billing | Knowledge Base' }

export default async function BillingRoute() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login/vendor?redirect=/dashboard/knowledge/billing')

  return <BillingPage />
}
