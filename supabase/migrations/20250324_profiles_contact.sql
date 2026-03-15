-- Add contact fields to profiles for customer detail
alter table profiles add column if not exists email text;
alter table profiles add column if not exists phone text;
alter table profiles add column if not exists address text;
