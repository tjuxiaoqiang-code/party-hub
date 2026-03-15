-- PartyHub: Vendor Dashboard 测试数据
-- 使用前请先在 Supabase Authentication 中至少有一个用户，并将其 UUID 填入下方。
-- 若有第二个用户（买家），可填入 p_buyer_id，否则只插入商品不插入订单。
--
-- 依赖：已执行 supabase/schema.sql（表 profiles, listings, listing_photos, orders 已存在）
-- 可选：执行 supabase/migrations/20250306_listing_views.sql 可增加 listing_views 表用于访问统计

-- 方法一：调用函数插入（推荐）
-- 将 YOUR_VENDOR_USER_ID 替换为你的用户 UUID（Supabase → Authentication → Users → 复制 User UID）
-- 将 YOUR_BUYER_USER_ID 替换为第二个用户的 UUID（可选，不填则只插入 listings）

/*
SELECT seed_dashboard_data(
  'YOUR_VENDOR_USER_ID'::uuid,
  'YOUR_BUYER_USER_ID'::uuid   -- 可选，若无第二个用户可传 null
);
*/

-- 方法二：直接插入（需先替换下方 UUID）
-- 取消注释并替换 VENDOR_UUID / BUYER_UUID 后执行

/*
DO $$
DECLARE
  v_vendor_id uuid := 'VENDOR_UUID';  -- 替换为你的 vendor 用户 ID
  v_buyer_id  uuid := 'BUYER_UUID';   -- 替换为买家用户 ID（可与 vendor 不同账号）
  v_lid1 uuid; v_lid2 uuid; v_lid3 uuid; v_lid4 uuid; v_lid5 uuid;
BEGIN
  INSERT INTO listings (id, seller_id, title, description, price, category_id, location, condition, is_featured)
  VALUES
    (gen_random_uuid(), v_vendor_id, 'Birthday Balloon Arch Kit - Gold & White', 'Used once, like new. Includes pump.', 35, 'balloon', 'New York, NY', 'used', true),
    (gen_random_uuid(), v_vendor_id, 'Wedding Table Centerpieces (12 pcs)', 'Elegant faux flowers, reusable.', 89, 'wedding', 'Los Angeles, CA', 'new', true),
    (gen_random_uuid(), v_vendor_id, 'LED String Lights 50ft - Warm White', 'Outdoor/indoor, used for one event.', 28, 'lighting', 'Chicago, IL', 'used', false),
    (gen_random_uuid(), v_vendor_id, 'Kids Party Tablecloth & Plates Set', 'Dinosaur theme, 20 sets.', 25, 'birthday', 'Houston, TX', 'used', false),
    (gen_random_uuid(), v_vendor_id, 'Photo Booth Props Set - 30 pcs', 'Hats, glasses, signs.', 45, 'photo-booth', 'Seattle, WA', 'new', true)
  RETURNING id INTO v_lid1;
  -- 取刚插入的 5 个 listing id（上面只 RETURNING 一个，下面用子查询）
END $$;
*/

-- 创建种子函数（首次运行）
CREATE OR REPLACE FUNCTION seed_dashboard_data(
  p_vendor_id uuid,
  p_buyer_id uuid DEFAULT NULL
)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  v_lid uuid;
  v_listing_ids uuid[] := '{}';
  i int;
