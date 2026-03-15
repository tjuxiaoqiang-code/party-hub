import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { InboxEmailForm } from '@/components/dashboard/InboxEmailForm'

export const metadata = { title: 'Inbox | Vendor Dashboard' }

export default async function DashboardInboxPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login/vendor?redirect=/dashboard/inbox')

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-slate-900">Inbox</h1>
      <InboxEmailForm />
    </div>
  )
}
