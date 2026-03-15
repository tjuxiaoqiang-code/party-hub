-- ============================================================
-- PartyHub: Orders 测试数据 - 一键导入
-- ============================================================
-- 使用前：将下方 YOUR_VENDOR_UUID 替换为你的 vendor 用户 UUID
-- 获取方式：Supabase Dashboard → Authentication → Users → 复制 User UID
-- ============================================================

-- 1. 确保 orders 表有扩展列（若已执行过 20250315 迁移可跳过）
ALTER TABLE orders ADD COLUMN IF NOT EXISTS order_number text;
ALTER TABLE orders ADD COLUMN IF NOT EXISTS fulfillment_status text;

-- 2. 创建 seed_dashboard_data 函数（先创建 listings）
CREATE OR REPLACE FUNCTION seed_dashboard_data(p_vendor_id uuid, p_buyer_id uuid DEFAULT NULL)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER AS $$
DECLARE
  v_lid uuid;
  v_listing_ids uuid[] := '{}';
  i int;
BEGIN
  IF NOT EXISTS (SELECT 1 FROM profiles WHERE id = p_vendor_id) THEN
    RAISE EXCEPTION 'Vendor profile not found.';
  END IF;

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
      'Test description for demo.',
      (ARRAY[35, 89, 28, 25, 45, 120, 18, 32])[i],
      (ARRAY['balloon', 'wedding', 'lighting', 'birthday', 'photo-booth', 'tables-chairs', 'event-props', 'lighting'])[i],
      (ARRAY['New York, NY', 'Los Angeles, CA', 'Chicago, IL', 'Houston, TX', 'Seattle, WA', 'Miami, FL', 'Boston, MA', 'Denver, CO'])[i],
      CASE WHEN i IN (2, 5) THEN 'new'::listing_condition ELSE 'used'::listing_condition END,
      i IN (1, 2, 5, 8)
    )
    RETURNING id INTO v_lid;
    v_listing_ids := array_append(v_listing_ids, v_lid);
  END LOOP;

  FOR i IN 1..8 LOOP
    INSERT INTO listing_photos (listing_id, url, sort_order)
    VALUES (
      v_listing_ids[i],
      (ARRAY[
        'https://images.unsplash.com/photo-1587654780291-39c9404d746b?w=600&h=450&fit=crop',
        'https://images.unsplash.com/photo-1519741497674-611481863552?w=600&h=450&fit=crop',
        'https://images.unsplash.com/photo-1492684223066-81342ee5ff30?w=600&h=450&fit=crop',
        'https://images.unsplash.com/photo-1558636508-e0db3814bd1d?w=600&h=450&fit=crop',
        'https://images.unsplash.com/photo-1464366400600-7168b8af9bc3?w=600&h=450&fit=crop',
        'https://images.unsplash.com/photo-1478146896981-b80fe4633303?w=600&h=450&fit=crop',
        'https://images.unsplash.com/photo-1533174072545-7a4b6ad7a6c3?w=600&h=450&fit=crop',
        'https://images.unsplash.com/photo-1595526114035-0d4ed736b211?w=600&h=450&fit=crop'
      ])[i],
      0
    );
  END LOOP;

  IF p_buyer_id IS NOT NULL AND EXISTS (SELECT 1 FROM profiles WHERE id = p_buyer_id) THEN
    INSERT INTO orders (buyer_id, seller_id, listing_id, amount, status)
    VALUES
      (p_buyer_id, p_vendor_id, v_listing_ids[1], 35, 'paid'::order_status),
      (p_buyer_id, p_vendor_id, v_listing_ids[2], 89, 'paid'::order_status),
      (p_buyer_id, p_vendor_id, v_listing_ids[3], 28, 'pending'::order_status),
      (p_buyer_id, p_vendor_id, v_listing_ids[4], 25, 'paid'::order_status),
      (p_buyer_id, p_vendor_id, v_listing_ids[5], 45, 'completed'::order_status);
  END IF;
END;
$$;

