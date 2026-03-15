import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { PostListingForm } from '@/components/listings/PostListingForm'

export const metadata = {
  title: 'Post a listing',
  description: 'Sell your second-hand party supplies on PartyHub.',
}

export default async function PostListingPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) {
    redirect('/login?redirect=/post')
  }

  const { data: categories } = await supabase.from('categories').select('id, name, icon').order('name')

  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <h1 className="text-3xl font-bold text-slate-900 mb-2">Post a listing</h1>
      <p className="text-slate-600 mb-8">
        Add photos, price, category, and description. Buyers can message you and pay with Stripe.
      </p>
      <PostListingForm categories={categories ?? []} />
    </div>
  )
}
