-- This script seeds sample data for testing
-- Note: You'll need to replace the UUID values with actual user IDs after creating test accounts

-- Insert sample vendor (replace with actual owner_id after signup)
INSERT INTO public.vendors (id, name, description, logo_url, owner_id, is_active)
VALUES (
  '11111111-1111-1111-1111-111111111111',
  'Quick Bites',
  'Fast and delicious quick service restaurant',
  '/placeholder.svg?height=200&width=200',
  auth.uid(), -- Will be the current authenticated user
  true
) ON CONFLICT (id) DO NOTHING;

-- Insert sample store
INSERT INTO public.stores (id, vendor_id, name, location, is_active)
VALUES (
  '22222222-2222-2222-2222-222222222222',
  '11111111-1111-1111-1111-111111111111',
  'Quick Bites Downtown',
  'Downtown Food Court, Mall Road',
  true
) ON CONFLICT (id) DO NOTHING;

-- Insert sample kiosks
INSERT INTO public.kiosks (store_id, kiosk_number, is_active)
VALUES 
  ('22222222-2222-2222-2222-222222222222', 1, true),
  ('22222222-2222-2222-2222-222222222222', 2, true)
ON CONFLICT (store_id, kiosk_number) DO NOTHING;

-- Insert sample categories
INSERT INTO public.categories (id, vendor_id, name, description, image_url, display_order)
VALUES 
  ('33333333-3333-3333-3333-333333333333', '11111111-1111-1111-1111-111111111111', 'Burgers', 'Juicy burgers with fresh ingredients', '/placeholder.svg?height=300&width=400', 1),
  ('44444444-4444-4444-4444-444444444444', '11111111-1111-1111-1111-111111111111', 'Pizza', 'Wood-fired pizzas', '/placeholder.svg?height=300&width=400', 2),
  ('55555555-5555-5555-5555-555555555555', '11111111-1111-1111-1111-111111111111', 'Beverages', 'Refreshing drinks', '/placeholder.svg?height=300&width=400', 3)
ON CONFLICT (id) DO NOTHING;

-- Insert sample products
INSERT INTO public.products (id, vendor_id, category_id, name, description, image_url, price, is_veg, preparation_time)
VALUES 
  ('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', '11111111-1111-1111-1111-111111111111', '33333333-3333-3333-3333-333333333333', 'Classic Burger', 'Beef patty with lettuce, tomato, and our special sauce', '/placeholder.svg?height=400&width=400', 8.99, false, 12),
  ('bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb', '11111111-1111-1111-1111-111111111111', '33333333-3333-3333-3333-333333333333', 'Veggie Burger', 'Plant-based patty with fresh vegetables', '/placeholder.svg?height=400&width=400', 7.99, true, 10),
  ('cccccccc-cccc-cccc-cccc-cccccccccccc', '11111111-1111-1111-1111-111111111111', '44444444-4444-4444-4444-444444444444', 'Margherita Pizza', 'Classic pizza with tomato sauce, mozzarella, and basil', '/placeholder.svg?height=400&width=400', 12.99, true, 15),
  ('dddddddd-dddd-dddd-dddd-dddddddddddd', '11111111-1111-1111-1111-111111111111', '44444444-4444-4444-4444-444444444444', 'Pepperoni Pizza', 'Loaded with pepperoni and cheese', '/placeholder.svg?height=400&width=400', 14.99, false, 15),
  ('eeeeeeee-eeee-eeee-eeee-eeeeeeeeeeee', '11111111-1111-1111-1111-111111111111', '55555555-5555-5555-5555-555555555555', 'Cola', 'Chilled soft drink', '/placeholder.svg?height=400&width=400', 2.99, true, 2),
  ('ffffffff-ffff-ffff-ffff-ffffffffffff', '11111111-1111-1111-1111-111111111111', '55555555-5555-5555-5555-555555555555', 'Mango Smoothie', 'Fresh mango smoothie', '/placeholder.svg?height=400&width=400', 4.99, true, 5)
ON CONFLICT (id) DO NOTHING;

-- Insert product customizations for burger
INSERT INTO public.product_customizations (id, product_id, name, type, is_required)
VALUES 
  ('c1111111-1111-1111-1111-111111111111', 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', 'Size', 'single_select', true),
  ('c2222222-2222-2222-2222-222222222222', 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', 'Add-ons', 'multi_select', false)
ON CONFLICT (id) DO NOTHING;

-- Insert customization options
INSERT INTO public.customization_options (customization_id, name, price_modifier)
VALUES 
  ('c1111111-1111-1111-1111-111111111111', 'Regular', 0),
  ('c1111111-1111-1111-1111-111111111111', 'Large', 2.00),
  ('c2222222-2222-2222-2222-222222222222', 'Extra Cheese', 1.50),
  ('c2222222-2222-2222-2222-222222222222', 'Bacon', 2.00),
  ('c2222222-2222-2222-2222-222222222222', 'Avocado', 1.50)
ON CONFLICT DO NOTHING;
