import { NextResponse } from 'next/server'
import Stripe from 'stripe'
import { createClient } from '@supabase/supabase-js'

function getStripe() {
  const key = process.env.STRIPE_SECRET_KEY
  if (!key) throw new Error('STRIPE_SECRET_KEY is not configured')
  return new Stripe(key)
}

export async function POST(request: Request) {
  const body = await request.text()
  const sig = request.headers.get('stripe-signature')
  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET
  if (!sig || !webhookSecret) {
    return NextResponse.json({ error: 'Missing signature' }, { status: 400 })
  }
  let event: Stripe.Event
  try {
    const stripe = getStripe()
    event = stripe.webhooks.constructEvent(body, sig, webhookSecret)
  } catch (err) {
    return NextResponse.json({ error: 'Invalid signature' }, { status: 400 })
  }

  if (event.type === 'payment_intent.succeeded') {
    const pi = event.data.object as Stripe.PaymentIntent
    const { listing_id, buyer_id, seller_id } = pi.metadata
    if (!listing_id || !buyer_id || !seller_id) {
      return NextResponse.json({ error: 'Missing metadata' }, { status: 400 })
    }
    const supabase = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.SUPABASE_SERVICE_ROLE_KEY!
    )
    await supabase.from('orders').insert({
      listing_id,
      buyer_id,
      seller_id,
      amount: pi.amount / 100,
      stripe_payment_intent_id: pi.id,
      stripe_payment_status: pi.status,
      status: 'paid',
    })
    await supabase
      .from('listings')
      .update({ status: 'sold', availability: false })
      .eq('id', listing_id)
  }

  return NextResponse.json({ received: true })
}
