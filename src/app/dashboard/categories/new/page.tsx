import { redirect } from 'next/navigation'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/server'
import { AddCategoryForm } from '@/components/dashboard/AddCategoryForm'

export const metadata = { title: 'Add Category | Vendor Dashboard' }

export default async function DashboardCategoriesNewPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login/vendor?redirect=/dashboard/categories')

  return (
    <div className="max-w-xl space-y-6">
      <div className="flex items-center justify-between">
        <Link href="/dashboard/categories" className="text-sm text-slate-600 hover:text-slate-900">
          ← Back
        </Link>
      </div>
      <h1 className="text-2xl font-bold text-slate-900">Add Category</h1>
      <AddCategoryForm />
    </div>
  )
}
