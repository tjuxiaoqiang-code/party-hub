import { redirect } from 'next/navigation'

export const metadata = {
  title: 'Login Or Register',
  description: 'Log in or create a user account.',
}

export default function LoginEntryPage() {
  redirect('/login/user')
}
