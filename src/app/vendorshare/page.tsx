import { getVendors } from '@/lib/actions/vendors'
import { VendorShareContent } from '@/components/vendorshare/VendorShareContent'

export default async function VendorSharePage() {
  const vendors = await getVendors()
  return <VendorShareContent vendors={vendors} />
}
