# PartyHub

Full-stack marketplace for buying and selling **second-hand party supplies**. Built with Next.js 14, Supabase, and Stripe.

## Tech Stack

- **Next.js 14** (App Router)
- **React** + TypeScript
- **TailwindCSS**
- **Supabase** (Postgres, Auth, Storage, Realtime)
- **Stripe** (payments)

## Features

- **User system**: Sign up / log in, profiles, seller rating, dashboard
- **Listings**: Post items with title, description, price, category, location, condition, photos
- **Categories**: Wedding decorations, Birthday party supplies, Balloon decorations, Event props, Party tables & chairs, Lighting equipment, Photo booth props
- **Marketplace**: Search, category/location filters, sort by newest or price, favorites (wishlist), listing detail page
- **Chat**: Real-time messaging between buyer and seller (Supabase Realtime)
- **Orders**: Buy now, Stripe checkout, order history
- **Admin panel**: Feature listings, remove listings, ban users (admin role required)
- **SEO**: Metadata and Open Graph on key pages
- **Responsive**: Mobile-friendly layout

## Project Structure

```
party-hub/
├── src/
│   ├── app/
│   │   ├── api/           # API routes (checkout, upload, webhooks, admin)
│   │   ├── marketplace/   # Marketplace + listing detail
│   │   ├── post/          # Post listing
│   │   ├── login/        # Login page
│   │   ├── register/     # Sign up page
│   │   ├── dashboard/    # User dashboard
│   │   ├── orders/       # Order history
│   │   ├── profile/       # User profile
│   │   ├── chat/         # Messages
│   │   └── admin/        # Admin panel
│   ├── components/
│   │   ├── layout/        # Header, Footer
│   │   ├── listings/     # ListingCard, SearchBar, PostListingForm, BuyButton, etc.
│   │   ├── auth/         # LoginForm, RegisterForm
│   │   ├── profile/      # ProfileForm
│   │   ├── chat/         # ChatRoom
│   │   └── admin/        # AdminActions, AdminUserActions
│   ├── lib/
│   │   ├── supabase/     # Browser + server clients, middleware
│   │   └── actions/      # Server actions (auth, listings, orders, profile, admin)
│   └── types/            # database.ts (types + constants)
├── supabase/
│   └── schema.sql        # Full DB schema (tables, RLS, triggers)
├── .env.example
└── README.md
```

## Setup

**详细逐步配置（安装、Supabase、Stripe、管理员）：** 见 [docs/SETUP.md](docs/SETUP.md)。

### 1. Clone and install

```bash
cd party-hub
npm install
```

### 2. Supabase

1. Create a project at [supabase.com](https://supabase.com).
2. In the SQL Editor, run the contents of `supabase/schema.sql` to create tables, RLS, and triggers.
3. In Authentication → URL Configuration, set Site URL and Redirect URLs (e.g. `http://localhost:3000`).
4. In Storage, create a **public** bucket named `listing-photos` and add a policy so authenticated users can upload (e.g. allow `auth.uid()` to insert/update/delete under their path).
5. Copy `.env.example` to `.env.local` and set:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `SUPABASE_SERVICE_ROLE_KEY` (for webhooks and admin; keep secret)

### 3. Stripe

1. Create a Stripe account and get test keys.
2. In Stripe Dashboard → Developers → Webhooks, add endpoint:
   - URL: `https://your-domain.com/api/webhooks/stripe` (for local testing use Stripe CLI: `stripe listen --forward-to localhost:3000/api/webhooks/stripe`)
   - Event: `payment_intent.succeeded`
3. In `.env.local` set:
   - `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY`
   - `STRIPE_SECRET_KEY`
   - `STRIPE_WEBHOOK_SECRET` (from the webhook signing secret)

### 4. Create an admin user

After signing up, set yourself as admin in Supabase:

```sql
update profiles set role = 'admin' where id = 'your-user-uuid';
```

### 5. Run the app

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Scripts

- `npm run dev` – development
- `npm run build` – production build
- `npm start` – run production build
- `npm run lint` – ESLint

## Environment variables

| Variable | Description |
|----------|-------------|
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Supabase anon (public) key |
| `SUPABASE_SERVICE_ROLE_KEY` | Supabase service role key (server-only) |
| `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY` | Stripe publishable key |
| `STRIPE_SECRET_KEY` | Stripe secret key |
| `STRIPE_WEBHOOK_SECRET` | Stripe webhook signing secret |

## License

MIT
