'use client'

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
  PieChart,
  Pie,
  Cell,
  LineChart,
  Line,
} from 'recharts'

const CUSTOMER_GROWTH_DATA = [
  { month: 'Feb', returning: 320, new: 180 },
  { month: 'Mar', returning: 380, new: 220 },
  { month: 'Apr', returning: 410, new: 190 },
  { month: 'May', returning: 350, new: 240 },
  { month: 'Jun', returning: 420, new: 260 },
  { month: 'Jul', returning: 390, new: 210 },
  { month: 'Aug', returning: 450, new: 280 },
  { month: 'Sep', returning: 420, new: 250 },
  { month: 'Oct', returning: 480, new: 290 },
  { month: 'Nov', returning: 440, new: 270 },
  { month: 'Dec', returning: 500, new: 310 },
]

const AOV_DATA = [
  { time: '6am', value: 32 },
  { time: '9am', value: 45 },
  { time: '12pm', value: 52 },
  { time: '3pm', value: 48 },
  { time: '6pm', value: 58 },
  { time: 'Jun 12', value: 49 },
]

const DEMOGRAPHICS_DATA = [
  { name: 'United States', value: 29051, color: '#db2777' },
  { name: 'Europe', value: 18041, color: '#fbbf24' },
  { name: 'Australia', value: 10430, color: '#f97316' },
  { name: 'Other', value: 5420, color: '#94a3b8' },
]

const DEVICE_DATA = [
  { name: 'Mobile', value: 62, color: '#db2777' },
  { name: 'Laptop', value: 20, color: '#3b82f6' },
  { name: 'Tablet', value: 13, color: '#22c55e' },
  { name: 'Other', value: 5, color: '#94a3b8' },
]

const FUNNEL_DATA = [
  { name: 'Visited Site', value: 500 },
  { name: 'Added to Cart', value: 375 },
  { name: 'Proceed to Checkout', value: 325 },
  { name: 'Made a Purchase', value: 190 },
]

const AGE_DATA = [
  { name: '0-18 years', value: 50, color: '#db2777' },
  { name: '18-30 years', value: 30, color: '#fbbf24' },
  { name: '30-40 years', value: 10, color: '#f97316' },
  { name: 'Other', value: 10, color: '#22c55e' },
]

export function CustomerGrowthChart() {
  return (
    <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h3 className="text-lg font-semibold text-slate-900">Customer Growth</h3>
          <div className="flex gap-4 mt-1 text-sm">
            <span className="text-slate-500">Returning customers</span>
            <span className="text-slate-500">New customers</span>
          </div>
        </div>
        <select className="rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-700 focus:outline-none focus:ring-2 focus:ring-primary-500/20">
          <option>Last 12 Months</option>
        </select>
      </div>
      <div className="h-64">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={CUSTOMER_GROWTH_DATA} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
            <XAxis dataKey="month" tick={{ fontSize: 12 }} stroke="#94a3b8" />
            <YAxis tick={{ fontSize: 12 }} stroke="#94a3b8" />
            <Tooltip />
            <Legend />
            <Bar dataKey="returning" name="Returning" fill="#e2e8f0" radius={[4, 4, 0, 0]} />
            <Bar dataKey="new" name="New" fill="#db2777" radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mt-6 pt-4 border-t border-slate-200">
        <div>
          <p className="text-sm text-slate-500">Existing Users</p>
          <p className="text-lg font-bold text-slate-900">5,653</p>
          <p className="text-sm text-green-600">↑ 22.45%</p>
        </div>
        <div>
          <p className="text-sm text-slate-500">New Users</p>
          <p className="text-lg font-bold text-slate-900">1,650</p>
          <p className="text-sm text-green-600">↑ 15.34%</p>
        </div>
        <div>
          <p className="text-sm text-slate-500">Total Visits</p>
          <p className="text-lg font-bold text-slate-900">9,504</p>
          <p className="text-sm text-red-600">↓ 16.25%</p>
        </div>
        <div>
          <p className="text-sm text-slate-500">Unique Visits</p>
          <p className="text-lg font-bold text-slate-900">5,423</p>
          <p className="text-sm text-red-600">↓ 10.24%</p>
        </div>
      </div>
    </div>
  )
}

export function SalesGoalChart() {
  return (
    <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm">
      <h3 className="text-lg font-semibold text-slate-900 mb-4">Sales Goal</h3>
      <div className="flex items-center gap-6">
        <div className="relative w-32 h-32">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={[{ value: 75, fill: '#fbbf24' }, { value: 25, fill: '#e2e8f0' }]}
                dataKey="value"
                cx="50%"
                cy="50%"
                innerRadius={35}
                outerRadius={50}
                startAngle={90}
                endAngle={-270}
                stroke="none"
              />
            </PieChart>
          </ResponsiveContainer>
          <div className="absolute inset-0 flex items-center justify-center">
            <span className="text-xl font-bold text-slate-900">75%</span>
          </div>
        </div>
        <div className="space-y-2 text-sm">
          <p><span className="text-slate-500">Sold for:</span> <span className="font-semibold">$15,000</span></p>
          <p><span className="text-slate-500">Month goal:</span> <span className="font-semibold">$20,000</span></p>
          <p><span className="text-slate-500">Left:</span> <span className="font-semibold">$5,000</span></p>
        </div>
      </div>
    </div>
  )
}

