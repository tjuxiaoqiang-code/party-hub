-- ============================================================
-- PartyHub: Vendor Share 20 个测试商家数据（一键导入）
-- ============================================================
-- 在 Supabase SQL Editor 中运行本文件，将生成 20 个商家及关联数据。
-- 包含：auth.users, profiles, listings, listing_photos
-- ============================================================

CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

DO $$ BEGIN CREATE TYPE user_role AS ENUM ('user', 'vendor', 'admin'); EXCEPTION WHEN duplicate_object THEN NULL; END $$;
DO $$ BEGIN CREATE TYPE listing_condition AS ENUM ('new', 'used'); EXCEPTION WHEN duplicate_object THEN NULL; END $$;
DO $$ BEGIN CREATE TYPE listing_status AS ENUM ('active', 'sold', 'removed'); EXCEPTION WHEN duplicate_object THEN NULL; END $$;

CREATE TABLE IF NOT EXISTS categories (id text PRIMARY KEY, name text NOT NULL, slug text NOT NULL UNIQUE, icon text, image_url text, visible boolean DEFAULT true);
INSERT INTO categories (id, name, slug, icon) VALUES ('wedding', 'Wedding decorations', 'wedding-decorations', '💒'), ('birthday', 'Birthday party supplies', 'birthday-party-supplies', '🎂'), ('balloon', 'Balloon decorations', 'balloon-decorations', '🎈'), ('event-props', 'Event props', 'event-props', '🎪'), ('tables-chairs', 'Party tables & chairs', 'party-tables-chairs', '🪑'), ('lighting', 'Lighting equipment', 'lighting-equipment', '💡'), ('photo-booth', 'Photo booth props', 'photo-booth-props', '📸') ON CONFLICT (id) DO NOTHING;

CREATE TABLE IF NOT EXISTS profiles (id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE, full_name text, avatar_url text, location text, email text, phone text, address text, role user_role DEFAULT 'user', is_banned boolean DEFAULT false, seller_rating numeric(3,2), total_reviews int DEFAULT 0, created_at timestamptz DEFAULT now(), updated_at timestamptz DEFAULT now());

CREATE TABLE IF NOT EXISTS listings (id uuid PRIMARY KEY DEFAULT uuid_generate_v4(), seller_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE, title text NOT NULL, description text, price numeric(12,2) NOT NULL CHECK (price >= 0), category_id text NOT NULL REFERENCES categories(id), location text NOT NULL, condition listing_condition NOT NULL DEFAULT 'used', availability boolean DEFAULT true, status listing_status DEFAULT 'active', is_featured boolean DEFAULT false, inventory int DEFAULT 0, created_at timestamptz DEFAULT now(), updated_at timestamptz DEFAULT now());
CREATE INDEX IF NOT EXISTS idx_listings_seller ON listings(seller_id);
CREATE INDEX IF NOT EXISTS idx_listings_status ON listings(status);

CREATE TABLE IF NOT EXISTS listing_photos (id uuid PRIMARY KEY DEFAULT uuid_generate_v4(), listing_id uuid NOT NULL REFERENCES listings(id) ON DELETE CASCADE, url text NOT NULL, sort_order int DEFAULT 0, created_at timestamptz DEFAULT now());
CREATE INDEX IF NOT EXISTS idx_listing_photos_listing ON listing_photos(listing_id);

CREATE OR REPLACE FUNCTION public.handle_new_user() RETURNS trigger AS $$
DECLARE r text := coalesce(NEW.raw_user_meta_data->>'role', 'user');
BEGIN
  IF r NOT IN ('user', 'vendor', 'admin') THEN r := 'user'; END IF;
  INSERT INTO public.profiles (id, full_name, avatar_url, role) VALUES (NEW.id, NEW.raw_user_meta_data->>'full_name', NEW.raw_user_meta_data->>'avatar_url', r::user_role);
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created AFTER INSERT ON auth.users FOR EACH ROW EXECUTE PROCEDURE public.handle_new_user();

