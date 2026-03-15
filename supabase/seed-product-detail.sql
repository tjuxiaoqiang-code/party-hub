-- Product Detail Page 测试数据
-- 依赖：schema.sql, 20250331_listings_product_detail.sql, 20250333_order_reviews.sql
-- 需要先有 vendor 用户，将 YOUR_VENDOR_USER_ID 替换为实际 UUID

-- 1. 添加 Beauty 分类
insert into categories (id, name, slug, icon, image_url) values
  ('beauty', 'Beauty', 'beauty', '💄', 'https://images.unsplash.com/photo-1596462502278-27bfdc403348?w=600&h=450&fit=crop')
on conflict (id) do update set
  name = excluded.name,
  slug = excluded.slug,
  icon = excluded.icon,
  image_url = excluded.image_url;

-- 2. 插入主商品（眉笔）及图片 - 替换 YOUR_VENDOR_USER_ID
/*
insert into listings (
  seller_id, title, description, price, original_price, category_id, location,
  condition, availability, sku, brand, tags, location_lat, location_lng,
  inventory, color, product_type, rating, votes_count
) values (
  'YOUR_VENDOR_USER_ID'::uuid,
  'Popfeel Eyebrow Pencil Waterproof',
  E'Long-lasting waterproof eyebrow pencil for natural-looking brows.\n\nFeatures:\n• Waterproof formula\n• Easy to apply\n• Natural finish\n• Long-lasting wear\n\nWhy choose this makeup?\n• Dermatologist tested\n• Cruelty-free\n• Suitable for all skin types',
  20.25,
  25.00,
  'beauty',
  '68, Rupsha Road, Khulna, B.K.',
  'new'::listing_condition,
  true,
  'PF-EBP-001',
  'Popfeel',
  ARRAY['eyebrow', 'makeup', 'waterproof'],
  22.8167,
  89.5500,
  50,
  'Brown',
  'Eyebrow Pencil',
  4.8,
  1
)
returning id;
*/

-- 3. 使用函数插入完整测试数据（含商品、图片、评论、问答）
CREATE OR REPLACE FUNCTION seed_product_detail_data(p_vendor_id uuid)
RETURNS uuid
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  v_listing_id uuid;
  v_reviewer_ids uuid[];
  v_reviewer_id uuid;
  i int;
