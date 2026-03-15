-- PartyHub Supabase Schema
-- Run this in Supabase SQL Editor to create tables

-- Enable UUID extension
create extension if not exists "uuid-ossp";

-- Custom types
create type user_role as enum ('user', 'vendor', 'admin');
create type listing_condition as enum ('new', 'used');
create type order_status as enum ('pending', 'paid', 'completed', 'cancelled', 'refunded');
create type listing_status as enum ('active', 'sold', 'removed');

-- Categories (reference table)
create table if not exists categories (
  id text primary key,
  name text not null,
  slug text not null unique,
  icon text,
  image_url text,
  visible boolean default true
);

insert into categories (id, name, slug, icon) values
  ('wedding', 'Wedding decorations', 'wedding-decorations', '💒'),
  ('birthday', 'Birthday party supplies', 'birthday-party-supplies', '🎂'),
  ('balloon', 'Balloon decorations', 'balloon-decorations', '🎈'),
  ('event-props', 'Event props', 'event-props', '🎪'),
  ('tables-chairs', 'Party tables & chairs', 'party-tables-chairs', '🪑'),
  ('lighting', 'Lighting equipment', 'lighting-equipment', '💡'),
  ('photo-booth', 'Photo booth props', 'photo-booth-props', '📸')
on conflict (id) do nothing;

-- Profiles (extends auth.users)
create table if not exists profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text,
  avatar_url text,
  location text,
  email text,
  phone text,
  address text,
  role user_role default 'user',
  is_banned boolean default false,
  seller_rating numeric(3,2) default null,
  total_reviews int default 0,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- Listings
