-- Replace listing_reviews with order_reviews (one review per order)
drop table if exists listing_reviews;

create table order_reviews (
  id uuid primary key default uuid_generate_v4(),
  order_id uuid not null references orders(id) on delete cascade,
  user_id uuid not null references profiles(id) on delete cascade,
  rating int not null check (rating >= 1 and rating <= 5),
  comment text,
  created_at timestamptz default now(),
  unique(order_id)
);

create index idx_order_reviews_order on order_reviews(order_id);
alter table order_reviews enable row level security;

create policy "Order reviews are viewable by everyone" on order_reviews for select using (true);
create policy "Authenticated users can insert order reviews" on order_reviews for insert with check (auth.uid() = user_id);
