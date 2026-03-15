import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { AddCustomerForm } from '@/components/dashboard/AddCustomerForm'

export const metadata = { title: 'Add Customer | Vendor Dashboard' }

export default async function DashboardCustomersNewPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login/vendor?redirect=/dashboard/customers')

  return (
    <div className="max-w-3xl">
      <AddCustomerForm />
    </div>
  )
}