create table if not exists listings (
  id uuid primary key default uuid_generate_v4(),
  seller_id uuid not null references profiles(id) on delete cascade,
  title text not null,
  description text,
  price numeric(12,2) not null check (price >= 0),
  category_id text not null references categories(id),
  location text not null,
  condition listing_condition not null default 'used',
  availability boolean default true,
  status listing_status default 'active',
  is_featured boolean default false,
  inventory int default 0,
  color text,
  product_type text,
  rating numeric(3,2) default null,
  votes_count int default 0,
  sizes text,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

create index idx_listings_seller on listings(seller_id);
create index idx_listings_category on listings(category_id);
create index idx_listings_status on listings(status);
create index idx_listings_created on listings(created_at desc);
create index idx_listings_featured on listings(is_featured) where is_featured = true;

-- Listing photos (Supabase Storage stores files; this table tracks URLs)
create table if not exists listing_photos (
  id uuid primary key default uuid_generate_v4(),
  listing_id uuid not null references listings(id) on delete cascade,
  url text not null,
  sort_order int default 0,
  created_at timestamptz default now()
);

create index idx_listing_photos_listing on listing_photos(listing_id);

-- Favorites / Wishlist
create table if not exists favorites (
  user_id uuid not null references profiles(id) on delete cascade,
  listing_id uuid not null references listings(id) on delete cascade,
  created_at timestamptz default now(),
  primary key (user_id, listing_id)
);

-- Orders
create table if not exists orders (
  id uuid primary key default uuid_generate_v4(),
  buyer_id uuid not null references profiles(id) on delete restrict,
  seller_id uuid not null references profiles(id) on delete restrict,
  listing_id uuid not null references listings(id) on delete restrict,
  amount numeric(12,2) not null,
  stripe_payment_intent_id text,
  stripe_payment_status text,
  status order_status default 'pending',
  order_number text,
  fulfillment_status text check (fulfillment_status in ('ready', 'shipped', 'received')),
  notes text,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

create index idx_orders_buyer on orders(buyer_id);
create index idx_orders_seller on orders(seller_id);

-- Vendor customer notes (seller's notes and tags for buyers)
create table if not exists vendor_customer_notes (
  seller_id uuid not null references profiles(id) on delete cascade,
  buyer_id uuid not null references profiles(id) on delete cascade,
  notes text,
  tags text[] default '{}',
  created_at timestamptz default now(),
  updated_at timestamptz default now(),
  primary key (seller_id, buyer_id)
);

create index idx_vendor_customer_notes_seller on vendor_customer_notes(seller_id);

-- Customer contact (vendor's manually added customers)
create table if not exists customer_contact (
  id uuid primary key default uuid_generate_v4(),
  seller_id uuid not null references profiles(id) on delete cascade,
  first_name text not null,
  last_name text not null,
  email text,
  phone text,
  address text,
  apartment text,
  city text,
  country text,
  postal_code text,
  notes text,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

create index idx_customer_contact_seller on customer_contact(seller_id);

-- Reviews (seller ratings)
create table if not exists reviews (
  id uuid primary key default uuid_generate_v4(),
  order_id uuid not null references orders(id) on delete cascade,
  reviewer_id uuid not null references profiles(id) on delete cascade,
  reviewee_id uuid not null references profiles(id) on delete cascade,
  rating int not null check (rating >= 1 and rating <= 5),
  comment text,
  created_at timestamptz default now(),
  unique(order_id, reviewer_id)
);

-- Chats (conversation per listing + buyer)
create table if not exists chats (
  id uuid primary key default uuid_generate_v4(),
  listing_id uuid not null references listings(id) on delete cascade,
  buyer_id uuid not null references profiles(id) on delete cascade,
  seller_id uuid not null references profiles(id) on delete cascade,
  created_at timestamptz default now(),
  updated_at timestamptz default now(),
  unique(listing_id, buyer_id)
);

create index idx_chats_buyer on chats(buyer_id);
create index idx_chats_seller on chats(seller_id);

-- Messages (real-time)
create table if not exists messages (
  id uuid primary key default uuid_generate_v4(),
  chat_id uuid not null references chats(id) on delete cascade,
  sender_id uuid not null references profiles(id) on delete cascade,
  content text not null,
  read_at timestamptz,
  created_at timestamptz default now()
);

create index idx_messages_chat on messages(chat_id);
create index idx_messages_created on messages(chat_id, created_at);

-- Enable RLS
alter table profiles enable row level security;
alter table listings enable row level security;
alter table listing_photos enable row level security;
alter table favorites enable row level security;
alter table orders enable row level security;
alter table reviews enable row level security;
alter table chats enable row level security;
alter table messages enable row level security;

-- Profiles: public read, own write
create policy "Profiles are viewable by everyone" on profiles for select using (true);
create policy "Users can update own profile" on profiles for update using (auth.uid() = id);
create policy "Users can insert own profile" on profiles for insert with check (auth.uid() = id);

-- Listings: public read active, own full
create policy "Active listings are viewable by everyone" on listings for select using (status = 'active' or seller_id = auth.uid() or exists (select 1 from profiles where id = auth.uid() and role = 'admin'));
create policy "Users can insert own listings" on listings for insert with check (auth.uid() = seller_id and not (select is_banned from profiles where id = auth.uid()));
create policy "Users can update own listings" on listings for update using (seller_id = auth.uid());
create policy "Admins can update any listing" on listings for update using (exists (select 1 from profiles where id = auth.uid() and role = 'admin'));
create policy "Sellers can delete own listings" on listings for delete using (seller_id = auth.uid());

-- Listing photos
create policy "Listing photos viewable with listing" on listing_photos for select using (true);
create policy "Users can manage photos of own listings" on listing_photos for all using (exists (select 1 from listings where id = listing_photos.listing_id and seller_id = auth.uid()));

-- Favorites
create policy "Users can view own favorites" on favorites for select using (auth.uid() = user_id);
create policy "Users can manage own favorites" on favorites for all using (auth.uid() = user_id);

-- Orders
create policy "Users can view own orders" on orders for select using (auth.uid() = buyer_id or auth.uid() = seller_id);
create policy "Users can create orders as buyer" on orders for insert with check (auth.uid() = buyer_id);
create policy "Orders can be updated for payment" on orders for update using (auth.uid() = buyer_id or auth.uid() = seller_id);
create policy "Sellers can delete own orders" on orders for delete using (auth.uid() = seller_id);

-- Reviews
create policy "Reviews are viewable by everyone" on reviews for select using (true);
create policy "Buyers can insert review for own order" on reviews for insert with check (auth.uid() = reviewer_id);

-- Chats
create policy "Participants can view chat" on chats for select using (auth.uid() = buyer_id or auth.uid() = seller_id);
create policy "Buyers can create chat" on chats for insert with check (auth.uid() = buyer_id);

-- Messages
create policy "Participants can view messages" on messages for select using (exists (select 1 from chats where id = messages.chat_id and (buyer_id = auth.uid() or seller_id = auth.uid())));
create policy "Participants can send messages" on messages for insert with check (exists (select 1 from chats where id = messages.chat_id and (buyer_id = auth.uid() or seller_id = auth.uid())));

-- Trigger: create profile on signup (role from user_metadata.role: user | vendor | admin)
create or replace function public.handle_new_user()
returns trigger as $$
declare
  r text := coalesce(new.raw_user_meta_data->>'role', 'user');
begin
  if r not in ('user', 'vendor', 'admin') then
    r := 'user';
  end if;
  insert into public.profiles (id, full_name, avatar_url, role)
  values (new.id, new.raw_user_meta_data->>'full_name', new.raw_user_meta_data->>'avatar_url', r::user_role);
  return new;
end;
$$ language plpgsql security definer;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- Trigger: update profile updated_at
create or replace function public.update_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

create trigger profiles_updated_at before update on profiles for each row execute procedure update_updated_at();
create trigger listings_updated_at before update on listings for each row execute procedure update_updated_at();
create trigger orders_updated_at before update on orders for each row execute procedure update_updated_at();
create trigger chats_updated_at before update on chats for each row execute procedure update_updated_at();

-- Realtime for messages
alter publication supabase_realtime add table messages;
