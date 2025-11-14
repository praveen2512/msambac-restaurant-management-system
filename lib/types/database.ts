export type UserRole = 'vendor_admin' | 'store_manager' | 'kitchen_staff';
export type OrderStatus = 'pending' | 'confirmed' | 'preparing' | 'ready' | 'completed' | 'cancelled';
export type PaymentStatus = 'pending' | 'completed' | 'failed' | 'refunded';
export type PaymentMethod = 'upi' | 'card' | 'cash';

export interface Profile {
  id: string;
  email: string;
  full_name: string | null;
  phone: string | null;
  role: UserRole;
  created_at: string;
  updated_at: string;
}

export interface Vendor {
  id: string;
  name: string;
  description: string | null;
  logo_url: string | null;
  owner_id: string;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface Store {
  id: string;
  vendor_id: string;
  name: string;
  location: string;
  manager_id: string | null;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface Kiosk {
  id: string;
  store_id: string;
  kiosk_number: number;
  is_active: boolean;
  last_heartbeat: string | null;
  created_at: string;
  updated_at: string;
}

export interface Category {
  id: string;
  vendor_id: string;
  name: string;
  description: string | null;
  image_url: string | null;
  display_order: number;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface Product {
  id: string;
  vendor_id: string;
  category_id: string;
  name: string;
  description: string | null;
  image_url: string | null;
  price: number;
  is_veg: boolean;
  is_available: boolean;
  preparation_time: number;
  created_at: string;
  updated_at: string;
}

export interface ProductCustomization {
  id: string;
  product_id: string;
  name: string;
  type: 'single_select' | 'multi_select';
  is_required: boolean;
  created_at: string;
  options?: CustomizationOption[];
}

export interface CustomizationOption {
  id: string;
  customization_id: string;
  name: string;
  price_modifier: number;
  created_at: string;
}

export interface Order {
  id: string;
  store_id: string;
  kiosk_id: string | null;
  order_number: number;
  customer_name: string | null;
  customer_phone: string | null;
  total_amount: number;
  tax_amount: number;
  status: OrderStatus;
  payment_status: PaymentStatus;
  payment_method: PaymentMethod | null;
  payment_reference: string | null;
  special_instructions: string | null;
  estimated_ready_time: string | null;
  completed_at: string | null;
  cancelled_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface OrderItem {
  id: string;
  order_id: string;
  product_id: string;
  product_name: string;
  product_price: number;
  quantity: number;
  subtotal: number;
  special_instructions: string | null;
  created_at: string;
  customizations?: OrderItemCustomization[];
}

export interface OrderItemCustomization {
  id: string;
  order_item_id: string;
  customization_name: string;
  option_name: string;
  price_modifier: number;
  created_at: string;
}

export interface KitchenDisplay {
  id: string;
  store_id: string;
  display_name: string;
  is_active: boolean;
  last_heartbeat: string | null;
  created_at: string;
}