BEGIN
  IF NOT EXISTS (SELECT 1 FROM profiles WHERE id = p_vendor_id) THEN
    RAISE EXCEPTION 'Vendor profile not found.';
  END IF;

  -- 插入主商品
  INSERT INTO listings (
    seller_id, title, description, price, original_price, category_id, location,
    condition, availability, sku, brand, tags, location_lat, location_lng,
    inventory, color, product_type, rating, votes_count
  ) VALUES (
    p_vendor_id,
    'Popfeel Eyebrow Pencil Waterproof',
    E'Long-lasting waterproof eyebrow pencil for natural-looking brows.\n\nFeatures:\n• Waterproof formula\n• Easy to apply\n• Natural finish\n• Long-lasting wear\n\nWhy choose this makeup?\n• Dermatologist tested\n• Cruelty-free\n• Suitable for all skin types',
    20.25,
    25.00,
    'beauty',
    '68, Rupsha Road, Khulna, B.K.',
    'new'::listing_condition,
    true,
    'PF-EBP-001',
    'Popfeel',
    ARRAY['eyebrow', 'makeup', 'waterproof'],
    22.8167,
    89.5500,
    50,
    'Brown',
    'Eyebrow Pencil',
    4.8,
    3
  )
  RETURNING id INTO v_listing_id;

  -- 商品图片
  INSERT INTO listing_photos (listing_id, url, sort_order) VALUES
    (v_listing_id, 'https://images.unsplash.com/photo-1596462502278-27bfdc403348?w=800&h=800&fit=crop', 0),
    (v_listing_id, 'https://images.unsplash.com/photo-1522335789203-aabd1fc54bc9?w=800&h=800&fit=crop', 1),
    (v_listing_id, 'https://images.unsplash.com/photo-1608248543803-ba4f8c70ae0b?w=800&h=800&fit=crop', 2),
    (v_listing_id, 'https://images.unsplash.com/photo-1596462502278-27bfdc403348?w=800&h=800&fit=crop', 3);

  -- 获取可用的 reviewer（排除 seller）
  SELECT array_agg(id) INTO v_reviewer_ids
  FROM profiles
  WHERE id != p_vendor_id
  LIMIT 5;

  -- 插入 3 个订单并添加 order_reviews（每个 order 只能评价一次）
  IF array_length(v_reviewer_ids, 1) >= 3 THEN
    WITH new_orders AS (
      INSERT INTO orders (buyer_id, seller_id, listing_id, amount, status)
      VALUES
        (v_reviewer_ids[1], p_vendor_id, v_listing_id, 20.25, 'paid'::order_status),
        (v_reviewer_ids[2], p_vendor_id, v_listing_id, 20.25, 'paid'::order_status),
        (v_reviewer_ids[3], p_vendor_id, v_listing_id, 20.25, 'paid'::order_status)
      RETURNING id, buyer_id, created_at
    ),
    numbered AS (
      SELECT id, buyer_id, row_number() OVER (ORDER BY created_at) rn FROM new_orders
    ),
    reviews AS (
      SELECT 1 rn, 5 rating, 'Good Product!'::text comment UNION ALL
      SELECT 2, 5, 'Love it! Very natural look.' UNION ALL
      SELECT 3, 4, 'Great quality, would buy again.'
    )
    INSERT INTO order_reviews (order_id, user_id, rating, comment)
    SELECT n.id, n.buyer_id, r.rating, r.comment
    FROM numbered n JOIN reviews r ON n.rn = r.rn;
  ELSE
    -- 无其他用户时用 seller 作为买家创建订单（仅作演示）
    WITH new_orders AS (
      INSERT INTO orders (buyer_id, seller_id, listing_id, amount, status)
      VALUES
        (p_vendor_id, p_vendor_id, v_listing_id, 20.25, 'paid'::order_status),
        (p_vendor_id, p_vendor_id, v_listing_id, 20.25, 'paid'::order_status),
        (p_vendor_id, p_vendor_id, v_listing_id, 20.25, 'paid'::order_status)
      RETURNING id, buyer_id, created_at
    ),
    numbered AS (
      SELECT id, buyer_id, row_number() OVER (ORDER BY created_at) rn FROM new_orders
    ),
    reviews AS (
      SELECT 1 rn, 5 rating, 'Good Product!'::text comment UNION ALL
      SELECT 2, 5, 'Love it! Very natural look.' UNION ALL
      SELECT 3, 4, 'Great quality, would buy again.'
    )
    INSERT INTO order_reviews (order_id, user_id, rating, comment)
    SELECT n.id, n.buyer_id, r.rating, r.comment
    FROM numbered n JOIN reviews r ON n.rn = r.rn;
  END IF;

  -- 插入同 vendor 的其他商品（用于 "More Products From This Vendor"）及图片
  INSERT INTO listings (seller_id, title, description, price, original_price, category_id, location, condition, availability, inventory, color, product_type, rating, votes_count)
  VALUES
    (p_vendor_id, 'Smartphone Pro 15', 'Latest smartphone with great camera.', 899.00, 999.00, 'event-props', '68, Rupsha Road, Khulna', 'new', true, 20, 'Black', 'Electronics', 4.5, 12),
    (p_vendor_id, 'Smartwatch Sport', 'Fitness tracking smartwatch.', 199.00, 249.00, 'event-props', '68, Rupsha Road, Khulna', 'new', true, 35, 'Silver', 'Electronics', 4.7, 8),
    (p_vendor_id, 'Cozy Winter Sweater', 'Warm wool blend sweater.', 45.00, 60.00, 'event-props', '68, Rupsha Road, Khulna', 'new', true, 15, 'Grey', 'Clothing', 4.3, 5),
    (p_vendor_id, 'Classic Striped Sweater', 'Timeless striped design.', 42.00, 55.00, 'event-props', '68, Rupsha Road, Khulna', 'new', true, 22, 'Navy', 'Clothing', 4.6, 11);

  FOR i IN 1..4 LOOP
    INSERT INTO listing_photos (listing_id, url, sort_order)
    SELECT id, (ARRAY[
      'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=600&h=600&fit=crop',
      'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=600&h=600&fit=crop',
      'https://images.unsplash.com/photo-1576566588028-4147f3842f27?w=600&h=600&fit=crop',
      'https://images.unsplash.com/photo-1434389677669-e08b4cac3105?w=600&h=600&fit=crop'
    ])[i], 0
    FROM (SELECT id FROM listings WHERE seller_id = p_vendor_id AND id != v_listing_id ORDER BY created_at DESC OFFSET i-1 LIMIT 1) t;
  END LOOP;

  RETURN v_listing_id;
END;
$$;

-- 执行示例：
-- SELECT seed_product_detail_data('YOUR_VENDOR_USER_ID'::uuid);
-- 或使用第一个 vendor：SELECT seed_product_detail_data((SELECT id FROM profiles WHERE role = 'vendor' LIMIT 1));
