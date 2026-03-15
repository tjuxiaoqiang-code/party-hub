-- PartyHub: Products 测试数据（参考图片样式）
-- 为 listings 表填充 inventory, color, product_type, rating, votes_count
-- 依赖：已执行 schema.sql、20250318_listings_products_extended.sql
-- 使用前请将 YOUR_VENDOR_USER_ID 替换为你的 vendor 用户 UUID
--
-- 执行方式：
-- 1. 若已有 seed_dashboard_data 插入的 listings，可只执行下方 UPDATE 语句更新现有商品
-- 2. 若需全新插入，可先调用 seed_dashboard_data，再执行本文件的 UPDATE；或使用 seed_products_data 函数

-- 方法一：更新现有 listings（假设已有 8 个商品，来自 seed_dashboard_data）
-- 按 seller_id 批量更新该卖家的所有 listings
/*
UPDATE listings
SET
  inventory = CASE (random() * 3)::int
    WHEN 0 THEN 0
    WHEN 1 THEN (32 + (random() * 64)::int)
    ELSE (56 + (random() * 50)::int)
  END,
  color = (ARRAY['Black', 'White', 'Grey', 'Red', 'Gold', 'Blue'])[1 + (random() * 6)::int],
  product_type = (ARRAY['Hoodies', 'T-Shirt', 'T-Shirt', 'T-Shirt', 'Hoodies', 'T-Shirt'])[1 + (random() * 6)::int],
  rating = 4.0 + (random() * 1.1)::numeric(3,2),
  votes_count = (20 + (random() * 40)::int)
WHERE seller_id = 'YOUR_VENDOR_USER_ID'::uuid;
*/

-- 方法二：创建 seed_products_data 函数，插入完整 Products 风格测试数据
CREATE OR REPLACE FUNCTION seed_products_data(p_vendor_id uuid)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  v_lid uuid;
  v_listing_ids uuid[] := '{}';
  i int;
  v_titles text[] := ARRAY[
    'Men Grey Hoodie', 'Women Striped T-Shirt', 'Women White T-Shirt', 'Men White T-Shirt', 'Women Red T-Shirt',
    'Men Grey Hoodie', 'Women Striped T-Shirt', 'Women White T-Shirt', 'Men White T-Shirt', 'Women Red T-Shirt',
    'Birthday Balloon Arch Kit', 'Wedding Table Centerpieces', 'LED String Lights 50ft', 'Kids Party Tablecloth Set',
    'Photo Booth Props Set', 'Folding Party Tables', 'Festival Garlands', 'Disco Ball & Party Light'
  ];
  v_types text[] := ARRAY[
    'Hoodies', 'T-Shirt', 'T-Shirt', 'T-Shirt', 'T-Shirt', 'Hoodies', 'T-Shirt', 'T-Shirt', 'T-Shirt', 'T-Shirt',
    'Balloons', 'Wedding', 'Lighting', 'Birthday', 'Photo Booth', 'Tables', 'Decorations', 'Lighting'
  ];
  v_colors text[] := ARRAY['Black', 'White', 'White', 'White', 'White', 'Black', 'White', 'White', 'White', 'White', 'Gold', 'White', 'Warm White', 'Multi', 'Multi', 'White', 'Multi', 'Silver'];
  v_prices numeric[] := ARRAY[49.90, 34.90, 40.90, 49.90, 34.90, 49.90, 34.90, 40.90, 49.90, 34.90, 35, 89, 28, 25, 45, 120, 18, 32];
  v_inventory int[];
  v_rating numeric;
  v_votes int;
  v_cats text[] := ARRAY['balloon', 'balloon', 'lighting', 'birthday', 'photo-booth', 'tables-chairs', 'event-props', 'lighting'];
  v_photos text[] := ARRAY[
    'https://images.unsplash.com/photo-1533174072545-7a4b6ad7a6c3?w=600&h=450&fit=crop',
    'https://images.unsplash.com/photo-1533174072545-7a4b6ad7a6c3?w=600&h=450&fit=crop',
    'https://images.unsplash.com/photo-1533174072545-7a4b6ad7a6c3?w=600&h=450&fit=crop',
    'https://images.unsplash.com/photo-1533174072545-7a4b6ad7a6c3?w=600&h=450&fit=crop',
    'https://images.unsplash.com/photo-1533174072545-7a4b6ad7a6c3?w=600&h=450&fit=crop',
    'https://images.unsplash.com/photo-1533174072545-7a4b6ad7a6c3?w=600&h=450&fit=crop',
    'https://images.unsplash.com/photo-1533174072545-7a4b6ad7a6c3?w=600&h=450&fit=crop',
    'https://images.unsplash.com/photo-1533174072545-7a4b6ad7a6c3?w=600&h=450&fit=crop',
    'https://images.unsplash.com/photo-1533174072545-7a4b6ad7a6c3?w=600&h=450&fit=crop',
    'https://images.unsplash.com/photo-1533174072545-7a4b6ad7a6c3?w=600&h=450&fit=crop',
    'https://images.unsplash.com/photo-1530103862676-de8c9debad1d?w=600&h=450&fit=crop',
    'https://images.unsplash.com/photo-1519741497674-611481863552?w=600&h=450&fit=crop',
    'https://images.unsplash.com/photo-1513542789411-b6a5d4f31684?w=600&h=450&fit=crop',
    'https://images.unsplash.com/photo-1527529482837-4698179dc6ce?w=600&h=450&fit=crop',
    'https://images.unsplash.com/photo-1464366400600-7168b8af9bc3?w=600&h=450&fit=crop',
    'https://images.unsplash.com/photo-1478146896981-b80fe4633303?w=600&h=450&fit=crop',
    'https://images.unsplash.com/photo-1533174072545-7a4b6ad7a6c3?w=600&h=450&fit=crop',
    'https://images.unsplash.com/photo-1595526114035-0d4ed736b211?w=600&h=450&fit=crop'
  ];
