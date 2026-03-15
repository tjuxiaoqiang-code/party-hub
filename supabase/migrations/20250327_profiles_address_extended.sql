-- Add address detail fields to profiles (match customer_contact / Add Customer form)
alter table profiles add column if not exists apartment text;
alter table profiles add column if not exists city text;
alter table profiles add column if not exists country text;
alter table profiles add column if not exists postal_code text;
