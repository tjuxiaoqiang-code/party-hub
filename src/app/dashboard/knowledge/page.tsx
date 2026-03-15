import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { KnowledgeBaseCards } from '@/components/dashboard/KnowledgeBaseCards'

export const metadata = { title: 'Knowledge Base | Vendor Dashboard' }

export default async function KnowledgePage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login/vendor?redirect=/dashboard/knowledge')

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-slate-900">Knowledge Base</h1>
      <KnowledgeBaseCards />
    </div>
  )
}
