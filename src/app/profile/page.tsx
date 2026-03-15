import { redirect } from 'next/navigation'
import Image from 'next/image'
import { createClient } from '@/lib/supabase/server'
import { getProfile } from '@/lib/actions/profile'
import { ProfileForm } from '@/components/profile/ProfileForm'

export const metadata = {
  title: 'Profile',
  description: 'Edit your PartyHub profile.',
}

export default async function ProfilePage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login?redirect=/profile')

  const profile = await getProfile(user.id)

  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <h1 className="text-3xl font-bold text-slate-900 mb-2">Profile</h1>
      <p className="text-slate-600 mb-8">
        Your public profile for buyers and sellers.
      </p>

      <div className="flex items-center gap-4 mb-8">
        {profile?.avatar_url ? (
          <Image
            src={profile.avatar_url}
            alt=""
            width={80}
            height={80}
            className="rounded-full object-cover"
          />
        ) : (
          <div className="w-20 h-20 rounded-full bg-primary-100 flex items-center justify-center text-2xl font-semibold text-primary-700">
            {(profile?.full_name || user.email)?.[0]?.toUpperCase() ?? '?'}
          </div>
        )}
        <div>
          <p className="font-medium text-slate-900">{profile?.full_name || 'No name'}</p>
          <p className="text-sm text-slate-500">{user.email}</p>
          {profile?.seller_rating != null && (
            <p className="text-sm text-slate-600 mt-1">
              ★ {Number(profile.seller_rating).toFixed(1)} ({profile.total_reviews} reviews)
            </p>
          )}
        </div>
      </div>

      <ProfileForm
        initialValues={{
          full_name: profile?.full_name ?? '',
          location: profile?.location ?? '',
        }}
        userId={user.id}
      />
    </div>
  )
}
