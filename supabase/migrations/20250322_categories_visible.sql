-- Add visible flag for "Visible on site" toggle
alter table categories add column if not exists visible boolean default true;