-- 20 个商家的完整数据（参考 vendor-share-vendors.ts）
CREATE OR REPLACE FUNCTION seed_vendor_share_20()
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  v_vendor_ids uuid[] := '{}';
  v_instance_id uuid;
  v_uid uuid;
  v_lid uuid;
  i int;
  v_addresses text[] := ARRAY[
    'Cr de Camp, 122, 4-1 Barcelona, Spain',
    'Av. Diagonal, 456, Barcelona, Spain',
    'Carrer de Valencia, 89, Barcelona, Spain',
    'Passeig de Gràcia, 78, Barcelona, Spain',
    'Rambla de Catalunya, 12, Barcelona, Spain',
    'Carrer de Balmes, 234, Barcelona, Spain',
    'Gran Via de les Corts, 567, Barcelona, Spain',
    'Carrer d''Aragó, 189, Barcelona, Spain',
    'Carrer de Provença, 256, Barcelona, Spain',
    'Plaça de Catalunya, 1, Barcelona, Spain',
    'Carrer de Muntaner, 45, Barcelona, Spain',
    'Carrer de Casanova, 78, Barcelona, Spain',
    'Carrer de Pau Claris, 90, Barcelona, Spain',
    'Carrer de Valencia, 200, Barcelona, Spain',
    'Carrer de Mallorca, 291, Barcelona, Spain',
    'Carrer de Roger de Llúria, 50, Barcelona, Spain',
    'Carrer de Pelai, 1, Barcelona, Spain',
    'Carrer de Portaferrissa, 8, Barcelona, Spain',
    'Carrer de Ferran, 28, Barcelona, Spain',
    'La Rambla, 99, Barcelona, Spain'
  ];
  v_phones text[] := ARRAY[
    '+34931234567', '+34932345678', '+34933456789', '+34934567890', '+34935678901',
    '+34936789012', '+34937890123', '+34938901234', '+34939012345', '+34930123456',
    '+34931234568', '+34932345679', '+34933456780', '+34934567891', '+34935678902',
    '+34936789013', '+34937890124', '+34938901235', '+34939012346', '+34930123457'
  ];
  v_avatars text[] := ARRAY[
    'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=100&h=100&fit=crop&crop=face',
    'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&h=100&fit=crop&crop=face',
    'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=100&h=100&fit=crop&crop=face',
    'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=100&h=100&fit=crop&crop=face',
    'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100&h=100&fit=crop&crop=face',
    'https://images.unsplash.com/photo-1519345182560-3f2917c472ef?w=100&h=100&fit=crop&crop=face',
    'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=100&h=100&fit=crop&crop=face',
    'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=100&h=100&fit=crop&crop=face',
    'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&h=100&fit=crop&crop=face',
    'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=100&h=100&fit=crop&crop=face',
    'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&h=100&fit=crop&crop=face',
    'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=100&h=100&fit=crop&crop=face',
    'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=100&h=100&fit=crop&crop=face',
    'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100&h=100&fit=crop&crop=face',
    'https://images.unsplash.com/photo-1519345182560-3f2917c472ef?w=100&h=100&fit=crop&crop=face',
    'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=100&h=100&fit=crop&crop=face',
    'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=100&h=100&fit=crop&crop=face',
    'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&h=100&fit=crop&crop=face',
    'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=100&h=100&fit=crop&crop=face',
    'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&h=100&fit=crop&crop=face'
  ];
  v_store_images text[] := ARRAY[
    'https://images.unsplash.com/photo-1470229722913-7c0e2dbbafd3?w=600&h=400&fit=crop',
    'https://images.unsplash.com/photo-1492684223066-81342ee5ff30?w=600&h=400&fit=crop',
    'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?w=600&h=400&fit=crop',
    'https://images.unsplash.com/photo-1501281668745-f7f57925c3b4?w=600&h=400&fit=crop',
    'https://images.unsplash.com/photo-1533174072545-7a4b6ad7a6c3?w=600&h=400&fit=crop',
    'https://images.unsplash.com/photo-1511795409834-ef04bbd61622?w=600&h=400&fit=crop',
    'https://images.unsplash.com/photo-1464366400600-7168b8af9bc3?w=600&h=400&fit=crop',
    'https://images.unsplash.com/photo-1530103862676-de8c9debad1d?w=600&h=400&fit=crop',
    'https://images.unsplash.com/photo-1527529482837-4698179dc6ce?w=600&h=400&fit=crop',
    'https://images.unsplash.com/photo-1492684223066-81342ee5ff30?w=600&h=400&fit=crop',
    'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?w=600&h=400&fit=crop',
    'https://images.unsplash.com/photo-1501281668745-f7f57925c3b4?w=600&h=400&fit=crop',
    'https://images.unsplash.com/photo-1470229722913-7c0e2dbbafd3?w=600&h=400&fit=crop',
    'https://images.unsplash.com/photo-1492684223066-81342ee5ff30?w=600&h=400&fit=crop',
    'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?w=600&h=400&fit=crop',
    'https://images.unsplash.com/photo-1501281668745-f7f57925c3b4?w=600&h=400&fit=crop',
    'https://images.unsplash.com/photo-1533174072545-7a4b6ad7a6c3?w=600&h=400&fit=crop',
    'https://images.unsplash.com/photo-1511795409834-ef04bbd61622?w=600&h=400&fit=crop',
    'https://images.unsplash.com/photo-1464366400600-7168b8af9bc3?w=600&h=400&fit=crop',
    'https://images.unsplash.com/photo-1530103862676-de8c9debad1d?w=600&h=400&fit=crop'
  ];
  v_titles text[] := ARRAY['Birthday Balloon Arch', 'Wedding Centerpieces', 'LED String Lights', 'Photo Booth Props', 'Party Tables'];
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
  SELECT COALESCE((SELECT id FROM auth.instances LIMIT 1), '00000000-0000-0000-0000-000000000000'::uuid) INTO v_instance_id;

  -- 创建 20 个 auth 用户
  FOR i IN 1..20 LOOP
    v_uid := gen_random_uuid();
    INSERT INTO auth.users (id, instance_id, aud, role, email, encrypted_password, email_confirmed_at, created_at, updated_at, raw_app_meta_data, raw_user_meta_data)
    VALUES (
      v_uid,
      v_instance_id,
      'authenticated',
      'authenticated',
      'vendor' || i || '@partyhub.test',
      crypt('TestPassword123!', gen_salt('bf')),
      now(), now(), now(),
      '{"provider":"email","providers":["email"]}'::jsonb,
      '{"full_name":"Party Store","role":"vendor"}'::jsonb
    );
    v_vendor_ids := array_append(v_vendor_ids, v_uid);
  END LOOP;

  -- 更新 20 个 profile（trigger 已创建）
  FOR i IN 1..20 LOOP
    UPDATE profiles
    SET
      role = 'vendor'::user_role,
      full_name = 'Party Store',
      location = v_addresses[i],
      address = v_addresses[i],
      phone = v_phones[i],
      avatar_url = v_avatars[i],
      seller_rating = 4.0 + (i % 5) * 0.2
    WHERE id = v_vendor_ids[i];
  END LOOP;

  -- 为每个 vendor 创建 3 个商品（第一个用 store 图作为卡片图）
  FOR i IN 1..20 LOOP
    FOR j IN 1..3 LOOP
      INSERT INTO listings (seller_id, title, description, price, category_id, location, condition, is_featured)
      VALUES (
        v_vendor_ids[i],
        v_titles[j] || ' - Store ' || i,
        'Party supply for demo. Great condition.',
        v_prices[j] + (i * 2),
        v_cats[j],
        v_addresses[i],
        CASE WHEN j = 1 THEN 'new'::listing_condition ELSE 'used'::listing_condition END,
        j = 1 AND (i % 3 = 0)
      )
      RETURNING id INTO v_lid;
      INSERT INTO listing_photos (listing_id, url, sort_order)
      VALUES (v_lid, CASE WHEN j = 3 THEN v_store_images[i] ELSE v_photos[j] END, 0);
    END LOOP;
  END LOOP;

  RETURN;
END;
$$;

-- 执行
SELECT seed_vendor_share_20();
