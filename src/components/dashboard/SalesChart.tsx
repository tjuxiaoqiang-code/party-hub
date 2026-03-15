'use client'

const days = [12, 13, 14, 15, 16, 17, 18]
const values = [1800, 2200, 2525, 1900, 2100, 2400, 2300]
const maxVal = Math.max(...values)

export function SalesChart() {
  return (
    <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm">
      <h3 className="font-semibold text-slate-900">Last 7 Days Sales</h3>
      <p className="text-sm text-slate-500 mt-0.5">1,259 Items Sold · $12,546 Revenue</p>
      <div className="mt-6 h-48 flex items-end gap-2">
        {days.map((day, i) => (
          <div key={day} className="flex-1 flex flex-col items-center gap-2">
            <div
              className="w-full rounded-t bg-green-500 hover:bg-green-600 transition max-w-[32px] mx-auto"
              style={{ height: `${(values[i] / maxVal) * 100}%`, minHeight: '8px' }}
              title={`$${values[i].toLocaleString()}`}
            />
            <span className="text-xs text-slate-500">{day}</span>
          </div>
        ))}
      </div>
    </div>
  )
}
