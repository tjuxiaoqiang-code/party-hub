'use client'

import { useState } from 'react'

const PLANS = [
  {
    id: 'basic',
    name: 'Basic Plan',
    price: 12,
    features: [
      { label: 'Free Domain', included: true },
      { label: 'Google Ads Credit', included: true },
      { label: 'Up to 5 Users', included: true },
      { label: 'Free SSL Security', included: true },
      { label: 'Up to 100 Products', included: true },
      { label: 'Chat Inbox', included: false },
      { label: 'Unlimited Storage', included: false },
      { label: 'No Transaction Fee', included: false },
    ],
    recommended: false,
  },
  {
    id: 'professional',
    name: 'Professional Plan',
    price: 20,
    features: [
      { label: 'Free Domain', included: true },
      { label: 'Google Ads Credit', included: true },
      { label: 'Up to 5 Users', included: true },
      { label: 'Free SSL Security', included: true },
      { label: 'Up to 100 Products', included: true },
      { label: 'Chat Inbox', included: true },
      { label: 'Unlimited Storage', included: true },
      { label: 'No Transaction Fee', included: false },
    ],
    recommended: true,
  },
  {
    id: 'business',
    name: 'Business Plan',
    price: 45,
    features: [
      { label: 'Free Domain', included: true },
      { label: 'Google Ads Credit', included: true },
      { label: 'Up to 5 Users', included: true },
      { label: 'Free SSL Security', included: true },
      { label: 'Up to 100 Products', included: true },
      { label: 'Chat Inbox', included: true },
      { label: 'Unlimited Storage', included: true },
      { label: 'No Transaction Fee', included: true },
    ],
    recommended: false,
  },
]

const FAQ_ITEMS = [
  {
    q: 'Is there any discount for yearly subscription?',
    a: 'Yes, we offer up to 20% discount when you choose annual billing.',
  },
  {
    q: 'Can I change my current plan?',
    a: 'Yes, you can upgrade or downgrade your plan at any time. Changes take effect at the next billing cycle.',
  },
  {
    q: 'How do I cancel a subscription?',
    a: 'You can cancel or change your subscription at any time without any additional charges. If you want to cancel your subscription go to your profile page and click on billing information.',
  },
  {
    q: 'How to purchase a domain?',
    a: 'Domain purchase is included in all plans. You can configure your domain from the Settings page after subscribing.',
  },
]

export function ChoosePlanContent() {
  const [billingCycle, setBillingCycle] = useState<'monthly' | 'annually'>('annually')
  const [expandedFaq, setExpandedFaq] = useState<number | null>(2)

  const getPrice = (basePrice: number) => {
    if (billingCycle === 'annually') {
      const annualTotal = basePrice * 0.8 * 12
      return (Math.round(annualTotal * 100) / 100 / 12).toFixed(2)
    }
    return basePrice.toFixed(2)
  }

  return (
    <>
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Choose a Plan</h1>
        <p className="text-slate-600 mt-1">
          Pricing Plans - Familiarize yourself with the payment plans below. Pick best pricing plan to fit your needs.
        </p>

        <div className="flex items-center gap-3 mt-6">
          <button
            type="button"
            onClick={() => setBillingCycle('monthly')}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition ${
              billingCycle === 'monthly'
                ? 'bg-primary-600 text-white'
                : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
            }`}
          >
            Bill Monthly
          </button>
          <button
            type="button"
            onClick={() => setBillingCycle('annually')}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition ${
              billingCycle === 'annually'
                ? 'bg-primary-600 text-white'
                : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
            }`}
          >
            Bill Annually
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-8">
          {PLANS.map((plan) => (
            <div
              key={plan.id}
              className={`rounded-xl border-2 p-6 bg-white min-w-0 overflow-hidden ${
                plan.recommended ? 'border-primary-500 shadow-lg' : 'border-slate-200'
              }`}
            >
              {plan.recommended && (
                <span className="inline-block px-3 py-1 rounded-full bg-primary-100 text-primary-700 text-xs font-semibold mb-4">
                  Recommended
                </span>
              )}
              <h3 className="text-lg font-semibold text-slate-900 truncate">{plan.name}</h3>
              <div className="mt-2 flex items-baseline gap-1 min-w-0">
                <span className="text-3xl font-bold text-slate-900 shrink-0">${getPrice(plan.price)}</span>
                <span className="text-slate-500 shrink-0">/month</span>
              </div>
              <ul className="mt-6 space-y-3 min-w-0">
                {plan.features.map((f, i) => (
                  <li key={i} className="flex items-center gap-2 text-sm min-w-0">
                    {f.included ? (
                      <svg className="w-5 h-5 text-green-500 shrink-0" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                      </svg>
                    ) : (
                      <svg className="w-5 h-5 text-slate-300 shrink-0" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
                      </svg>
                    )}
                    <span className={`truncate ${f.included ? 'text-slate-700' : 'text-slate-400'}`}>{f.label}</span>
                  </li>
                ))}
              </ul>
              <button
                type="button"
                className={`mt-6 w-full py-2.5 rounded-lg text-sm font-medium transition ${
                  plan.recommended
                    ? 'bg-primary-600 text-white hover:bg-primary-700'
                    : 'border border-slate-300 text-slate-700 hover:bg-slate-50'
                }`}
              >
                Select Plan
              </button>
            </div>
          ))}
        </div>

        <p className="text-sm text-slate-500 mt-6">Cancel or upgrade your plan anytime.</p>
      </div>

      <div>
        <h2 className="text-xl font-bold text-slate-900 mb-4">Frequently Asked Questions</h2>
        <div className="space-y-2">
          {FAQ_ITEMS.map((item, i) => (
            <div
              key={i}
              className="rounded-lg border border-slate-200 bg-white overflow-hidden"
            >
              <button
                type="button"
                onClick={() => setExpandedFaq(expandedFaq === i ? null : i)}
                className="w-full flex items-center justify-between px-4 py-3 text-left text-sm font-medium text-slate-900 hover:bg-slate-50"
              >
                {item.q}
                <span className={`shrink-0 transition ${expandedFaq === i ? 'rotate-180' : ''}`}>
                  <svg className="w-5 h-5 text-slate-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                  </svg>
                </span>
              </button>
              {expandedFaq === i && (
                <div className="px-4 pb-3 text-sm text-slate-600 border-t border-slate-100">
                  {item.a}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </>
  )
}
