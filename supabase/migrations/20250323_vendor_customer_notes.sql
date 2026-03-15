-- Vendor notes and tags for customers (buyers)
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
