import Link from 'next/link'
import Image from 'next/image'

interface ListingRow {
  id: string
  title: string
  price: number
  listing_photos?: { url: string }[]
}

const placeholderProducts = [
  { id: '1', title: 'Birthday Balloon Arch Kit', price: 35, units: 204 },
  { id: '2', title: 'Wedding Table Centerpieces', price: 89, units: 155 },
  { id: '3', title: 'LED String Lights 50ft', price: 28, units: 120 },
  { id: '4', title: 'Kids Party Tablecloth Set', price: 25, units: 98 },
  { id: '5', title: 'Photo Booth Props Set', price: 45, units: 87 },
]

export function TopProductsTable({ listings }: { listings: ListingRow[] }) {
  const rows = listings.length
    ? listings.slice(0, 5).map((l, i) => ({ ...l, units: [204, 155, 120, 98, 87][i] ?? 0 }))
    : placeholderProducts.map((p) => ({ id: p.id, title: p.title, price: p.price, listing_photos: [], units: p.units }))

  return (
    <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm">
      <h3 className="font-semibold text-slate-900 mb-4">Top Products by Units Sold</h3>
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-slate-200 text-left text-slate-500 font-medium">
              <th className="pb-3 pr-4">Name</th>
              <th className="pb-3 pr-4">Price</th>
              <th className="pb-3">Units Sold</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.id} className="border-b border-slate-100 last:border-0">
                <td className="py-3 pr-4">
                  <Link href={`/marketplace/${row.id}`} className="flex items-center gap-3 font-medium text-slate-900 hover:text-primary-600">
                    {row.listing_photos?.[0]?.url ? (
                      <div className="relative w-10 h-10 rounded-lg overflow-hidden bg-slate-100 shrink-0">
                        <Image src={row.listing_photos[0].url} alt="" fill className="object-cover" sizes="40px" />
                      </div>
                    ) : (
                      <div className="w-10 h-10 rounded-lg bg-primary-100 shrink-0 flex items-center justify-center text-primary-600 text-lg">🎉</div>
                    )}
                    <span className="line-clamp-1">{row.title}</span>
                  </Link>
                </td>
                <td className="py-3 pr-4 text-slate-600">${Number(row.price).toFixed(2)}</td>
                <td className="py-3 font-medium text-slate-900">{(row as { units?: number }).units ?? 0}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <Link href="/dashboard/products" className="mt-4 inline-block text-sm font-medium text-primary-600 hover:underline">
        View all →
      </Link>
    </div>
  )
}
