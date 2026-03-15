import { redirect, notFound } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { CategoryProductsPage } from '@/components/dashboard/CategoryProductsPage'

export const metadata = { title: 'Category Products | Vendor Dashboard' }

interface PageProps {
  params: Promise<{ id: string }>
}

export default async function DashboardCategoryProductsPage({ params }: PageProps) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login/vendor?redirect=/dashboard/categories')

  const { id } = await params
  const { data: category } = await supabase.from('categories').select('*').eq('id', id).single()
  if (!category) notFound()

  const { data: listings } = await supabase
    .from('listings')
    .select(`
      id, title,
      listing_photos(url, sort_order)
    `)
    .eq('seller_id', user.id)
    .eq('category_id', id)
    .order('created_at', { ascending: false })

  const products = (listings ?? []).map((l) => {
    const photos = (l.listing_photos as { url: string; sort_order: number }[] | null) ?? []
    const first = photos.sort((a, b) => a.sort_order - b.sort_order)[0]
    return {
      id: l.id,
      title: l.title,
      image_url: first?.url ?? null,
    }
  })

  return (
    <CategoryProductsPage
      category={{
        id: category.id,
        name: category.name,
        slug: category.slug,
        icon: category.icon ?? null,
        image_url: category.image_url ?? null,
        visible: category.visible ?? true,
      }}
      products={products}
    />
  )
}