BEGIN
  IF NOT EXISTS (SELECT 1 FROM profiles WHERE id = p_vendor_id) THEN
    RAISE EXCEPTION 'Vendor profile not found. Ensure the user has signed up and exists in profiles.';
  END IF;

  -- 更新 vendor profile（Vendor Share 页面展示用）
  UPDATE profiles
  SET
    location = COALESCE(location, 'New York, NY'),
    address = COALESCE(address, '123 Party Street'),
    city = COALESCE(city, 'New York'),
    country = COALESCE(country, 'USA'),
    phone = COALESCE(phone, '+1 555 123 4567')
  WHERE id = p_vendor_id;

  v_inventory := ARRAY[96, 56, 78, 32, 32, 96, 56, 0, 0, 0, 50, 24, 100, 80, 45, 10, 200, 30];

  FOR i IN 1..18 LOOP
    v_rating := 4.5 + (random() * 0.5);
    v_votes := 22 + (random() * 32)::int;

    INSERT INTO listings (
      seller_id, title, description, price, category_id, location, condition,
      inventory, color, product_type, rating, votes_count
    )
    VALUES (
      p_vendor_id,
      v_titles[i],
      'Test product for Products page demo.',
      v_prices[i],
      CASE WHEN i <= 10 THEN 'event-props' ELSE v_cats[1 + ((i - 11) % 8)] END,
      'New York, NY',
      'new'::listing_condition,
      v_inventory[i],
      v_colors[i],
      v_types[i],
      v_rating,
      v_votes
    )
    RETURNING id INTO v_lid;
    v_listing_ids := array_append(v_listing_ids, v_lid);

    INSERT INTO listing_photos (listing_id, url, sort_order)
    VALUES (v_lid, v_photos[i], 0);
  END LOOP;

  RETURN;
END;
$$;

-- 执行示例（替换为你的 vendor 用户 UUID）:
-- SELECT seed_products_data('YOUR_VENDOR_USER_ID'::uuid);
