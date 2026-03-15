import { redirect, notFound } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { ProductDetailForm } from '@/components/dashboard/ProductDetailForm'

export const metadata = { title: 'Edit Product | Vendor Dashboard' }

interface PageProps {
  params: Promise<{ id: string }>
}

export default async function DashboardProductDetailPage({ params }: PageProps) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login/vendor?redirect=/dashboard/products')

  const { id } = await params
  const { data: listing } = await supabase
    .from('listings')
    .select(`
      id, title, description, price, category_id, location, condition, inventory, color, product_type, sizes,
      listing_photos(url, sort_order)
    `)
    .eq('id', id)
    .eq('seller_id', user.id)
    .single()

  if (!listing) notFound()

  const photos = (listing.listing_photos as { url: string; sort_order: number }[] | null) ?? []

  return (
    <div className="max-w-6xl mx-auto">
      <ProductDetailForm
        product={{
          id: listing.id,
          title: listing.title,
          description: listing.description ?? null,
          price: Number(listing.price),
          category_id: listing.category_id,
          location: listing.location,
          condition: listing.condition as 'new' | 'used',
          inventory: listing.inventory ?? 0,
          color: listing.color ?? null,
          product_type: listing.product_type ?? null,
          sizes: listing.sizes ?? null,
          listing_photos: photos,
        }}
      />
    </div>
  )
}
