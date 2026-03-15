import Link from 'next/link'

interface OrderRow {
  id: string
  amount: number
  status: string
  created_at: string
  buyer_id: string
  buyer_name?: string
}

const statusStyles: Record<string, string> = {
  paid: 'bg-green-100 text-green-800',
  completed: 'bg-green-100 text-green-800',
  pending: 'bg-slate-100 text-slate-700',
}

export function RecentTransactionsTable({ orders }: { orders: OrderRow[] }) {
  const rows = orders

  return (
    <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm">
      <h3 className="font-semibold text-slate-900 mb-4">Recent Transactions</h3>
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-slate-200 text-left text-slate-500 font-medium">
              <th className="pb-3 pr-4">Name</th>
              <th className="pb-3 pr-4">Date</th>
              <th className="pb-3 pr-4">Amount</th>
              <th className="pb-3">Status</th>
            </tr>
          </thead>
          <tbody>
            {rows.length === 0 ? (
              <tr>
                <td colSpan={4} className="py-8 text-center text-slate-500">
                  No recent transactions
                </td>
              </tr>
            ) : (
            rows.map((row) => {
              const date = row.created_at
                ? new Date(row.created_at).toLocaleDateString('en-GB', { day: '2-digit', month: '2-digit', year: 'numeric' }).replace(/\//g, '.')
                : ''
              const name = row.buyer_name ?? `Buyer ${String(row.buyer_id).slice(0, 8)}`
              return (
                <tr key={row.id} className="border-b border-slate-100 last:border-0">
                  <td className="py-3 pr-4 font-medium text-slate-900">{name}</td>
                  <td className="py-3 pr-4 text-slate-600">{date}</td>
                  <td className="py-3 pr-4 text-slate-900">${Number(row.amount).toFixed(2)}</td>
                  <td className="py-3">
                    <span className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-medium ${statusStyles[row.status] ?? 'bg-slate-100 text-slate-700'}`}>
                      {row.status === 'paid' || row.status === 'completed' ? 'Paid' : 'Pending'}
                    </span>
                  </td>
                </tr>
              )
            })
            )}
          </tbody>
        </table>
      </div>
      <Link href="/dashboard/orders" className="mt-4 inline-block text-sm font-medium text-primary-600 hover:underline">
        View all →
      </Link>
    </div>
  )
}
