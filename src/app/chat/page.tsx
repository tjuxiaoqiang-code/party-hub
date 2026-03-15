import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { ChatRoom } from '@/components/chat/ChatRoom'

export const metadata = {
  title: 'Chat',
  description: 'Message sellers about listings.',
}

interface PageProps {
  searchParams: Promise<{ listing?: string; seller?: string }>
}

export default async function ChatPage({ searchParams }: PageProps) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login?redirect=/chat')

  const params = await searchParams
  const listingId = params.listing
  const sellerId = params.seller

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <h1 className="text-2xl font-bold text-slate-900 mb-6">Messages</h1>
      <ChatRoom userId={user.id} listingId={listingId ?? null} sellerId={sellerId ?? null} />
    </div>
  )
}