export function ConversionRateChart() {
  return (
    <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm">
      <h3 className="text-lg font-semibold text-slate-900 mb-4">Conversion Rate</h3>
      <div className="flex items-center gap-6">
        <div className="relative w-28 h-28">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={[{ value: 25, fill: '#22c55e' }, { value: 75, fill: '#e2e8f0' }]}
                dataKey="value"
                cx="50%"
                cy="50%"
                innerRadius={30}
                outerRadius={45}
                startAngle={90}
                endAngle={-270}
                stroke="none"
              />
            </PieChart>
          </ResponsiveContainer>
          <div className="absolute inset-0 flex items-center justify-center">
            <span className="text-lg font-bold text-slate-900">25%</span>
          </div>
        </div>
        <div className="space-y-2 text-sm">
          <p><span className="text-slate-500">Cart:</span> <span className="font-semibold">35%</span></p>
          <p><span className="text-slate-500">Checkout:</span> <span className="font-semibold">20%</span></p>
          <p><span className="text-slate-500">Purchase:</span> <span className="font-semibold">25%</span></p>
        </div>
      </div>
    </div>
  )
}

export function AverageOrderValueChart() {
  return (
    <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm">
      <h3 className="text-lg font-semibold text-slate-900 mb-4">Average Order Value</h3>
      <div className="flex gap-6 mb-4">
        <div>
          <p className="text-2xl font-bold text-slate-900">$48.90</p>
          <p className="text-sm text-slate-500">This Month</p>
        </div>
        <div>
          <p className="text-lg font-medium text-slate-400">$48.00</p>
          <p className="text-sm text-slate-500">Previous Month</p>
        </div>
      </div>
      <div className="h-40">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={AOV_DATA} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
            <XAxis dataKey="time" tick={{ fontSize: 11 }} stroke="#94a3b8" />
            <YAxis tick={{ fontSize: 11 }} stroke="#94a3b8" domain={[0, 100]} />
            <Tooltip />
            <Line type="monotone" dataKey="value" stroke="#db2777" strokeWidth={2} dot={false} />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  )
}

export function CustomerDemographicsChart() {
  return (
    <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm">
      <h3 className="text-lg font-semibold text-slate-900 mb-4">Customer Demographics</h3>
      <div className="flex flex-wrap gap-4 mb-4">
        {DEMOGRAPHICS_DATA.map((d) => (
          <div key={d.name} className="flex items-center gap-2 flex-wrap">
            <span className="w-3 h-3 rounded-sm" style={{ backgroundColor: d.color }} />
            <span className="text-sm text-slate-600">{d.name}: {d.value.toLocaleString()}</span>
          </div>
        ))}
      </div>
      <div className="h-48 bg-slate-50 rounded-lg flex items-center justify-center text-slate-400 text-sm">
        World map placeholder
      </div>
      <div className="flex gap-2 mt-2">
        <button className="p-2 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50 text-sm">+</button>
        <button className="p-2 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50 text-sm">−</button>
      </div>
    </div>
  )
}

export function VisitsByDeviceChart() {
  return (
    <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm">
      <h3 className="text-lg font-semibold text-slate-900 mb-4">Visits by Device</h3>
      <div className="space-y-3">
        {DEVICE_DATA.map((d) => (
          <div key={d.name} className="flex items-center gap-3">
            <input type="checkbox" defaultChecked className="rounded border-slate-300 text-primary-600" />
            <span className="text-sm text-slate-700 flex-1">{d.name}</span>
            <span className="text-sm font-medium text-slate-900">{d.value}%</span>
          </div>
        ))}
      </div>
    </div>
  )
}

export function OnlineSessionsCard() {
  return (
    <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm">
      <h3 className="text-lg font-semibold text-slate-900 mb-2">Online Sessions</h3>
      <p className="text-3xl font-bold text-slate-900">128</p>
      <p className="text-sm text-green-600">↑ Active Users</p>
    </div>
  )
}

export function StoreFunnelChart() {
  return (
    <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold text-slate-900">Store Funnel</h3>
        <select className="rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-700 focus:outline-none focus:ring-2 focus:ring-primary-500/20">
          <option>Last 7 Days</option>
        </select>
      </div>
      <div className="flex items-center gap-2 mb-4">
        <span className="text-sm text-slate-500">Conversion Rate</span>
        <span className="text-lg font-bold text-slate-900">28%</span>
        <span className="rounded-full bg-green-100 text-green-700 text-xs px-2 py-0.5">4% Increase</span>
      </div>
      <div className="h-48">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={FUNNEL_DATA} layout="vertical" margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
            <XAxis type="number" tick={{ fontSize: 11 }} stroke="#94a3b8" />
            <YAxis type="category" dataKey="name" width={120} tick={{ fontSize: 11 }} stroke="#94a3b8" />
            <Tooltip />
            <Bar dataKey="value" fill="#db2777" radius={[0, 4, 4, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  )
}

export function AgeDistributionChart() {
  return (
    <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm">
      <h3 className="text-lg font-semibold text-slate-900 mb-4">Age Distribution</h3>
      <div className="flex items-center gap-6">
        <div className="w-32 h-32">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={AGE_DATA}
                dataKey="value"
                cx="50%"
                cy="50%"
                innerRadius={25}
                outerRadius={50}
                paddingAngle={2}
                stroke="none"
              >
                {AGE_DATA.map((d, i) => (
                  <Cell key={i} fill={d.color} />
                ))}
              </Pie>
            </PieChart>
          </ResponsiveContainer>
        </div>
        <div className="space-y-2 text-sm">
          {AGE_DATA.map((d) => (
            <div key={d.name} className="flex items-center gap-2">
              <span className="w-3 h-3 rounded-sm" style={{ backgroundColor: d.color }} />
              <span>{d.name}: {d.value}%</span>
            </div>
          ))}
          <a href="#" className="text-primary-600 text-sm hover:underline block mt-2">Find out more</a>
        </div>
      </div>
    </div>
  )
}
