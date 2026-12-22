-- ============================================================================
-- Saffron & Ember — Supabase (PostgreSQL) Schema & Seed Data
-- Run this entire script in your Supabase Dashboard -> SQL Editor -> New Query
-- ============================================================================

-- 1. Tables
CREATE TABLE IF NOT EXISTS public.tables (
  id BIGSERIAL PRIMARY KEY,
  table_number INTEGER NOT NULL UNIQUE CHECK (table_number > 0),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2. Categories
CREATE TABLE IF NOT EXISTS public.categories (
  id BIGSERIAL PRIMARY KEY,
  name TEXT NOT NULL UNIQUE
);

-- 3. Menu Items (INR prices)
CREATE TABLE IF NOT EXISTS public.menu_items (
  id BIGSERIAL PRIMARY KEY,
  category_id BIGINT NOT NULL REFERENCES public.categories(id) ON DELETE RESTRICT,
  name TEXT NOT NULL,
  price NUMERIC(10, 2) NOT NULL CHECK (price >= 0),
  image_url TEXT NOT NULL DEFAULT '/images/default-dish.jpg',
  is_veg BOOLEAN NOT NULL DEFAULT TRUE,
  is_available BOOLEAN NOT NULL DEFAULT TRUE
);

-- 4. Orders
CREATE TABLE IF NOT EXISTS public.orders (
  id BIGSERIAL PRIMARY KEY,
  table_number INTEGER NOT NULL,
  status TEXT NOT NULL DEFAULT 'New' CHECK (status IN ('New', 'Preparing', 'Ready', 'Served')),
  total NUMERIC(10, 2) NOT NULL CHECK (total >= 0),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 5. Order Items
CREATE TABLE IF NOT EXISTS public.order_items (
  id BIGSERIAL PRIMARY KEY,
  order_id BIGINT NOT NULL REFERENCES public.orders(id) ON DELETE CASCADE,
  menu_item_id BIGINT NOT NULL REFERENCES public.menu_items(id) ON DELETE RESTRICT,
  quantity INTEGER NOT NULL CHECK (quantity > 0),
  note TEXT NOT NULL DEFAULT ''
);

-- 6. Event Catering Contracts
CREATE TABLE IF NOT EXISTS public.event_contracts (
  id BIGSERIAL PRIMARY KEY,
  client_name TEXT NOT NULL,
  phone TEXT NOT NULL,
  event_type TEXT NOT NULL,
  event_date TEXT NOT NULL,
  venue TEXT NOT NULL,
  guests INTEGER NOT NULL CHECK (guests >= 10),
  menu_package TEXT NOT NULL,
  per_plate_rate NUMERIC(10, 2) NOT NULL CHECK (per_plate_rate > 0),
  total_amount NUMERIC(10, 2) NOT NULL CHECK (total_amount > 0),
  notes TEXT NOT NULL DEFAULT '',
  status TEXT NOT NULL DEFAULT 'Pending' CHECK (status IN ('Pending', 'Confirmed', 'Completed')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 7. Table Bookings (QR Table Booking + Kitchen Email Notification)
CREATE TABLE IF NOT EXISTS public.table_bookings (
  id BIGSERIAL PRIMARY KEY,
  booking_code TEXT NOT NULL UNIQUE,
  table_number INTEGER NOT NULL REFERENCES public.tables(table_number) ON DELETE CASCADE,
  customer_name TEXT NOT NULL,
  booking_date TEXT NOT NULL,
  booking_time TEXT NOT NULL,
  guests INTEGER NOT NULL CHECK (guests > 0),
  status TEXT NOT NULL DEFAULT 'Confirmed' CHECK (status IN ('Pending', 'Confirmed', 'Rejected')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Useful indexes
CREATE INDEX IF NOT EXISTS idx_menu_items_category ON public.menu_items(category_id);
CREATE INDEX IF NOT EXISTS idx_orders_table_status ON public.orders(table_number, status);
CREATE INDEX IF NOT EXISTS idx_order_items_order ON public.order_items(order_id);

-- ============================================================================
-- Seed Data: 10 Tables, 5 Categories, 20 INR Menu Items, Sample Contracts
-- ============================================================================

INSERT INTO public.tables (table_number)
SELECT g FROM generate_series(1, 10) AS g
ON CONFLICT (table_number) DO NOTHING;

INSERT INTO public.categories (name) VALUES
  ('Chef Combos & Value Platters'),
  ('Starters & Tandoor'),
  ('Main Course & Curries'),
  ('Biryani & Breads'),
  ('South Indian & Dosa Specials'),
  ('Mocktails & Beverages'),
  ('Indian & Classic Desserts')
ON CONFLICT (name) DO NOTHING;

INSERT INTO public.menu_items (category_id, name, price, image_url, is_veg, is_available)
SELECT c.id, v.name, v.price, v.image_url, v.is_veg, v.is_available
FROM (
  VALUES
    -- Chef Combos & Value Platters
    ('Chef Combos & Value Platters', 'Royal Dum Biryani Feast Combo', 540, '/images/chicken-biryani.jpg', FALSE, TRUE),
    ('Chef Combos & Value Platters', 'Pure Veg Tandoor & Curry Platter', 680, '/images/paneer-butter-masala.jpg', TRUE, TRUE),
    ('Chef Combos & Value Platters', 'South Indian Dosa & Filter Coffee Combo', 380, '/images/masala-dosa.jpg', TRUE, TRUE),
    ('Chef Combos & Value Platters', 'Butter Chicken & Garlic Naan Family Combo', 620, '/images/butter-chicken.jpg', FALSE, TRUE),
    ('Chef Combos & Value Platters', 'Paneer Tikka & Dal Makhani Thali', 490, '/images/paneer-tikka.jpg', TRUE, TRUE),
    ('Chef Combos & Value Platters', 'Grand Non-Veg Kebab & Biryani Platter', 790, '/images/mutton-biryani.jpg', FALSE, TRUE),

    -- Starters & Tandoor
    ('Starters & Tandoor', 'Tandoori Paneer Tikka', 260, '/images/paneer-tikka.jpg', TRUE, TRUE),
    ('Starters & Tandoor', 'Spicy Chicken 65', 310, '/images/tandoori-wings.jpg', FALSE, TRUE),
    ('Starters & Tandoor', 'Crispy Masala Fries', 150, '/images/masala-fries.jpg', TRUE, TRUE),
    ('Starters & Tandoor', 'Amritsari Fish Tikka', 350, '/images/fish-fingers.jpg', FALSE, TRUE),
    ('Starters & Tandoor', 'Hara Bhara Kabab', 210, '/images/hara-bhara-kabab.jpg', TRUE, TRUE),
    ('Starters & Tandoor', 'Tandoori Malai Broccoli', 240, '/images/malai-broccoli.jpg', TRUE, TRUE),
    ('Starters & Tandoor', 'Chicken Reshmi Kabab', 330, '/images/chicken-kabab.jpg', FALSE, TRUE),

    -- Main Course & Curries
    ('Main Course & Curries', 'Paneer Butter Masala', 290, '/images/paneer-butter-masala.jpg', TRUE, TRUE),
    ('Main Course & Curries', 'Murgh Makhani (Butter Chicken)', 360, '/images/butter-chicken.jpg', FALSE, TRUE),
    ('Main Course & Curries', 'Dal Makhani', 240, '/images/dal-makhani.jpg', TRUE, TRUE),
    ('Main Course & Curries', 'Kashmiri Mutton Rogan Josh', 440, '/images/mutton-rogan-josh.jpg', FALSE, TRUE),
    ('Main Course & Curries', 'Kadai Paneer', 280, '/images/kadai-paneer.jpg', TRUE, TRUE),
    ('Main Course & Curries', 'Palak Paneer', 270, '/images/palak-paneer.jpg', TRUE, TRUE),
    ('Main Course & Curries', 'Goan Prawn Curry', 450, '/images/prawn-curry.jpg', FALSE, TRUE),

    -- Biryani & Breads
    ('Biryani & Breads', 'Hyderabadi Chicken Dum Biryani', 360, '/images/chicken-biryani.jpg', FALSE, TRUE),
    ('Biryani & Breads', 'Veg Dum Handi Biryani', 280, '/images/veg-biryani.jpg', TRUE, TRUE),
    ('Biryani & Breads', 'Butter Garlic Naan (2 Pcs)', 95, '/images/garlic-naan.jpg', TRUE, TRUE),
    ('Biryani & Breads', 'Cheese Kulcha & Tandoori Roti', 140, '/images/tandoori-pizza.jpg', TRUE, TRUE),
    ('Biryani & Breads', 'Lucknowi Mutton Dum Biryani', 450, '/images/mutton-biryani.jpg', FALSE, TRUE),
    ('Biryani & Breads', 'Paneer Tikka Biryani', 320, '/images/paneer-biryani.jpg', TRUE, TRUE),
    ('Biryani & Breads', 'Laccha Paratha (2 Pcs)', 90, '/images/laccha-paratha.jpg', TRUE, TRUE),

    -- South Indian & Dosa Specials
    ('South Indian & Dosa Specials', 'Mysore Masala Dosa', 160, '/images/masala-dosa.jpg', TRUE, TRUE),
    ('South Indian & Dosa Specials', 'Ghee Roast Plain Dosa', 130, '/images/ghee-dosa.jpg', TRUE, TRUE),
    ('South Indian & Dosa Specials', 'Idli Vada Sambar Combo', 110, '/images/idli-vada.jpg', TRUE, TRUE),
    ('South Indian & Dosa Specials', 'Rava Onion Uttapam', 150, '/images/uttapam.jpg', TRUE, TRUE),
    ('South Indian & Dosa Specials', 'Chettinad Chicken Pepper Fry', 340, '/images/chettinad-chicken.jpg', FALSE, TRUE),

    -- Mocktails & Beverages
    ('Mocktails & Beverages', 'Kesar Mango Lassi', 120, '/images/mango-lassi.jpg', TRUE, TRUE),
    ('Mocktails & Beverages', 'Pudina Nimbu Shikanji', 110, '/images/mint-mojito.jpg', TRUE, TRUE),
    ('Mocktails & Beverages', 'Adrak Masala Chai', 60, '/images/masala-chai.jpg', TRUE, TRUE),
    ('Mocktails & Beverages', 'South Indian Filter Cold Coffee', 140, '/images/cold-brew.jpg', TRUE, TRUE),
    ('Mocktails & Beverages', 'Royal Rose Falooda', 150, '/images/rose-falooda.jpg', TRUE, TRUE),
    ('Mocktails & Beverages', 'Kokum Jeera Cooler', 110, '/images/kokum-cooler.jpg', TRUE, TRUE),
    ('Mocktails & Beverages', 'Fresh Watermelon Juice', 120, '/images/watermelon-juice.jpg', TRUE, TRUE),

    -- Indian & Classic Desserts
    ('Indian & Classic Desserts', 'Hot Gulab Jamun (2 Pcs)', 110, '/images/gulab-jamun.jpg', TRUE, TRUE),
    ('Indian & Classic Desserts', 'Kesar Pista Rasmalai', 150, '/images/rasmalai.jpg', TRUE, TRUE),
    ('Indian & Classic Desserts', 'Warm Chocolate Walnut Brownie', 190, '/images/sizzling-brownie.jpg', TRUE, TRUE),
    ('Indian & Classic Desserts', 'Royal Shahi Tukda', 180, '/images/tiramisu.jpg', TRUE, TRUE),
    ('Indian & Classic Desserts', 'Matka Malai Kulfi', 130, '/images/matka-kulfi.jpg', TRUE, TRUE),
    ('Indian & Classic Desserts', 'Gajar Ka Halwa', 160, '/images/gajar-halwa.jpg', TRUE, TRUE),
    ('Indian & Classic Desserts', 'Moong Dal Halwa', 170, '/images/moong-halwa.jpg', TRUE, TRUE)
) AS v(category_name, name, price, image_url, is_veg, is_available)
JOIN public.categories c ON c.name = v.category_name
WHERE NOT EXISTS (
  SELECT 1 FROM public.menu_items m WHERE m.name = v.name
);

INSERT INTO public.event_contracts (
  client_name, phone, event_type, event_date, venue, guests,
  menu_package, per_plate_rate, total_amount, notes, status
)
SELECT * FROM (
  VALUES
    ('Kapoor & Mehta Wedding', '+91 98765 43210', 'Wedding Reception', '2026-11-20', 'Palace Grounds, Bengaluru', 800, 'Royal', 950, 760000, 'Live Tandoor Counter & Dum Biryani', 'Completed'),
    ('Bengaluru CloudCon 2026', '+91 98765 11223', 'Corporate Summit', '2026-10-15', 'Whitefield Convention Centre', 450, 'Gold', 680, 306000, 'Separate Pure Veg buffet station', 'Completed')
) AS s(client_name, phone, event_type, event_date, venue, guests, menu_package, per_plate_rate, total_amount, notes, status)
WHERE NOT EXISTS (SELECT 1 FROM public.event_contracts);

-- ============================================================================
-- Enable Row Level Security (Backend uses service_role key; public read for menu/tables)
-- ============================================================================
ALTER TABLE public.tables ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.menu_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.order_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.event_contracts ENABLE ROW LEVEL SECURITY;

DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'categories' AND policyname = 'Public read categories') THEN
    CREATE POLICY "Public read categories" ON public.categories FOR SELECT USING (true);
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'menu_items' AND policyname = 'Public read menu_items') THEN
    CREATE POLICY "Public read menu_items" ON public.menu_items FOR SELECT USING (true);
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'tables' AND policyname = 'Public read tables') THEN
    CREATE POLICY "Public read tables" ON public.tables FOR SELECT USING (true);
  END IF;
END $$;

-- Grant schema, table, and sequence permissions securely:
-- 1. service_role (Express backend) gets full privileges (bypasses RLS)
-- 2. anon/authenticated only get SELECT on public catalog tables (tables, categories, menu_items)
--    orders, order_items, and event_contracts remain protected by RLS (backend-only via service_role)
GRANT USAGE ON SCHEMA public TO anon, authenticated, service_role;
GRANT ALL PRIVILEGES ON ALL TABLES IN SCHEMA public TO service_role;
GRANT ALL PRIVILEGES ON ALL SEQUENCES IN SCHEMA public TO service_role;
GRANT SELECT ON public.tables, public.categories, public.menu_items TO anon, authenticated;

