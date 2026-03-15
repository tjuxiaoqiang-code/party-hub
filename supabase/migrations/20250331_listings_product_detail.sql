-- Product detail page: SKU, original_price, brand, tags, location coordinates
alter table listings add column if not exists sku text;
alter table listings add column if not exists original_price numeric(12,2);
alter table listings add column if not exists brand text;
alter table listings add column if not exists tags text[] default '{}';
alter table listings add column if not exists location_lat numeric(10,7);
alter table listings add column if not exists location_lng numeric(10,7);

-- Product reviews (customer reviews on listings, not order reviews)
create table if not exists listing_reviews (
  id uuid primary key default uuid_generate_v4(),
  listing_id uuid not null references listings(id) on delete cascade,
  user_id uuid not null references profiles(id) on delete cascade,
  rating int not null check (rating >= 1 and rating <= 5),
  comment text,
  created_at timestamptz default now()
);

create index idx_listing_reviews_listing on listing_reviews(listing_id);
alter table listing_reviews enable row level security;

create policy "Listing reviews are viewable by everyone" on listing_reviews for select using (true);
create policy "Authenticated users can insert listing reviews" on listing_reviews for insert with check (auth.uid() = user_id);

-- Product Q&A
create table if not exists listing_questions (
  id uuid primary key default uuid_generate_v4(),
  listing_id uuid not null references listings(id) on delete cascade,
  user_id uuid references profiles(id) on delete set null,
  question text not null,
  answer text,
  answered_at timestamptz,
  created_at timestamptz default now()
);

create index idx_listing_questions_listing on listing_questions(listing_id);
alter table listing_questions enable row level security;

create policy "Listing questions are viewable by everyone" on listing_questions for select using (true);
create policy "Authenticated users can insert listing questions" on listing_questions for insert with check (auth.uid() = user_id);
