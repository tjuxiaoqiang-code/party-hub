-- 按商品 category 更新 listing_photos，使用符合分类的 Unsplash 图片
-- 更新所有 listings（含 vendor tjuxiaoqiang 的测试数据）

UPDATE listing_photos lp
SET url = CASE l.category_id
  WHEN 'balloon' THEN 'https://images.unsplash.com/photo-1530103862676-de8c9debad1d?w=600&h=450&fit=crop'
  WHEN 'wedding' THEN 'https://images.unsplash.com/photo-1519741497674-611481863552?w=600&h=450&fit=crop'
  WHEN 'birthday' THEN 'https://images.unsplash.com/photo-1527529482837-4698179dc6ce?w=600&h=450&fit=crop'
  WHEN 'lighting' THEN 'https://images.unsplash.com/photo-1513542789411-b6a5d4f31684?w=600&h=450&fit=crop'
  WHEN 'photo-booth' THEN 'https://images.unsplash.com/photo-1464366400600-7168b8af9bc3?w=600&h=450&fit=crop'
  WHEN 'tables-chairs' THEN 'https://images.unsplash.com/photo-1478146896981-b80fe4633303?w=600&h=450&fit=crop'
  WHEN 'event-props' THEN 'https://images.unsplash.com/photo-1533174072545-7a4b6ad7a6c3?w=600&h=450&fit=crop'
  WHEN 'beauty' THEN 'https://images.unsplash.com/photo-1596462502278-27bfdc403348?w=600&h=450&fit=crop'
  ELSE 'https://images.unsplash.com/photo-1587654780291-39c9404d746b?w=600&h=450&fit=crop'
END
FROM listings l
WHERE lp.listing_id = l.id;
