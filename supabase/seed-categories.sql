-- PartyHub: Categories 测试数据（参考图片样式）
-- 插入 9 个分类：Men Clothes, Women Clothes, Accessories, Cotton Clothes, Summer Clothes, Wedding Clothes, Spring Collection, Casual Clothes, Hats
-- 依赖：已执行 schema.sql、20250321_categories_image.sql
--
-- 执行方式：在 Supabase SQL Editor 中运行本文件

-- 插入新分类（若已存在则更新 image_url）
insert into categories (id, name, slug, icon, image_url) values
  ('men-clothes', 'Men Clothes', 'men-clothes', '👔', 'https://images.unsplash.com/photo-1617137968427-85924c800a22?w=600&h=450&fit=crop'),
  ('women-clothes', 'Women Clothes', 'women-clothes', '👗', 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=600&h=450&fit=crop'),
  ('accessories', 'Accessories', 'accessories', '🕶️', 'https://images.unsplash.com/photo-1511499767150-a48a237f0083?w=600&h=450&fit=crop'),
  ('cotton-clothes', 'Cotton Clothes', 'cotton-clothes', '👕', 'https://images.unsplash.com/photo-1583743814966-8936f5b7be1a?w=600&h=450&fit=crop'),
  ('summer-clothes', 'Summer Clothes', 'summer-clothes', '☀️', 'https://images.unsplash.com/photo-1503341504253-dff4815485f1?w=600&h=450&fit=crop'),
  ('wedding-clothes', 'Wedding Clothes', 'wedding-clothes', '🤵', 'https://images.unsplash.com/photo-1594938298603-c8148c4dae35?w=600&h=450&fit=crop'),
  ('spring-collection', 'Spring Collection', 'spring-collection', '🌸', 'https://images.unsplash.com/photo-1496747611176-843222e1e57c?w=600&h=450&fit=crop'),
  ('casual-clothes', 'Casual Clothes', 'casual-clothes', '🧥', 'https://images.unsplash.com/photo-1596755094514-f87e34085b2c?w=600&h=450&fit=crop'),
  ('hats', 'Hats', 'hats', '🎩', 'https://images.unsplash.com/photo-1556304653-cba65c59b3c5?w=600&h=450&fit=crop')
on conflict (id) do update set
  name = excluded.name,
  slug = excluded.slug,
  icon = excluded.icon,
  image_url = excluded.image_url;

-- 步骤 2：为分类创建测试商品（使 item count 显示）
-- 创建函数后，将 YOUR_VENDOR_USER_ID 替换为你的 vendor 用户 UUID 并执行：
-- SELECT seed_categories_listings('YOUR_VENDOR_USER_ID'::uuid);

CREATE OR REPLACE FUNCTION seed_categories_listings(p_vendor_id uuid)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  v_cats text[] := ARRAY['balloon', 'wedding', 'birthday', 'lighting', 'photo-booth', 'tables-chairs', 'event-props', 'balloon', 'wedding'];
  v_names text[] := ARRAY['Balloon Arch Kit', 'Wedding Centerpiece', 'Birthday Party Set', 'LED String Lights', 'Photo Booth Props', 'Party Table Set', 'Festival Garland', 'Balloon Bouquet', 'Wedding Favors'];
  v_counts int[] := ARRAY[8, 6, 10, 12, 8, 6, 15, 8, 6];
  v_photos text[] := ARRAY[
    'https://images.unsplash.com/photo-1587654780291-39c9404d746b?w=600&h=450&fit=crop',
    'https://images.unsplash.com/photo-1519741497674-611481863552?w=600&h=450&fit=crop',
    'https://images.unsplash.com/photo-1558636508-e0db3814bd1d?w=600&h=450&fit=crop',
    'https://images.unsplash.com/photo-1492684223066-81342ee5ff30?w=600&h=450&fit=crop',
    'https://images.unsplash.com/photo-1464366400600-7168b8af9bc3?w=600&h=450&fit=crop',
    'https://images.unsplash.com/photo-1478146896981-b80fe4633303?w=600&h=450&fit=crop',
    'https://images.unsplash.com/photo-1533174072545-7a4b6ad7a6c3?w=600&h=450&fit=crop',
    'https://images.unsplash.com/photo-1587654780291-39c9404d746b?w=600&h=450&fit=crop',
    'https://images.unsplash.com/photo-1519741497674-611481863552?w=600&h=450&fit=crop'
  ];
  i int; j int; v_lid uuid;
BEGIN
  IF NOT EXISTS (SELECT 1 FROM profiles WHERE id = p_vendor_id) THEN
    RAISE EXCEPTION 'Vendor profile not found.';
  END IF;
  FOR i IN 1..9 LOOP
    FOR j IN 1..least(v_counts[i], 20) LOOP
      INSERT INTO listings (seller_id, title, description, price, category_id, location, condition)
      VALUES (p_vendor_id, v_names[i] || ' ' || j, 'Demo product for Categories page.', 29.99 + (random() * 30), v_cats[i], 'New York, NY', 'new'::listing_condition)
      RETURNING id INTO v_lid;
      INSERT INTO listing_photos (listing_id, url, sort_order) VALUES (v_lid, v_photos[i], 0);
    END LOOP;
  END LOOP;
END;
$$;

-- 可选：为 Women Clothes 添加示例商品（与参考图一致）
-- 替换 YOUR_VENDOR_USER_ID 后执行
/*
INSERT INTO listings (seller_id, title, description, price, category_id, location, condition)
SELECT 'YOUR_VENDOR_USER_ID'::uuid, name, 'Demo product.', 34.90, 'women-clothes', 'New York, NY', 'new'::listing_condition
FROM (VALUES
  ('Women Striped T-Shirt'),
  ('Women White T-Shirt'),
  ('Women Black Dress')
) AS t(name);
*/
