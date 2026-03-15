-- Add image_url to categories for Categories page grid
alter table categories add column if not exists image_url text;
