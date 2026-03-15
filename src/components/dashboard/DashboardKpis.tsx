interface DashboardKpisProps {
  totalRevenue: number
  orderCount: number
  uniqueVisits: number
  newUsers: number
  existingUsers: number
}

const KpiCard = ({
  value,
  label,
  change,
  trend,
  icon,
}: {
  value: string
  label: string
  change: string
  trend: 'up' | 'down'
  icon: string
}) => (
  <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm">
    <div className="flex items-start justify-between">
      <div>
        <p className="text-2xl font-bold text-slate-900">{value}</p>
        <p className="text-sm text-slate-500 mt-0.5">{label}</p>
        <p className={`text-xs font-medium mt-2 flex items-center gap-1 ${trend === 'up' ? 'text-green-600' : 'text-red-600'}`}>
          {trend === 'up' ? '↑' : '↓'} {change}
        </p>
      </div>
      <span className="text-2xl opacity-80">{icon}</span>
    </div>
  </div>
)

export function DashboardKpis({
  totalRevenue,
  orderCount,
  uniqueVisits,
  newUsers,
  existingUsers,
}: DashboardKpisProps) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
      <KpiCard
        value={`$${totalRevenue.toFixed(2)}`}
        label="Total Revenue"
        change="22.45%"
        trend="up"
        icon="💰"
      />
      <KpiCard
        value={orderCount.toLocaleString()}
        label="Orders"
        change="15.34%"
        trend="up"
        icon="🛒"
      />
      <KpiCard
        value={uniqueVisits.toLocaleString()}
        label="Unique Visits"
        change="10.24%"
        trend="down"
        icon="📊"
      />
      <KpiCard
        value={newUsers.toLocaleString()}
        label="New Users"
        change="15.34%"
        trend="up"
        icon="👤"
      />
      <KpiCard
        value={existingUsers.toLocaleString()}
        label="Existing User"
        change="22.45%"
        trend="up"
        icon="👥"
      />
    </div>
  )
}
