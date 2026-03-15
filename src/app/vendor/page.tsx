import { redirect } from 'next/navigation'

export const metadata = {
  title: 'Vendor',
  description: 'Vendor login or register to manage listings and orders.',
}

export default function VendorEntryPage() {
  redirect('/login/vendor')
}
