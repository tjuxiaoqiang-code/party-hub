'use client'

import { useState } from 'react'

const hours = ['4am', '6am', '8am', '10am', '12pm', '2pm', '4pm']
const may21 = [12, 18, 22, 28, 34, 30, 25]
const may22 = [8, 15, 34, 42, 38, 45, 40]

export function OrdersOverTimeChart() {
  const [range, setRange] = useState('Last 12 Hours')
  const maxVal = Math.max(...may21, ...may22)

  return (
    <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
        <div>
          <h3 className="font-semibold text-slate-900">Orders Over Time</h3>
          <p className="text-sm text-slate-500 mt-0.5">645 Orders on May 22 · 472 Orders on May 21</p>
        </div>
        <button
          type="button"
          className="flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-700 hover:bg-slate-50"
        >
          {range} <span>▼</span>
        </button>
      </div>
      <div className="flex gap-4 mb-4">
        <span className="flex items-center gap-2 text-sm text-slate-500">
          <span className="w-3 h-3 rounded-sm bg-slate-300" /> May 21
        </span>
        <span className="flex items-center gap-2 text-sm text-slate-500">
          <span className="w-3 h-3 rounded-sm bg-primary-500" /> May 22
        </span>
      </div>
      <div className="h-48 flex items-end gap-1">
        {hours.map((hour, i) => (
          <div key={hour} className="flex-1 flex flex-col items-center gap-1">
            <div className="w-full flex flex-col gap-0.5 items-center justify-end flex-1 max-h-full">
              <div
                className="w-full max-w-[80%] rounded-t bg-slate-200 transition hover:opacity-90"
                style={{ height: `${(may21[i] / maxVal) * 100}%`, minHeight: '4px' }}
              />
              <div
                className="w-full max-w-[80%] rounded-t bg-primary-500 transition hover:opacity-90"
                style={{ height: `${(may22[i] / maxVal) * 100}%`, minHeight: '4px' }}
              />
            </div>
            <span className="text-xs text-slate-500">{hour}</span>
          </div>
        ))}
      </div>
    </div>
  )
}
