-- ============================================================
-- PartyHub: Vendor Share 测试数据（一键导入）
-- ============================================================
-- 在 Supabase SQL Editor 中运行本文件，将自动：
--   1. 确保表结构存在（categories, profiles, listings, listing_photos）
--   2. 若无用户则创建测试 vendor 用户
--   3. 创建商品并设为 vendor
-- ============================================================

-- 1. 扩展与类型
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

DO $$ BEGIN
  CREATE TYPE user_role AS ENUM ('user', 'vendor', 'admin');
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

DO $$ BEGIN
  CREATE TYPE listing_condition AS ENUM ('new', 'used');
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

DO $$ BEGIN
  CREATE TYPE listing_status AS ENUM ('active', 'sold', 'removed');
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

-- 2. Categories 表
CREATE TABLE IF NOT EXISTS categories (
  id text PRIMARY KEY,
  name text NOT NULL,
  slug text NOT NULL UNIQUE,
  icon text,
  image_url text,
  visible boolean DEFAULT true
);

INSERT INTO categories (id, name, slug, icon) VALUES
  ('wedding', 'Wedding decorations', 'wedding-decorations', '💒'),
  ('birthday', 'Birthday party supplies', 'birthday-party-supplies', '🎂'),
  ('balloon', 'Balloon decorations', 'balloon-decorations', '🎈'),
  ('event-props', 'Event props', 'event-props', '🎪'),
  ('tables-chairs', 'Party tables & chairs', 'party-tables-chairs', '🪑'),
  ('lighting', 'Lighting equipment', 'lighting-equipment', '💡'),
  ('photo-booth', 'Photo booth props', 'photo-booth-props', '📸')
ON CONFLICT (id) DO NOTHING;

-- 3. Profiles 表（若 auth.users 已存在）
CREATE TABLE IF NOT EXISTS profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name text,
  avatar_url text,
  location text,
  email text,
  phone text,
  address text,
  role user_role DEFAULT 'user',
  is_banned boolean DEFAULT false,
  seller_rating numeric(3,2) DEFAULT null,
  total_reviews int DEFAULT 0,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- 4. Listings 表
