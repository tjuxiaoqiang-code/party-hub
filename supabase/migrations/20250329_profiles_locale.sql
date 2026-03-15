-- Add language and timezone for vendor settings
alter table profiles add column if not exists language text default 'en';
alter table profiles add column if not exists timezone text default 'UTC';
