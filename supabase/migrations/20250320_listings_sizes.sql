-- Add sizes for product variants (e.g. S,M,L,XL,XXL)
alter table listings add column if not exists sizes text;
