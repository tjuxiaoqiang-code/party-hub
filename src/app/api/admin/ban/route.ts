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

  const formData = await request.formData()
  const userId = formData.get('userId') as string
  const banned = formData.get('banned') === 'true'
  if (!userId) return NextResponse.json({ error: 'Missing userId' }, { status: 400 })

  await supabase.from('profiles').update({ is_banned: banned }).eq('id', userId)
  return NextResponse.json({ ok: true })
}
