import { redirect } from 'next/navigation'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/server'
import { getListings } from '@/lib/actions/listings'
import { AdminActions } from '@/components/admin/AdminActions'
import { AdminUserActions } from '@/components/admin/AdminUserActions'

export const metadata = {
  title: 'Admin',
  description: 'Admin panel for PartyHub.',
}

export default async function AdminPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: profile } = await supabase.from('profiles').select('role').eq('id', user.id).single()
  if (profile?.role !== 'admin') {
    redirect('/dashboard')
  }

  const listings = await getListings({ limit: 100 })
  const { data: users } = await supabase.from('profiles').select('id, full_name, role, is_banned').limit(200)

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <h1 className="text-3xl font-bold text-slate-900 mb-2">Admin</h1>
      <p className="text-slate-600 mb-8">
        Feature listings, remove listings, ban users.
      </p>

      <section className="mb-12">
        <h2 className="text-xl font-semibold text-slate-900 mb-4">Listings</h2>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-200 text-left">
                <th className="pb-2 font-medium text-slate-700">Title</th>
                <th className="pb-2 font-medium text-slate-700">Price</th>
                <th className="pb-2 font-medium text-slate-700">Status</th>
                <th className="pb-2 font-medium text-slate-700">Featured</th>
                <th className="pb-2 font-medium text-slate-700">Actions</th>
              </tr>
            </thead>
            <tbody>
              {listings.map((l) => (
                <tr key={l.id} className="border-b border-slate-100">
                  <td className="py-3">
                    <Link href={`/marketplace/${l.id}`} className="text-primary-600 hover:underline truncate block max-w-[200px]">
                      {l.title}
                    </Link>
                  </td>
                  <td className="py-3">${Number(l.price).toFixed(2)}</td>
                  <td className="py-3">{l.status}</td>
                  <td className="py-3">{l.is_featured ? 'Yes' : 'No'}</td>
                  <td className="py-3">
                    <AdminActions
                      listingId={l.id}
                      isFeatured={l.is_featured}
                      status={l.status}
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section>
        <h2 className="text-xl font-semibold text-slate-900 mb-4">Users</h2>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-200 text-left">
                <th className="pb-2 font-medium text-slate-700">Name</th>
                <th className="pb-2 font-medium text-slate-700">Role</th>
                <th className="pb-2 font-medium text-slate-700">Banned</th>
                <th className="pb-2 font-medium text-slate-700">Actions</th>
              </tr>
            </thead>
            <tbody>
              {users?.map((u) => (
                <tr key={u.id} className="border-b border-slate-100">
                  <td className="py-3">{u.full_name ?? u.id}</td>
                  <td className="py-3">{u.role}</td>
                  <td className="py-3">{u.is_banned ? 'Yes' : 'No'}</td>
                  <td className="py-3">
                    <AdminUserActions userId={u.id} isBanned={!!u.is_banned} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  )
}
