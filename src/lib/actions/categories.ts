'use server'

import { revalidatePath } from 'next/cache'
import { createClient } from '@/lib/supabase/server'

export async function createCategory(formData: {
  name: string
  slug: string
  icon?: string
  image_url?: string
}) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) throw new Error('Not authenticated')

  const id = formData.slug.toLowerCase().replace(/\s+/g, '-')
  const { error } = await supabase.from('categories').insert({
    id,
    name: formData.name,
    slug: formData.slug,
    icon: formData.icon ?? null,
    image_url: formData.image_url ?? null,
  })

  if (error) throw new Error(error.message)
  revalidatePath('/dashboard/categories')
  revalidatePath('/marketplace')
  return id
}

export async function updateCategory(
  id: string,
  formData: { name?: string; slug?: string; icon?: string; image_url?: string; visible?: boolean }
) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) throw new Error('Not authenticated')

  const updates: Record<string, unknown> = {}
  if (formData.name != null) updates.name = formData.name
  if (formData.slug != null) updates.slug = formData.slug
  if (formData.icon != null) updates.icon = formData.icon
  if (formData.image_url != null) updates.image_url = formData.image_url
  if (formData.visible != null) updates.visible = formData.visible

  const { error } = await supabase.from('categories').update(updates).eq('id', id)
  if (error) throw new Error(error.message)
  revalidatePath('/dashboard/categories')
  revalidatePath('/marketplace')
}
