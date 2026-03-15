-- 根据 listings.category_id 重新生成 listing_photos，使用符合分类描述的图片
-- 1. 更新已有 listing_photos 的 url
-- 2. 为没有图片的 listing 插入图片

-- 优先使用 categories.image_url，若无则使用下方映射
UPDATE listing_photos lp
SET url = COALESCE(
  (SELECT c.image_url FROM categories c WHERE c.id = l.category_id AND c.image_url IS NOT NULL),
  CASE l.category_id
    WHEN 'wedding' THEN 'https://images.unsplash.com/photo-1519741497674-611481863552?w=600&h=450&fit=crop'
    WHEN 'birthday' THEN 'https://images.unsplash.com/photo-1558636508-e0db3814bd1d?w=600&h=450&fit=crop'
    WHEN 'balloon' THEN 'https://images.unsplash.com/photo-1587654780291-39c9404d746b?w=600&h=450&fit=crop'
    WHEN 'event-props' THEN 'https://images.unsplash.com/photo-1533174072545-7a4b6ad7a6c3?w=600&h=450&fit=crop'
    WHEN 'tables-chairs' THEN 'https://images.unsplash.com/photo-1478146896981-b80fe4633303?w=600&h=450&fit=crop'
    WHEN 'lighting' THEN 'https://images.unsplash.com/photo-1492684223066-81342ee5ff30?w=600&h=450&fit=crop'
    WHEN 'photo-booth' THEN 'https://images.unsplash.com/photo-1464366400600-7168b8af9bc3?w=600&h=450&fit=crop'
    WHEN 'beauty' THEN 'https://images.unsplash.com/photo-1596462502278-27bfdc403348?w=600&h=450&fit=crop'
    WHEN 'men-clothes' THEN 'https://images.unsplash.com/photo-1617137968427-85924c800a22?w=600&h=450&fit=crop'
    WHEN 'women-clothes' THEN 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=600&h=450&fit=crop'
    WHEN 'accessories' THEN 'https://images.unsplash.com/photo-1511499767150-a48a237f0083?w=600&h=450&fit=crop'
    WHEN 'cotton-clothes' THEN 'https://images.unsplash.com/photo-1583743814966-8936f5b7be1a?w=600&h=450&fit=crop'
    WHEN 'summer-clothes' THEN 'https://images.unsplash.com/photo-1503341504253-dff4815485f1?w=600&h=450&fit=crop'
    WHEN 'wedding-clothes' THEN 'https://images.unsplash.com/photo-1594938298603-c8148c4dae35?w=600&h=450&fit=crop'
    WHEN 'spring-collection' THEN 'https://images.unsplash.com/photo-1496747611176-843222e1e57c?w=600&h=450&fit=crop'
    WHEN 'casual-clothes' THEN 'https://images.unsplash.com/photo-1596755094514-f87e34085b2c?w=600&h=450&fit=crop'
    WHEN 'hats' THEN 'https://images.unsplash.com/photo-1556304653-cba65c59b3c5?w=600&h=450&fit=crop'
    ELSE 'https://images.unsplash.com/photo-1530103862676-de8c9debad1d?w=600&h=450&fit=crop'
  END
)
FROM listings l
WHERE lp.listing_id = l.id;

-- 为没有图片的 listing 插入首图
INSERT INTO listing_photos (listing_id, url, sort_order)
SELECT l.id,
  COALESCE(
    (SELECT c.image_url FROM categories c WHERE c.id = l.category_id AND c.image_url IS NOT NULL),
    CASE l.category_id
      WHEN 'wedding' THEN 'https://images.unsplash.com/photo-1519741497674-611481863552?w=600&h=450&fit=crop'
      WHEN 'birthday' THEN 'https://images.unsplash.com/photo-1558636508-e0db3814bd1d?w=600&h=450&fit=crop'
      WHEN 'balloon' THEN 'https://images.unsplash.com/photo-1587654780291-39c9404d746b?w=600&h=450&fit=crop'
      WHEN 'event-props' THEN 'https://images.unsplash.com/photo-1533174072545-7a4b6ad7a6c3?w=600&h=450&fit=crop'
      WHEN 'tables-chairs' THEN 'https://images.unsplash.com/photo-1478146896981-b80fe4633303?w=600&h=450&fit=crop'
      WHEN 'lighting' THEN 'https://images.unsplash.com/photo-1492684223066-81342ee5ff30?w=600&h=450&fit=crop'
      WHEN 'photo-booth' THEN 'https://images.unsplash.com/photo-1464366400600-7168b8af9bc3?w=600&h=450&fit=crop'
      WHEN 'beauty' THEN 'https://images.unsplash.com/photo-1596462502278-27bfdc403348?w=600&h=450&fit=crop'
      WHEN 'men-clothes' THEN 'https://images.unsplash.com/photo-1617137968427-85924c800a22?w=600&h=450&fit=crop'
      WHEN 'women-clothes' THEN 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=600&h=450&fit=crop'
      WHEN 'accessories' THEN 'https://images.unsplash.com/photo-1511499767150-a48a237f0083?w=600&h=450&fit=crop'
      WHEN 'cotton-clothes' THEN 'https://images.unsplash.com/photo-1583743814966-8936f5b7be1a?w=600&h=450&fit=crop'
      WHEN 'summer-clothes' THEN 'https://images.unsplash.com/photo-1503341504253-dff4815485f1?w=600&h=450&fit=crop'
      WHEN 'wedding-clothes' THEN 'https://images.unsplash.com/photo-1594938298603-c8148c4dae35?w=600&h=450&fit=crop'
      WHEN 'spring-collection' THEN 'https://images.unsplash.com/photo-1496747611176-843222e1e57c?w=600&h=450&fit=crop'
      WHEN 'casual-clothes' THEN 'https://images.unsplash.com/photo-1596755094514-f87e34085b2c?w=600&h=450&fit=crop'
      WHEN 'hats' THEN 'https://images.unsplash.com/photo-1556304653-cba65c59b3c5?w=600&h=450&fit=crop'
      ELSE 'https://images.unsplash.com/photo-1530103862676-de8c9debad1d?w=600&h=450&fit=crop'
    END
  ),
  0
FROM listings l
WHERE NOT EXISTS (SELECT 1 FROM listing_photos WHERE listing_id = l.id);