-- 3. 创建 seed_orders_data 函数
CREATE OR REPLACE FUNCTION seed_orders_data(p_vendor_id uuid)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER AS $$
DECLARE
  v_buyer_ids uuid[];
  v_listing_ids uuid[];
  v_buyer_id uuid;
  i int;
  order_suffixes text[] := ARRAY[
    '12512B', '12523C', '51232A', '23534D', '51323C', '35622A', '34232D', '56212D', '76543E',
    '12512F', '12523D', '23534E', '12523E', '51232B', '12512G', '12523F', '51232C', '23534F'
  ];
  customers text[] := ARRAY[
    'Tom Anderson', 'Jayden Walker', 'Inez Kim', 'Francisco Henry', 'Violet Phillips',
    'Rosetta Becker', 'Dean Love', 'Nettie Tyler', 'Lora Weaver', 'Vincent Cannon',
    'Nettie Palmer', 'Miguel Harris', 'Angel Conner', 'Rosalie Singleton', 'Tom Anderson',
    'Jayden Walker', 'Inez Kim', 'Francisco Henry'
  ];
  amounts numeric[] := ARRAY[
    49.90, 34.36, 5.51, 29.74, 23.06, 87.44, 44.55, 36.79, 28.78, 96.46,
    25.53, 50.54, 63.47, 91.63, 49.90, 34.36, 5.51, 29.74
  ];
  pay_status text[] := ARRAY[
    'paid', 'paid', 'paid', 'paid', 'paid', 'paid', 'paid', 'paid', 'paid', 'paid',
    'paid', 'pending', 'pending', 'pending', 'paid', 'paid', 'paid', 'paid'
  ];
  fulfill_status text[] := ARRAY[
    'ready', 'ready', 'ready', 'shipped', 'shipped', 'shipped', 'ready', 'ready', 'shipped', 'shipped',
    'received', 'ready', 'ready', 'received', 'ready', 'received', 'ready', 'shipped'
  ];
BEGIN
  IF NOT EXISTS (SELECT 1 FROM profiles WHERE id = p_vendor_id) THEN
    RAISE EXCEPTION 'Vendor profile not found. Check your UUID.';
  END IF;

  SELECT array_agg(id) INTO v_listing_ids FROM (SELECT id FROM listings WHERE seller_id = p_vendor_id LIMIT 5) t;
  IF v_listing_ids IS NULL OR array_length(v_listing_ids, 1) = 0 THEN
    RAISE EXCEPTION 'No listings found. Run seed_dashboard_data first: SELECT seed_dashboard_data(''YOUR_UUID''::uuid, NULL);';
  END IF;

  SELECT array_agg(id) INTO v_buyer_ids FROM (SELECT id FROM profiles WHERE role = 'user' LIMIT 10) t;
  IF v_buyer_ids IS NULL OR array_length(v_buyer_ids, 1) = 0 THEN
    v_buyer_ids := ARRAY[p_vendor_id];
  END IF;

  FOR i IN 1..array_length(order_suffixes, 1) LOOP
    v_buyer_id := v_buyer_ids[1 + ((i-1) % array_length(v_buyer_ids, 1))];
    UPDATE profiles SET full_name = customers[i] WHERE id = v_buyer_id;

    INSERT INTO orders (buyer_id, seller_id, listing_id, amount, status, order_number, fulfillment_status, created_at, updated_at)
    VALUES (
      v_buyer_id,
      p_vendor_id,
      v_listing_ids[1 + ((i-1) % array_length(v_listing_ids, 1))],
      amounts[i],
      pay_status[i]::order_status,
      '#' || order_suffixes[i],
      fulfill_status[i],
      '2025-05-05 16:20:00'::timestamptz - (i * interval '1 minute'),
      '2025-05-05 16:20:00'::timestamptz - (i * interval '1 minute')
    );
  END LOOP;
END;
$$;

-- 4. 执行：先创建 listings，再插入 orders（替换 YOUR_VENDOR_UUID 为你的实际 UUID）
SELECT seed_dashboard_data('YOUR_VENDOR_UUID'::uuid, NULL);
SELECT seed_orders_data('YOUR_VENDOR_UUID'::uuid);
