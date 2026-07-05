-- ============================================
-- SHRI NANDI COLD PRESS OIL
-- Complete Database Schema for Supabase
-- ============================================

-- Enable required extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- ============================================
-- 1. PROFILES (extends auth.users)
-- ============================================
CREATE TABLE public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name TEXT,
  phone TEXT,
  avatar_url TEXT,
  role TEXT NOT NULL DEFAULT 'customer' CHECK (role IN ('customer', 'admin')),
  referral_code TEXT UNIQUE DEFAULT UPPER(SUBSTR(MD5(RANDOM()::TEXT), 1, 8)),
  referred_by UUID REFERENCES public.profiles(id),
  reward_points INTEGER NOT NULL DEFAULT 0,
  language TEXT NOT NULL DEFAULT 'en' CHECK (language IN ('en', 'kn')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own profile" ON public.profiles
  FOR SELECT USING (auth.uid() = id);

CREATE POLICY "Users can update own profile" ON public.profiles
  FOR UPDATE USING (auth.uid() = id);

CREATE POLICY "Admins can view all profiles" ON public.profiles
  FOR SELECT USING (
    EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin')
  );

CREATE POLICY "Service role full access" ON public.profiles
  FOR ALL USING (auth.role() = 'service_role');

-- Auto-create profile on signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, full_name, avatar_url)
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data->>'full_name', NEW.raw_user_meta_data->>'name', ''),
    COALESCE(NEW.raw_user_meta_data->>'avatar_url', NEW.raw_user_meta_data->>'picture', '')
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- ============================================
-- 2. CATEGORIES
-- ============================================
CREATE TABLE public.categories (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL,
  name_kn TEXT,
  slug TEXT NOT NULL UNIQUE,
  description TEXT,
  image_url TEXT,
  sort_order INTEGER NOT NULL DEFAULT 0,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.categories ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view active categories" ON public.categories
  FOR SELECT USING (is_active = TRUE);

CREATE POLICY "Admins can manage categories" ON public.categories
  FOR ALL USING (
    EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin')
  );

CREATE POLICY "Service role full access categories" ON public.categories
  FOR ALL USING (auth.role() = 'service_role');

-- ============================================
-- 3. PRODUCTS
-- ============================================
CREATE TABLE public.products (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  category_id UUID REFERENCES public.categories(id) ON DELETE SET NULL,
  name TEXT NOT NULL,
  name_kn TEXT,
  slug TEXT NOT NULL UNIQUE,
  description TEXT,
  description_kn TEXT,
  short_description TEXT,
  benefits TEXT[] DEFAULT '{}',
  benefits_kn TEXT[] DEFAULT '{}',
  ingredients TEXT,
  ingredients_kn TEXT,
  nutrition_facts JSONB DEFAULT '{}',
  sku TEXT UNIQUE,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  is_featured BOOLEAN NOT NULL DEFAULT FALSE,
  sort_order INTEGER NOT NULL DEFAULT 0,
  avg_rating NUMERIC(2,1) NOT NULL DEFAULT 0,
  review_count INTEGER NOT NULL DEFAULT 0,
  total_sold INTEGER NOT NULL DEFAULT 0,
  meta_title TEXT,
  meta_description TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view active products" ON public.products
  FOR SELECT USING (is_active = TRUE);

CREATE POLICY "Admins can manage products" ON public.products
  FOR ALL USING (
    EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin')
  );

CREATE POLICY "Service role full access products" ON public.products
  FOR ALL USING (auth.role() = 'service_role');

CREATE INDEX idx_products_category ON public.products(category_id);
CREATE INDEX idx_products_slug ON public.products(slug);
CREATE INDEX idx_products_featured ON public.products(is_featured) WHERE is_active = TRUE;

-- ============================================
-- 4. PRODUCT VARIANTS (sizes & pricing)
-- ============================================
CREATE TABLE public.product_variants (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  product_id UUID NOT NULL REFERENCES public.products(id) ON DELETE CASCADE,
  size TEXT NOT NULL,
  price NUMERIC(10,2) NOT NULL,
  mrp NUMERIC(10,2) NOT NULL,
  stock INTEGER NOT NULL DEFAULT 0,
  sku TEXT UNIQUE,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.product_variants ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view active variants" ON public.product_variants
  FOR SELECT USING (is_active = TRUE);

CREATE POLICY "Admins can manage variants" ON public.product_variants
  FOR ALL USING (
    EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin')
  );

CREATE POLICY "Service role full access variants" ON public.product_variants
  FOR ALL USING (auth.role() = 'service_role');

CREATE INDEX idx_variants_product ON public.product_variants(product_id);

-- ============================================
-- 5. PRODUCT IMAGES
-- ============================================
CREATE TABLE public.product_images (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  product_id UUID NOT NULL REFERENCES public.products(id) ON DELETE CASCADE,
  url TEXT NOT NULL,
  alt_text TEXT,
  sort_order INTEGER NOT NULL DEFAULT 0,
  is_primary BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.product_images ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view product images" ON public.product_images
  FOR SELECT USING (TRUE);

CREATE POLICY "Admins can manage product images" ON public.product_images
  FOR ALL USING (
    EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin')
  );

CREATE POLICY "Service role full access images" ON public.product_images
  FOR ALL USING (auth.role() = 'service_role');

CREATE INDEX idx_product_images_product ON public.product_images(product_id);

-- ============================================
-- 6. PRODUCT FAQS
-- ============================================
CREATE TABLE public.product_faqs (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  product_id UUID NOT NULL REFERENCES public.products(id) ON DELETE CASCADE,
  question TEXT NOT NULL,
  question_kn TEXT,
  answer TEXT NOT NULL,
  answer_kn TEXT,
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.product_faqs ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view product FAQs" ON public.product_faqs
  FOR SELECT USING (TRUE);

CREATE POLICY "Admins can manage FAQs" ON public.product_faqs
  FOR ALL USING (
    EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin')
  );

CREATE POLICY "Service role full access faqs" ON public.product_faqs
  FOR ALL USING (auth.role() = 'service_role');

-- ============================================
-- 7. ADDRESSES
-- ============================================
CREATE TABLE public.addresses (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  label TEXT NOT NULL DEFAULT 'Home',
  full_name TEXT NOT NULL,
  phone TEXT NOT NULL,
  address_line1 TEXT NOT NULL,
  address_line2 TEXT,
  city TEXT NOT NULL,
  state TEXT NOT NULL,
  pincode TEXT NOT NULL,
  is_default BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.addresses ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can manage own addresses" ON public.addresses
  FOR ALL USING (auth.uid() = user_id);

CREATE POLICY "Admins can view all addresses" ON public.addresses
  FOR SELECT USING (
    EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin')
  );

CREATE POLICY "Service role full access addresses" ON public.addresses
  FOR ALL USING (auth.role() = 'service_role');

CREATE INDEX idx_addresses_user ON public.addresses(user_id);

-- ============================================
-- 8. ORDERS
-- ============================================
CREATE TABLE public.orders (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  order_number TEXT NOT NULL UNIQUE DEFAULT 'SN-' || UPPER(SUBSTR(MD5(RANDOM()::TEXT), 1, 8)),
  user_id UUID NOT NULL REFERENCES auth.users(id),
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN (
    'pending', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled', 'refunded'
  )),
  payment_method TEXT NOT NULL CHECK (payment_method IN ('razorpay', 'cod')),
  payment_status TEXT NOT NULL DEFAULT 'pending' CHECK (payment_status IN (
    'pending', 'paid', 'failed', 'refunded'
  )),
  razorpay_order_id TEXT,
  razorpay_payment_id TEXT,
  razorpay_signature TEXT,
  subtotal NUMERIC(10,2) NOT NULL DEFAULT 0,
  gst_amount NUMERIC(10,2) NOT NULL DEFAULT 0,
  shipping_amount NUMERIC(10,2) NOT NULL DEFAULT 0,
  discount_amount NUMERIC(10,2) NOT NULL DEFAULT 0,
  total_amount NUMERIC(10,2) NOT NULL DEFAULT 0,
  coupon_code TEXT,
  shipping_address JSONB NOT NULL,
  billing_address JSONB,
  tracking_number TEXT,
  tracking_url TEXT,
  estimated_delivery DATE,
  delivered_at TIMESTAMPTZ,
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own orders" ON public.orders
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can create orders" ON public.orders
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Admins can manage all orders" ON public.orders
  FOR ALL USING (
    EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin')
  );

CREATE POLICY "Service role full access orders" ON public.orders
  FOR ALL USING (auth.role() = 'service_role');

CREATE INDEX idx_orders_user ON public.orders(user_id);
CREATE INDEX idx_orders_status ON public.orders(status);
CREATE INDEX idx_orders_created ON public.orders(created_at DESC);

-- ============================================
-- 9. ORDER ITEMS
-- ============================================
CREATE TABLE public.order_items (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  order_id UUID NOT NULL REFERENCES public.orders(id) ON DELETE CASCADE,
  product_id UUID NOT NULL REFERENCES public.products(id),
  variant_id UUID NOT NULL REFERENCES public.product_variants(id),
  product_name TEXT NOT NULL,
  variant_size TEXT NOT NULL,
  quantity INTEGER NOT NULL DEFAULT 1,
  unit_price NUMERIC(10,2) NOT NULL,
  total_price NUMERIC(10,2) NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.order_items ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own order items" ON public.order_items
  FOR SELECT USING (
    EXISTS (SELECT 1 FROM public.orders WHERE id = order_id AND user_id = auth.uid())
  );

CREATE POLICY "Users can create order items" ON public.order_items
  FOR INSERT WITH CHECK (
    EXISTS (SELECT 1 FROM public.orders WHERE id = order_id AND user_id = auth.uid())
  );

CREATE POLICY "Admins can manage order items" ON public.order_items
  FOR ALL USING (
    EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin')
  );

CREATE POLICY "Service role full access order items" ON public.order_items
  FOR ALL USING (auth.role() = 'service_role');

CREATE INDEX idx_order_items_order ON public.order_items(order_id);

-- ============================================
-- 10. BOOKINGS (Bring Your Own Seeds)
-- ============================================
CREATE TABLE public.bookings (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  booking_number TEXT NOT NULL UNIQUE DEFAULT 'BK-' || UPPER(SUBSTR(MD5(RANDOM()::TEXT), 1, 8)),
  user_id UUID REFERENCES auth.users(id),
  full_name TEXT NOT NULL,
  phone TEXT NOT NULL,
  email TEXT,
  booking_date DATE NOT NULL,
  booking_time TEXT NOT NULL,
  seed_type TEXT NOT NULL,
  quantity_kg NUMERIC(6,2) NOT NULL,
  address TEXT,
  message TEXT,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN (
    'pending', 'approved', 'rejected', 'completed', 'cancelled'
  )),
  admin_notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.bookings ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own bookings" ON public.bookings
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Anyone can create bookings" ON public.bookings
  FOR INSERT WITH CHECK (TRUE);

CREATE POLICY "Admins can manage all bookings" ON public.bookings
  FOR ALL USING (
    EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin')
  );

CREATE POLICY "Service role full access bookings" ON public.bookings
  FOR ALL USING (auth.role() = 'service_role');

CREATE INDEX idx_bookings_date ON public.bookings(booking_date);
CREATE INDEX idx_bookings_status ON public.bookings(status);

-- ============================================
-- 11. REVIEWS
-- ============================================
CREATE TABLE public.reviews (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  product_id UUID NOT NULL REFERENCES public.products(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES auth.users(id),
  rating INTEGER NOT NULL CHECK (rating BETWEEN 1 AND 5),
  title TEXT,
  comment TEXT,
  is_approved BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.reviews ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view approved reviews" ON public.reviews
  FOR SELECT USING (is_approved = TRUE);

CREATE POLICY "Users can create reviews" ON public.reviews
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can view own reviews" ON public.reviews
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Admins can manage reviews" ON public.reviews
  FOR ALL USING (
    EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin')
  );

CREATE POLICY "Service role full access reviews" ON public.reviews
  FOR ALL USING (auth.role() = 'service_role');

CREATE INDEX idx_reviews_product ON public.reviews(product_id);
CREATE INDEX idx_reviews_user ON public.reviews(user_id);

-- Update product avg_rating on review insert/update/delete
CREATE OR REPLACE FUNCTION public.update_product_rating()
RETURNS TRIGGER AS $$
BEGIN
  UPDATE public.products
  SET
    avg_rating = COALESCE((
      SELECT ROUND(AVG(rating)::NUMERIC, 1)
      FROM public.reviews
      WHERE product_id = COALESCE(NEW.product_id, OLD.product_id)
        AND is_approved = TRUE
    ), 0),
    review_count = (
      SELECT COUNT(*)
      FROM public.reviews
      WHERE product_id = COALESCE(NEW.product_id, OLD.product_id)
        AND is_approved = TRUE
    ),
    updated_at = NOW()
  WHERE id = COALESCE(NEW.product_id, OLD.product_id);
  RETURN COALESCE(NEW, OLD);
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER on_review_change
  AFTER INSERT OR UPDATE OR DELETE ON public.reviews
  FOR EACH ROW EXECUTE FUNCTION public.update_product_rating();

-- ============================================
-- 12. COUPONS
-- ============================================
CREATE TABLE public.coupons (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  code TEXT NOT NULL UNIQUE,
  description TEXT,
  discount_type TEXT NOT NULL CHECK (discount_type IN ('percentage', 'fixed')),
  discount_value NUMERIC(10,2) NOT NULL,
  min_order_amount NUMERIC(10,2) DEFAULT 0,
  max_discount_amount NUMERIC(10,2),
  usage_limit INTEGER,
  used_count INTEGER NOT NULL DEFAULT 0,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  valid_from TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  valid_until TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.coupons ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view active coupons" ON public.coupons
  FOR SELECT USING (is_active = TRUE AND valid_from <= NOW() AND (valid_until IS NULL OR valid_until > NOW()));

CREATE POLICY "Admins can manage coupons" ON public.coupons
  FOR ALL USING (
    EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin')
  );

CREATE POLICY "Service role full access coupons" ON public.coupons
  FOR ALL USING (auth.role() = 'service_role');

-- ============================================
-- 13. BLOGS
-- ============================================
CREATE TABLE public.blogs (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  title TEXT NOT NULL,
  title_kn TEXT,
  slug TEXT NOT NULL UNIQUE,
  excerpt TEXT,
  excerpt_kn TEXT,
  content TEXT NOT NULL,
  content_kn TEXT,
  cover_image TEXT,
  category TEXT NOT NULL DEFAULT 'health',
  tags TEXT[] DEFAULT '{}',
  author_id UUID REFERENCES auth.users(id),
  is_published BOOLEAN NOT NULL DEFAULT FALSE,
  published_at TIMESTAMPTZ,
  meta_title TEXT,
  meta_description TEXT,
  view_count INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.blogs ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view published blogs" ON public.blogs
  FOR SELECT USING (is_published = TRUE);

CREATE POLICY "Admins can manage blogs" ON public.blogs
  FOR ALL USING (
    EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin')
  );

CREATE POLICY "Service role full access blogs" ON public.blogs
  FOR ALL USING (auth.role() = 'service_role');

CREATE INDEX idx_blogs_slug ON public.blogs(slug);
CREATE INDEX idx_blogs_category ON public.blogs(category);
CREATE INDEX idx_blogs_published ON public.blogs(published_at DESC) WHERE is_published = TRUE;

-- ============================================
-- 14. GALLERY
-- ============================================
CREATE TABLE public.gallery (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  url TEXT NOT NULL,
  caption TEXT,
  caption_kn TEXT,
  category TEXT DEFAULT 'general',
  sort_order INTEGER NOT NULL DEFAULT 0,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.gallery ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view active gallery" ON public.gallery
  FOR SELECT USING (is_active = TRUE);

CREATE POLICY "Admins can manage gallery" ON public.gallery
  FOR ALL USING (
    EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin')
  );

CREATE POLICY "Service role full access gallery" ON public.gallery
  FOR ALL USING (auth.role() = 'service_role');

-- ============================================
-- 15. CONTACT MESSAGES
-- ============================================
CREATE TABLE public.contact_messages (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  phone TEXT,
  subject TEXT NOT NULL,
  message TEXT NOT NULL,
  is_read BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.contact_messages ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can submit contact messages" ON public.contact_messages
  FOR INSERT WITH CHECK (TRUE);

CREATE POLICY "Admins can manage contact messages" ON public.contact_messages
  FOR ALL USING (
    EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin')
  );

CREATE POLICY "Service role full access contact" ON public.contact_messages
  FOR ALL USING (auth.role() = 'service_role');

-- ============================================
-- 16. NEWSLETTER SUBSCRIBERS
-- ============================================
CREATE TABLE public.newsletter_subscribers (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  email TEXT NOT NULL UNIQUE,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.newsletter_subscribers ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can subscribe" ON public.newsletter_subscribers
  FOR INSERT WITH CHECK (TRUE);

CREATE POLICY "Admins can manage subscribers" ON public.newsletter_subscribers
  FOR ALL USING (
    EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin')
  );

CREATE POLICY "Service role full access newsletter" ON public.newsletter_subscribers
  FOR ALL USING (auth.role() = 'service_role');

-- ============================================
-- 17. REWARD POINTS HISTORY
-- ============================================
CREATE TABLE public.reward_points_history (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  points INTEGER NOT NULL,
  type TEXT NOT NULL CHECK (type IN ('earned', 'redeemed', 'expired', 'referral')),
  description TEXT,
  order_id UUID REFERENCES public.orders(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.reward_points_history ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own reward history" ON public.reward_points_history
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Service role full access rewards" ON public.reward_points_history
  FOR ALL USING (auth.role() = 'service_role');

CREATE INDEX idx_rewards_user ON public.reward_points_history(user_id);

-- ============================================
-- 18. WISHLISTS
-- ============================================
CREATE TABLE public.wishlists (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  product_id UUID NOT NULL REFERENCES public.products(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(user_id, product_id)
);

ALTER TABLE public.wishlists ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can manage own wishlist" ON public.wishlists
  FOR ALL USING (auth.uid() = user_id);

CREATE POLICY "Service role full access wishlists" ON public.wishlists
  FOR ALL USING (auth.role() = 'service_role');

CREATE INDEX idx_wishlists_user ON public.wishlists(user_id);

-- ============================================
-- 19. SITE SETTINGS
-- ============================================
CREATE TABLE public.settings (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  key TEXT NOT NULL UNIQUE,
  value JSONB NOT NULL DEFAULT '{}',
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.settings ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can read settings" ON public.settings
  FOR SELECT USING (TRUE);

CREATE POLICY "Admins can manage settings" ON public.settings
  FOR ALL USING (
    EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin')
  );

CREATE POLICY "Service role full access settings" ON public.settings
  FOR ALL USING (auth.role() = 'service_role');

-- ============================================
-- UPDATED_AT TRIGGER FUNCTION
-- ============================================
CREATE OR REPLACE FUNCTION public.update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Apply updated_at triggers
CREATE TRIGGER set_updated_at BEFORE UPDATE ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at();

CREATE TRIGGER set_updated_at BEFORE UPDATE ON public.categories
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at();

CREATE TRIGGER set_updated_at BEFORE UPDATE ON public.products
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at();

CREATE TRIGGER set_updated_at BEFORE UPDATE ON public.product_variants
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at();

CREATE TRIGGER set_updated_at BEFORE UPDATE ON public.orders
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at();

CREATE TRIGGER set_updated_at BEFORE UPDATE ON public.bookings
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at();

CREATE TRIGGER set_updated_at BEFORE UPDATE ON public.reviews
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at();

CREATE TRIGGER set_updated_at BEFORE UPDATE ON public.coupons
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at();

CREATE TRIGGER set_updated_at BEFORE UPDATE ON public.blogs
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at();

CREATE TRIGGER set_updated_at BEFORE UPDATE ON public.addresses
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at();

-- ============================================
-- SEED DATA — Categories
-- ============================================
INSERT INTO public.categories (name, name_kn, slug, description, sort_order) VALUES
  ('Cold Pressed Oils', 'ಕೋಲ್ಡ್ ಪ್ರೆಸ್ಡ್ ಎಣ್ಣೆಗಳು', 'cold-pressed-oils', 'Pure traditional cold pressed oils made using wooden ghani', 1),
  ('Cooking Oils', 'ಅಡುಗೆ ಎಣ್ಣೆಗಳು', 'cooking-oils', 'Healthy cooking oils for everyday use', 2),
  ('Hair & Body Oils', 'ಕೂದಲು ಮತ್ತು ದೇಹದ ಎಣ್ಣೆಗಳು', 'hair-body-oils', 'Natural oils for hair and body care', 3);

-- ============================================
-- SEED DATA — Products
-- ============================================
INSERT INTO public.products (
  name, name_kn, slug, category_id, description, description_kn,
  short_description, benefits, benefits_kn, ingredients, ingredients_kn,
  nutrition_facts, sku, is_active, is_featured, sort_order
) VALUES
(
  'Pure Groundnut Oil',
  'ಶುದ್ಧ ಕಡಲೆಕಾಯಿ ಎಣ್ಣೆ',
  'pure-groundnut-oil',
  (SELECT id FROM public.categories WHERE slug = 'cold-pressed-oils'),
  'Our Pure Groundnut Oil is cold pressed from premium quality groundnuts using traditional wooden ghani. Rich in MUFA and PUFA, this oil retains all natural nutrients, flavour and aroma. Non-filtered, chemical-free, and perfect for everyday cooking, deep frying, and traditional recipes. FSSAI Certified (21222081000457).',
  'ನಮ್ಮ ಶುದ್ಧ ಕಡಲೆಕಾಯಿ ಎಣ್ಣೆಯನ್ನು ಸಾಂಪ್ರದಾಯಿಕ ಮರದ ಘಾಣಿ ಬಳಸಿ ಉತ್ತಮ ಗುಣಮಟ್ಟದ ಕಡಲೆಕಾಯಿಗಳಿಂದ ಕೋಲ್ಡ್ ಪ್ರೆಸ್ ಮಾಡಲಾಗಿದೆ.',
  'Traditional cold pressed groundnut oil - Non filtered, Chemical free',
  ARRAY['Rich in MUFA & PUFA for heart health', 'Helps reduce cholesterol', 'High smoke point - great for deep frying', 'Boosts immunity', 'Rich in Vitamin E', 'No added MSG or preservatives', 'Non filtered - retains natural nutrients'],
  ARRAY['ಹೃದಯ ಆರೋಗ್ಯಕ್ಕೆ MUFA ಮತ್ತು PUFA ಸಮೃದ್ಧ', 'ಕೊಲೆಸ್ಟ್ರಾಲ್ ಕಡಿಮೆ ಮಾಡಲು ಸಹಾಯ ಮಾಡುತ್ತದೆ', 'ಹೆಚ್ಚಿನ ಹೊಗೆ ಬಿಂದು - ಆಳವಾದ ಕರಿಯಲು ಉತ್ತಮ'],
  '100% Groundnut Seeds',
  '100% ಕಡಲೆಕಾಯಿ ಬೀಜಗಳು',
  '{"per_100g": {"energy": "900 Kcal", "total_fat": "100g", "saturated_fat": "20g", "mufa": "48g", "pufa": "32g", "trans_fat": "NIL", "cholesterol": "NIL", "carbohydrate": "NIL", "sugar": "NIL", "protein": "NIL"}}',
  'SN-GNO-001',
  TRUE, TRUE, 1
),
(
  'Pure Coconut Oil',
  'ಶುದ್ಧ ತೆಂಗಿನಕಾಯಿ ಎಣ್ಣೆ',
  'pure-coconut-oil',
  (SELECT id FROM public.categories WHERE slug = 'cold-pressed-oils'),
  'Our Pure Coconut Oil is cold pressed from fresh coconut meat using traditional wooden ghani. Rich in lauric acid and medium-chain triglycerides (MCTs), this oil is ideal for cooking, hair care, and skin care. Non-filtered, chemical-free, with a natural coconut aroma. FSSAI Certified (21222081000457).',
  'ನಮ್ಮ ಶುದ್ಧ ತೆಂಗಿನಕಾಯಿ ಎಣ್ಣೆಯನ್ನು ತಾಜಾ ತೆಂಗಿನಕಾಯಿಯಿಂದ ಸಾಂಪ್ರದಾಯಿಕ ಮರದ ಘಾಣಿ ಬಳಸಿ ಕೋಲ್ಡ್ ಪ್ರೆಸ್ ಮಾಡಲಾಗಿದೆ.',
  'Traditional cold pressed coconut oil - Nutrient rich, Chemical free',
  ARRAY['Rich in Lauric Acid for immunity', 'Contains Medium Chain Triglycerides (MCTs)', 'Excellent for hair growth and skin care', 'Helps reduce bad cholesterol', 'Natural antibacterial properties', 'Useful for deep frying', 'No adulteration or preservatives'],
  ARRAY['ರೋಗ ನಿರೋಧಕ ಶಕ್ತಿಗಾಗಿ ಲಾರಿಕ್ ಆಮ್ಲ ಸಮೃದ್ಧ', 'ಕೂದಲು ಬೆಳವಣಿಗೆ ಮತ್ತು ಚರ್ಮ ಆರೈಕೆಗೆ ಉತ್ತಮ'],
  '100% Coconut Meat',
  '100% ತೆಂಗಿನಕಾಯಿ',
  '{"per_100g": {"energy": "900 Kcal", "total_fat": "99.06g", "saturated_fat": "36.47g", "mufa": "20.13g", "pufa": "NIL", "trans_fat": "NIL", "cholesterol": "NIL", "carbohydrate": "NIL", "sugar": "NIL", "protein": "NIL"}}',
  'SN-CNO-001',
  TRUE, TRUE, 2
),
(
  'Pure Sunflower Oil',
  'ಶುದ್ಧ ಸೂರ್ಯಕಾಂತಿ ಎಣ್ಣೆ',
  'pure-sunflower-oil',
  (SELECT id FROM public.categories WHERE slug = 'cold-pressed-oils'),
  'Our Pure Sunflower Oil is cold pressed from premium sunflower seeds using traditional wooden ghani. Light in flavour and rich in Vitamin E, this oil is perfect for everyday cooking, salad dressings, and baking. Non-filtered, chemical-free. FSSAI Certified (21222081000457).',
  'ನಮ್ಮ ಶುದ್ಧ ಸೂರ್ಯಕಾಂತಿ ಎಣ್ಣೆಯನ್ನು ಉತ್ತಮ ಸೂರ್ಯಕಾಂತಿ ಬೀಜಗಳಿಂದ ಸಾಂಪ್ರದಾಯಿಕ ಮರದ ಘಾಣಿ ಬಳಸಿ ಕೋಲ್ಡ್ ಪ್ರೆಸ್ ಮಾಡಲಾಗಿದೆ.',
  'Traditional cold pressed sunflower oil - Non filtered, Nutrient free',
  ARRAY['Rich in Vitamin E antioxidant', 'Light flavour for versatile cooking', 'Helps maintain heart health', 'Good source of PUFA', 'No added MSG or preservatives', 'Non filtered', 'Chemical free'],
  ARRAY['ವಿಟಮಿನ್ E ಉತ್ಕರ್ಷಣ ನಿರೋಧಕ ಸಮೃದ್ಧ', 'ಹೃದಯ ಆರೋಗ್ಯ ಕಾಪಾಡಲು ಸಹಾಯ'],
  '100% Sunflower Seeds',
  '100% ಸೂರ್ಯಕಾಂತಿ ಬೀಜಗಳು',
  '{"per_100g": {"energy": "884 Kcal", "total_fat": "100g", "saturated_fat": "12g", "mufa": "46g", "pufa": "36g", "trans_fat": "NIL", "cholesterol": "NIL", "carbohydrate": "NIL", "sugar": "NIL", "protein": "NIL"}}',
  'SN-SFO-001',
  TRUE, TRUE, 3
),
(
  'Pure Safflower Oil',
  'ಶುದ್ಧ ಕುಸುಬೆ ಎಣ್ಣೆ',
  'pure-safflower-oil',
  (SELECT id FROM public.categories WHERE slug = 'cold-pressed-oils'),
  'Our Pure Safflower Oil is cold pressed from premium safflower seeds using traditional wooden ghani. High in MUFA and PUFA, this oil is excellent for heart health and weight management. Light, neutral flavour perfect for all cooking styles. FSSAI Certified (21222081000457).',
  'ನಮ್ಮ ಶುದ್ಧ ಕುಸುಬೆ ಎಣ್ಣೆಯನ್ನು ಉತ್ತಮ ಕುಸುಬೆ ಬೀಜಗಳಿಂದ ಸಾಂಪ್ರದಾಯಿಕ ಮರದ ಘಾಣಿ ಬಳಸಿ ಕೋಲ್ಡ್ ಪ್ರೆಸ್ ಮಾಡಲಾಗಿದೆ.',
  'Traditional cold pressed safflower oil - Heart healthy, Chemical free',
  ARRAY['High in Omega-6 fatty acids', 'Promotes heart health', 'Helps manage blood sugar', 'Good for weight management', 'Rich in Vitamin E', 'No added MSG or preservatives', 'Non filtered - retains natural nutrients'],
  ARRAY['ಒಮೆಗಾ-6 ಕೊಬ್ಬಿನ ಆಮ್ಲಗಳಲ್ಲಿ ಹೆಚ್ಚು', 'ಹೃದಯ ಆರೋಗ್ಯವನ್ನು ಉತ್ತೇಜಿಸುತ್ತದೆ'],
  '100% Safflower Seeds',
  '100% ಕುಸುಬೆ ಬೀಜಗಳು',
  '{"per_100g": {"energy": "884 Kcal", "total_fat": "100g", "saturated_fat": "8g", "mufa": "15g", "pufa": "75g", "trans_fat": "NIL", "cholesterol": "NIL", "carbohydrate": "NIL", "sugar": "NIL", "protein": "NIL"}}',
  'SN-SAF-001',
  TRUE, TRUE, 4
);

-- ============================================
-- SEED DATA — Product Variants (Sizes & Prices)
-- ============================================
-- Groundnut Oil variants
INSERT INTO public.product_variants (product_id, size, price, mrp, stock, sku, sort_order) VALUES
  ((SELECT id FROM public.products WHERE slug = 'pure-groundnut-oil'), '250ml', 120.00, 150.00, 100, 'SN-GNO-250', 1),
  ((SELECT id FROM public.products WHERE slug = 'pure-groundnut-oil'), '500ml', 220.00, 280.00, 100, 'SN-GNO-500', 2),
  ((SELECT id FROM public.products WHERE slug = 'pure-groundnut-oil'), '1L', 420.00, 520.00, 100, 'SN-GNO-1000', 3),
  ((SELECT id FROM public.products WHERE slug = 'pure-groundnut-oil'), '2L', 800.00, 1000.00, 50, 'SN-GNO-2000', 4),
  ((SELECT id FROM public.products WHERE slug = 'pure-groundnut-oil'), '5L', 1700.00, 2200.00, 30, 'SN-GNO-5000', 5);

-- Coconut Oil variants
INSERT INTO public.product_variants (product_id, size, price, mrp, stock, sku, sort_order) VALUES
  ((SELECT id FROM public.products WHERE slug = 'pure-coconut-oil'), '250ml', 100.00, 130.00, 100, 'SN-CNO-250', 1),
  ((SELECT id FROM public.products WHERE slug = 'pure-coconut-oil'), '500ml', 190.00, 240.00, 100, 'SN-CNO-500', 2),
  ((SELECT id FROM public.products WHERE slug = 'pure-coconut-oil'), '1L', 360.00, 450.00, 100, 'SN-CNO-1000', 3),
  ((SELECT id FROM public.products WHERE slug = 'pure-coconut-oil'), '2L', 680.00, 850.00, 50, 'SN-CNO-2000', 4),
  ((SELECT id FROM public.products WHERE slug = 'pure-coconut-oil'), '5L', 1500.00, 1900.00, 30, 'SN-CNO-5000', 5);

-- Sunflower Oil variants
INSERT INTO public.product_variants (product_id, size, price, mrp, stock, sku, sort_order) VALUES
  ((SELECT id FROM public.products WHERE slug = 'pure-sunflower-oil'), '250ml', 90.00, 120.00, 100, 'SN-SFO-250', 1),
  ((SELECT id FROM public.products WHERE slug = 'pure-sunflower-oil'), '500ml', 170.00, 220.00, 100, 'SN-SFO-500', 2),
  ((SELECT id FROM public.products WHERE slug = 'pure-sunflower-oil'), '1L', 320.00, 400.00, 100, 'SN-SFO-1000', 3),
  ((SELECT id FROM public.products WHERE slug = 'pure-sunflower-oil'), '2L', 600.00, 760.00, 50, 'SN-SFO-2000', 4),
  ((SELECT id FROM public.products WHERE slug = 'pure-sunflower-oil'), '5L', 1400.00, 1700.00, 30, 'SN-SFO-5000', 5);

-- Safflower Oil variants
INSERT INTO public.product_variants (product_id, size, price, mrp, stock, sku, sort_order) VALUES
  ((SELECT id FROM public.products WHERE slug = 'pure-safflower-oil'), '250ml', 110.00, 140.00, 100, 'SN-SAF-250', 1),
  ((SELECT id FROM public.products WHERE slug = 'pure-safflower-oil'), '500ml', 200.00, 260.00, 100, 'SN-SAF-500', 2),
  ((SELECT id FROM public.products WHERE slug = 'pure-safflower-oil'), '1L', 380.00, 480.00, 100, 'SN-SAF-1000', 3),
  ((SELECT id FROM public.products WHERE slug = 'pure-safflower-oil'), '2L', 720.00, 900.00, 50, 'SN-SAF-2000', 4),
  ((SELECT id FROM public.products WHERE slug = 'pure-safflower-oil'), '5L', 1600.00, 2000.00, 30, 'SN-SAF-5000', 5);

-- ============================================
-- SEED DATA — Default Settings
-- ============================================
INSERT INTO public.settings (key, value) VALUES
  ('site_name', '"Shri Nandi Cold Press Oil"'),
  ('site_description', '"Pure Traditional Cold Pressed Oils - 100% Natural, Chemical Free, Wooden Ghani"'),
  ('contact_email', '"shrinandecoldpressoil@gmail.com"'),
  ('contact_phone', '"+919449165397"'),
  ('contact_whatsapp', '"+919449165397"'),
  ('address', '{"line1": "Hombal", "city": "Gadag", "state": "Karnataka", "pincode": "582204", "country": "India"}'),
  ('business_hours', '{"monday": "8:00 AM - 7:00 PM", "tuesday": "8:00 AM - 7:00 PM", "wednesday": "8:00 AM - 7:00 PM", "thursday": "8:00 AM - 7:00 PM", "friday": "8:00 AM - 7:00 PM", "saturday": "8:00 AM - 5:00 PM", "sunday": "Closed"}'),
  ('gst_percentage', '5'),
  ('free_shipping_above', '999'),
  ('shipping_charge', '60'),
  ('fssai_license', '"21222081000457"'),
  ('social_media', '{"whatsapp": "+919449165397", "instagram": "", "facebook": "", "youtube": ""}'),
  ('hero_images', '[]'),
  ('seo_defaults', '{"title_suffix": " | Shri Nandi Cold Press Oil", "default_description": "Buy pure traditional cold pressed oils made with wooden ghani. 100% natural, chemical free. Groundnut, Coconut, Sunflower, Safflower oils. Free shipping above ₹999."}');

-- ============================================
-- STORAGE BUCKETS (run via Supabase dashboard or API)
-- ============================================
-- Note: Storage buckets should be created via Supabase dashboard:
-- 1. products (public)
-- 2. gallery (public)
-- 3. blogs (public)
-- 4. avatars (public)
