-- Add product display fields to listings for Products page
alter table listings add column if not exists inventory int default 0;
alter table listings add column if not exists color text;
alter table listings add column if not exists product_type text;
alter table listings add column if not exists rating numeric(3,2) default null;
alter table listings add column if not exists votes_count int default 0;
