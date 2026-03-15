-- customer_contact: seller_id = vendor角色(profiles.role='vendor'), buyer_id = user角色(profiles.role='user')
-- buyer_id 为 null 表示手动添加的客户，非平台用户
alter table customer_contact add column if not exists buyer_id uuid references profiles(id) on delete set null;
create unique index if not exists idx_customer_contact_seller_buyer on customer_contact(seller_id, buyer_id) where buyer_id is not null;
