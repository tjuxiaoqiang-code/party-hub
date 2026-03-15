import { NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'

export async function POST(request: Request) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { data: profile } = await supabase.from('profiles').select('role').eq('id', user.id).single()
  if (profile?.role !== 'admin') {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  }

  const { listingId, action } = await request.json()
  if (!listingId || !action) {
    return NextResponse.json({ error: 'Missing listingId or action' }, { status: 400 })
  }

  if (action === 'feature') {
    await supabase.from('listings').update({ is_featured: true }).eq('id', listingId)
  } else if (action === 'unfeature') {
    await supabase.from('listings').update({ is_featured: false }).eq('id', listingId)
  } else if (action === 'remove') {
    await supabase.from('listings').update({ status: 'removed', availability: false }).eq('id', listingId)
  } else {
    return NextResponse.json({ error: 'Invalid action' }, { status: 400 })
  }

  return NextResponse.json({ ok: true })
}
