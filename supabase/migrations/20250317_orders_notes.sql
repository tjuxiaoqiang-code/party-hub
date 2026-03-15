-- Add notes column to orders
alter table orders add column if not exists notes text;
