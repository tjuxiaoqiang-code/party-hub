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
