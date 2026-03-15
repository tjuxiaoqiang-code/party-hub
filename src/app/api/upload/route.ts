import { NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'

export async function POST(request: Request) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const formData = await request.formData()
  const file = formData.get('file') as File
  if (!file) {
    return NextResponse.json({ error: 'No file' }, { status: 400 })
  }

  const type = (formData.get('type') as string) || 'listing'
  const ext = file.name.split('.').pop() || 'jpg'
  const path =
    type === 'avatar'
      ? `avatars/${user.id}/${Date.now()}.${ext}`
      : `listings/${user.id}/${Date.now()}.${ext}`

  const { error } = await supabase.storage
    .from('listing-photos')
    .upload(path, file, { upsert: false })

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }

  const { data: urlData } = supabase.storage.from('listing-photos').getPublicUrl(path)
  return NextResponse.json({ url: urlData.publicUrl })
}
