-- 可选：Vendor Dashboard 展示/访问统计表
-- 用于后续「Unique Visits」等指标的真实数据
-- 运行 schema.sql 后如需此表，可在 SQL Editor 中执行本文件

create table if not exists listing_views (
  id uuid primary key default uuid_generate_v4(),
  listing_id uuid not null references listings(id) on delete cascade,
  viewer_id uuid references profiles(id) on delete set null,
  viewed_at timestamptz default now(),
  session_id text
);

create index idx_listing_views_listing on listing_views(listing_id);
create index idx_listing_views_viewed_at on listing_views(viewed_at);

-- RLS：仅允许插入，不允许随意查询他人数据
alter table listing_views enable row level security;

create policy "Anyone can insert view"
  on listing_views for insert with check (true);

create policy "Sellers can view own listing views"
  on listing_views for select using (
    exists (select 1 from listings where id = listing_views.listing_id and seller_id = auth.uid())
  );

comment on table listing_views is 'Tracks listing page views for vendor dashboard analytics';