CREATE TABLE IF NOT EXISTS listings (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  seller_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  title text NOT NULL,
  description text,
  price numeric(12,2) NOT NULL CHECK (price >= 0),
  category_id text NOT NULL REFERENCES categories(id),
  location text NOT NULL,
  condition listing_condition NOT NULL DEFAULT 'used',
  availability boolean DEFAULT true,
  status listing_status DEFAULT 'active',
  is_featured boolean DEFAULT false,
  inventory int DEFAULT 0,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_listings_seller ON listings(seller_id);
CREATE INDEX IF NOT EXISTS idx_listings_status ON listings(status);

-- 5. Listing_photos 表
CREATE TABLE IF NOT EXISTS listing_photos (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  listing_id uuid NOT NULL REFERENCES listings(id) ON DELETE CASCADE,
  url text NOT NULL,
  sort_order int DEFAULT 0,
  created_at timestamptz DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_listing_photos_listing ON listing_photos(listing_id);

-- 6. 创建 profile 的 trigger（若不存在）
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger AS $$
DECLARE
  r text := coalesce(NEW.raw_user_meta_data->>'role', 'user');
BEGIN
  IF r NOT IN ('user', 'vendor', 'admin') THEN r := 'user'; END IF;
  INSERT INTO public.profiles (id, full_name, avatar_url, role)
  VALUES (NEW.id, NEW.raw_user_meta_data->>'full_name', NEW.raw_user_meta_data->>'avatar_url', r::user_role);
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE PROCEDURE public.handle_new_user();

-- 7. 创建测试用户（若无用户）并插入 Vendor Share 数据
CREATE OR REPLACE FUNCTION seed_vendor_share_data()
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  v_vendor_id uuid;
  v_lid uuid;
  v_listing_ids uuid[] := '{}';
  v_instance_id uuid;
  i int;
  v_titles text[] := ARRAY[
    'Birthday Balloon Arch Kit',
    'Wedding Table Centerpieces',
    'LED String Lights 50ft',
    'Photo Booth Props Set',
    'Folding Party Tables'
  ];
  v_cats text[] := ARRAY['balloon', 'wedding', 'lighting', 'photo-booth', 'tables-chairs'];
  v_prices numeric[] := ARRAY[35, 89, 28, 45, 120];
  v_photos text[] := ARRAY[
    'https://images.unsplash.com/photo-1530103862676-de8c9debad1d?w=600&h=450&fit=crop',
    'https://images.unsplash.com/photo-1519741497674-611481863552?w=600&h=450&fit=crop',
    'https://images.unsplash.com/photo-1513542789411-b6a5d4f31684?w=600&h=450&fit=crop',
    'https://images.unsplash.com/photo-1464366400600-7168b8af9bc3?w=600&h=450&fit=crop',
    'https://images.unsplash.com/photo-1478146896981-b80fe4633303?w=600&h=450&fit=crop'
  ];
BEGIN
  -- 若无用户，创建测试 vendor 用户
  IF NOT EXISTS (SELECT 1 FROM auth.users LIMIT 1) THEN
    SELECT id INTO v_instance_id FROM auth.instances LIMIT 1;
    IF v_instance_id IS NULL THEN
      v_instance_id := '00000000-0000-0000-0000-000000000000'::uuid;
    END IF;

    INSERT INTO auth.users (
      id, instance_id, aud, role, email, encrypted_password,
      email_confirmed_at, created_at, updated_at,
      raw_app_meta_data, raw_user_meta_data
    )
    VALUES (
      gen_random_uuid(),
      v_instance_id,
      'authenticated',
      'authenticated',
      'vendor-seed@partyhub.test',
      crypt('TestPassword123!', gen_salt('bf')),
      now(), now(), now(),
      '{"provider":"email","providers":["email"]}'::jsonb,
      '{"full_name":"Party Store","role":"vendor"}'::jsonb
    );
  END IF;

  -- 1. 将已有 listings 的卖家设为 vendor
  UPDATE profiles p
  SET
    role = 'vendor'::user_role,
    location = COALESCE(p.location, 'Barcelona, Spain'),
    address = COALESCE(p.address, '123 Party Street, Barcelona, Spain'),
    phone = COALESCE(p.phone, '+34931234567'),
    seller_rating = COALESCE(p.seller_rating, 4.5)
  WHERE EXISTS (SELECT 1 FROM listings WHERE seller_id = p.id AND status = 'active');

  -- 2. 若无 active listings，为第一个 profile 创建数据
  IF NOT EXISTS (SELECT 1 FROM listings WHERE status = 'active') THEN
    SELECT id INTO v_vendor_id FROM profiles ORDER BY created_at LIMIT 1;
    IF v_vendor_id IS NULL THEN
      RAISE EXCEPTION 'No profiles found. Create a user first: sign up at /signup or run this seed again.';
    END IF;

    UPDATE profiles
    SET
      role = 'vendor'::user_role,
      full_name = COALESCE(full_name, 'Party Store'),
      location = COALESCE(location, 'Barcelona, Spain'),
      address = COALESCE(address, 'Cr de Camp, 122, Barcelona, Spain'),
      phone = COALESCE(phone, '+34931234567'),
      seller_rating = COALESCE(seller_rating, 4.5)
    WHERE id = v_vendor_id;

    FOR i IN 1..5 LOOP
      INSERT INTO listings (seller_id, title, description, price, category_id, location, condition, is_featured)
      VALUES (
        v_vendor_id,
        v_titles[i],
        'Test product for Vendor Share demo.',
        v_prices[i],
        v_cats[i],
        'Barcelona, Spain',
        'new'::listing_condition,
        i <= 2
      )
      RETURNING id INTO v_lid;
      v_listing_ids := array_append(v_listing_ids, v_lid);
    END LOOP;

    FOR i IN 1..5 LOOP
      INSERT INTO listing_photos (listing_id, url, sort_order)
      VALUES (v_listing_ids[i], v_photos[i], 0);
    END LOOP;
  END IF;

  RETURN;
END;
$$;

SELECT seed_vendor_share_data();