BEGIN
  IF NOT EXISTS (SELECT 1 FROM profiles WHERE id = p_vendor_id) THEN
    RAISE EXCEPTION 'Vendor profile not found. Ensure the user has signed up and exists in profiles.';
  END IF;

  -- 更新 vendor profile（Vendor Share 页面展示用）：地址、电话等
  UPDATE profiles
  SET
    location = COALESCE(location, 'New York, NY'),
    address = COALESCE(address, '123 Party Street'),
    city = COALESCE(city, 'New York'),
    country = COALESCE(country, 'USA'),
    phone = COALESCE(phone, '+1 555 123 4567')
  WHERE id = p_vendor_id;

  -- 插入 8 个测试商品
  FOR i IN 1..8 LOOP
    INSERT INTO listings (seller_id, title, description, price, category_id, location, condition, is_featured)
    VALUES (
      p_vendor_id,
      (ARRAY[
        'Birthday Balloon Arch Kit - Gold & White',
        'Wedding Table Centerpieces (12 pcs)',
        'LED String Lights 50ft - Warm White',
        'Kids Party Tablecloth & Plates Set',
        'Photo Booth Props Set - 30 pcs',
        'Folding Party Tables (2) + 8 Chairs',
        'Festival Garlands & Paper Decorations',
        'Disco Ball & Party Light Combo'
      ])[i],
      'Test description for demo. Great condition.',
      (ARRAY[35, 89, 28, 25, 45, 120, 18, 32])[i],
      (ARRAY['balloon', 'wedding', 'lighting', 'birthday', 'photo-booth', 'tables-chairs', 'event-props', 'lighting'])[i],
      (ARRAY['New York, NY', 'Los Angeles, CA', 'Chicago, IL', 'Houston, TX', 'Seattle, WA', 'Miami, FL', 'Boston, MA', 'Denver, CO'])[i],
      CASE WHEN i IN (2, 5) THEN 'new'::listing_condition ELSE 'used'::listing_condition END,
      i IN (1, 2, 5, 8)
    )
    RETURNING id INTO v_lid;
    v_listing_ids := array_append(v_listing_ids, v_lid);
  END LOOP;

  -- 为 8 个商品插入符合 category 的图片（balloon, wedding, lighting, birthday, photo-booth, tables-chairs, event-props, lighting）
  FOR i IN 1..8 LOOP
    INSERT INTO listing_photos (listing_id, url, sort_order)
    VALUES (
      v_listing_ids[i],
      (ARRAY[
        'https://images.unsplash.com/photo-1530103862676-de8c9debad1d?w=600&h=450&fit=crop',
        'https://images.unsplash.com/photo-1519741497674-611481863552?w=600&h=450&fit=crop',
        'https://images.unsplash.com/photo-1513542789411-b6a5d4f31684?w=600&h=450&fit=crop',
        'https://images.unsplash.com/photo-1527529482837-4698179dc6ce?w=600&h=450&fit=crop',
        'https://images.unsplash.com/photo-1464366400600-7168b8af9bc3?w=600&h=450&fit=crop',
        'https://images.unsplash.com/photo-1478146896981-b80fe4633303?w=600&h=450&fit=crop',
        'https://images.unsplash.com/photo-1533174072545-7a4b6ad7a6c3?w=600&h=450&fit=crop',
        'https://images.unsplash.com/photo-1595526114035-0d4ed736b211?w=600&h=450&fit=crop'
      ])[i],
      0
    );
  END LOOP;

  -- 若有买家 ID，插入测试订单（卖家 = p_vendor_id，买家 = p_buyer_id）
  IF p_buyer_id IS NOT NULL AND EXISTS (SELECT 1 FROM profiles WHERE id = p_buyer_id) THEN
    INSERT INTO orders (buyer_id, seller_id, listing_id, amount, status)
    VALUES
      (p_buyer_id, p_vendor_id, v_listing_ids[1], 35, 'paid'::order_status),
      (p_buyer_id, p_vendor_id, v_listing_ids[2], 89, 'paid'::order_status),
      (p_buyer_id, p_vendor_id, v_listing_ids[3], 28, 'pending'::order_status),
      (p_buyer_id, p_vendor_id, v_listing_ids[4], 25, 'paid'::order_status),
      (p_buyer_id, p_vendor_id, v_listing_ids[5], 45, 'completed'::order_status);
  END IF;

  RETURN;
END;
$$;

-- 执行示例（取消注释并替换为你的 UUID 后运行）:
-- SELECT seed_dashboard_data('这里填你的用户UUID'::uuid, NULL);                    -- 只插入商品
-- SELECT seed_dashboard_data('卖家UUID'::uuid, '买家UUID'::uuid);                   -- 插入商品 + 订单
