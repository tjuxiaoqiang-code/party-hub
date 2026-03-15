import { redirect, notFound } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { EditCustomerContactForm } from '@/components/dashboard/EditCustomerContactForm'

export const metadata = { title: 'Edit Customer | Vendor Dashboard' }

interface PageProps {
  params: Promise<{ id: string }>
}

export default async function DashboardContactEditPage({ params }: PageProps) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login/vendor?redirect=/dashboard/customers')

  const { id } = await params
  const { data: contact } = await supabase
    .from('customer_contact')
    .select('*')
    .eq('id', id)
    .eq('seller_id', user.id)
    .single()

  if (!contact) notFound()

  return (
    <div className="max-w-3xl">
      <EditCustomerContactForm
        contact={{
          id: contact.id,
          first_name: contact.first_name,
          last_name: contact.last_name,
          email: contact.email ?? null,
          phone: contact.phone ?? null,
          address: contact.address ?? null,
          apartment: contact.apartment ?? null,
          city: contact.city ?? null,
          country: contact.country ?? null,
          postal_code: contact.postal_code ?? null,
          notes: contact.notes ?? null,
        }}
      />
    </div>
  )
}
