-- Replace product images with party-themed real images based on category
-- Maps each listing's category to an appropriate Unsplash party/decor image

UPDATE listing_photos lp
SET url = CASE l.category_id
  WHEN 'balloon' THEN 'https://images.unsplash.com/photo-1587654780291-39c9404d746b?w=600&h=450&fit=crop'
  WHEN 'wedding' THEN 'https://images.unsplash.com/photo-1519741497674-611481863552?w=600&h=450&fit=crop'
  WHEN 'birthday' THEN 'https://images.unsplash.com/photo-1558636508-e0db3814bd1d?w=600&h=450&fit=crop'
  WHEN 'lighting' THEN 'https://images.unsplash.com/photo-1492684223066-81342ee5ff30?w=600&h=450&fit=crop'
  WHEN 'photo-booth' THEN 'https://images.unsplash.com/photo-1464366400600-7168b8af9bc3?w=600&h=450&fit=crop'
  WHEN 'tables-chairs' THEN 'https://images.unsplash.com/photo-1478146896981-b80fe4633303?w=600&h=450&fit=crop'
  WHEN 'event-props' THEN 'https://images.unsplash.com/photo-1533174072545-7a4b6ad7a6c3?w=600&h=450&fit=crop'
  ELSE 'https://images.unsplash.com/photo-1530103862676-de8c9debad1d?w=600&h=450&fit=crop'
END
FROM listings l
WHERE lp.listing_id = l.id;

-- Insert photos for listings that have none (e.g. from seed_categories_listings)
INSERT INTO listing_photos (listing_id, url, sort_order)
SELECT l.id,
  CASE l.category_id
    WHEN 'balloon' THEN 'https://images.unsplash.com/photo-1587654780291-39c9404d746b?w=600&h=450&fit=crop'
    WHEN 'wedding' THEN 'https://images.unsplash.com/photo-1519741497674-611481863552?w=600&h=450&fit=crop'
    WHEN 'birthday' THEN 'https://images.unsplash.com/photo-1558636508-e0db3814bd1d?w=600&h=450&fit=crop'
    WHEN 'lighting' THEN 'https://images.unsplash.com/photo-1492684223066-81342ee5ff30?w=600&h=450&fit=crop'
    WHEN 'photo-booth' THEN 'https://images.unsplash.com/photo-1464366400600-7168b8af9bc3?w=600&h=450&fit=crop'
    WHEN 'tables-chairs' THEN 'https://images.unsplash.com/photo-1478146896981-b80fe4633303?w=600&h=450&fit=crop'
    WHEN 'event-props' THEN 'https://images.unsplash.com/photo-1533174072545-7a4b6ad7a6c3?w=600&h=450&fit=crop'
    ELSE 'https://images.unsplash.com/photo-1530103862676-de8c9debad1d?w=600&h=450&fit=crop'
  END,
  0
FROM listings l
WHERE NOT EXISTS (SELECT 1 FROM listing_photos WHERE listing_id = l.id);
