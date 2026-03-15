-- Add 'vendor' to user_role enum for separate vendor/user entry points
ALTER TYPE user_role ADD VALUE IF NOT EXISTS 'vendor';

-- Update trigger: set profile role from signup metadata (user_metadata.role)
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger AS $$
DECLARE
  r text := coalesce(new.raw_user_meta_data->>'role', 'user');
BEGIN
  IF r NOT IN ('user', 'vendor', 'admin') THEN
    r := 'user';
  END IF;
  INSERT INTO public.profiles (id, full_name, avatar_url, role)
  VALUES (new.id, new.raw_user_meta_data->>'full_name', new.raw_user_meta_data->>'avatar_url', r::user_role);
  RETURN new;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
