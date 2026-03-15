'use server'

import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import type { UserRole } from '@/types/database'

const VALID_ROLES: UserRole[] = ['user', 'vendor', 'admin']

export async function login(formData: FormData) {
  const supabase = await createClient()
  const email = formData.get('email') as string
  const password = formData.get('password') as string
  const redirectTo = (formData.get('redirect') as string) || ''
  const entryType = (formData.get('entry_type') as string) || 'user' // user | vendor

  const { data: { user }, error } = await supabase.auth.signInWithPassword({ email, password })
  if (error) {
    return { error: error.message }
  }
  if (!user) {
    return { error: 'Login failed' }
  }

  // Redirect by profile role: vendor → dashboard, user → marketplace
  let target = redirectTo.startsWith('/') ? redirectTo : ''
  if (!target) {
    const { data: profile } = await supabase.from('profiles').select('role').eq('id', user.id).single()
    const role = (profile?.role as UserRole) ?? 'user'
    target = role === 'vendor' || role === 'admin' ? '/dashboard' : '/marketplace'
  }
  revalidatePath('/', 'layout')
  redirect(target)
}

export async function signup(formData: FormData) {
  const supabase = await createClient()
  const email = formData.get('email') as string
  const password = formData.get('password') as string
  const full_name = formData.get('full_name') as string
  const rawRole = (formData.get('entry_type') as string) || 'user'
  const role: UserRole = VALID_ROLES.includes(rawRole as UserRole) ? (rawRole as UserRole) : 'user'

  const { data: { user }, error } = await supabase.auth.signUp({
    email,
    password,
    options: { data: { full_name, role } },
  })
  if (error) {
    return { error: error.message }
  }
  revalidatePath('/', 'layout')
  redirect(role === 'vendor' ? '/dashboard' : '/marketplace')
}

export async function signout() {
  const supabase = await createClient()
  await supabase.auth.signOut()
  revalidatePath('/', 'layout')
  redirect('/')
}
