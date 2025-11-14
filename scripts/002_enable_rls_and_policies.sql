-- Enable Row Level Security on all tables
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.vendors ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.stores ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.kiosks ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.product_customizations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.customization_options ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.order_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.order_item_customizations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.kitchen_displays ENABLE ROW LEVEL SECURITY;

-- Profiles policies
CREATE POLICY "Users can view their own profile"
  ON public.profiles FOR SELECT
  USING (auth.uid() = id);

CREATE POLICY "Users can update their own profile"
  ON public.profiles FOR UPDATE
  USING (auth.uid() = id);

-- Vendors policies
CREATE POLICY "Vendor admins can view their vendors"
  ON public.vendors FOR SELECT
  USING (
    owner_id = auth.uid() OR
    EXISTS (
      SELECT 1 FROM public.profiles
      WHERE profiles.id = auth.uid() AND profiles.role IN ('vendor_admin', 'store_manager', 'kitchen_staff')
    )
  );

CREATE POLICY "Vendor admins can insert vendors"
  ON public.vendors FOR INSERT
  WITH CHECK (owner_id = auth.uid());

CREATE POLICY "Vendor owners can update their vendors"
  ON public.vendors FOR UPDATE
  USING (owner_id = auth.uid());

-- Stores policies (readable by all authenticated users in the vendor's ecosystem)
CREATE POLICY "Stores are viewable by vendor members"
  ON public.stores FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.vendors
      WHERE vendors.id = stores.vendor_id
      AND (vendors.owner_id = auth.uid() OR EXISTS (
        SELECT 1 FROM public.stores s2
        WHERE s2.vendor_id = vendors.id AND s2.manager_id = auth.uid()
      ))
    )
  );

CREATE POLICY "Vendor admins can manage stores"
  ON public.stores FOR ALL
  USING (
    EXISTS (
      SELECT 1 FROM public.vendors
      WHERE vendors.id = stores.vendor_id AND vendors.owner_id = auth.uid()
    )
  );

-- Kiosks policies (public read for ordering, admin write)
CREATE POLICY "Kiosks are publicly readable"
  ON public.kiosks FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Store managers can manage kiosks"
  ON public.kiosks FOR ALL
  USING (
    EXISTS (
      SELECT 1 FROM public.stores
      WHERE stores.id = kiosks.store_id
      AND (stores.manager_id = auth.uid() OR EXISTS (
        SELECT 1 FROM public.vendors
        WHERE vendors.id = stores.vendor_id AND vendors.owner_id = auth.uid()
      ))
    )
  );

-- Categories policies (public read, vendor admin write)
CREATE POLICY "Categories are publicly readable"
  ON public.categories FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Vendor admins can manage categories"
  ON public.categories FOR ALL
  USING (
    EXISTS (
      SELECT 1 FROM public.vendors
      WHERE vendors.id = categories.vendor_id AND vendors.owner_id = auth.uid()
    )
  );

-- Products policies (public read, vendor admin write)
CREATE POLICY "Products are publicly readable"
  ON public.products FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Vendor admins can manage products"
  ON public.products FOR ALL
  USING (
    EXISTS (
      SELECT 1 FROM public.vendors
      WHERE vendors.id = products.vendor_id AND vendors.owner_id = auth.uid()
    )
  );

-- Product customizations policies
CREATE POLICY "Customizations are publicly readable"
  ON public.product_customizations FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Vendor admins can manage customizations"
  ON public.product_customizations FOR ALL
  USING (
    EXISTS (
      SELECT 1 FROM public.products
      JOIN public.vendors ON vendors.id = products.vendor_id
      WHERE products.id = product_customizations.product_id
      AND vendors.owner_id = auth.uid()
    )
  );

-- Customization options policies
CREATE POLICY "Options are publicly readable"
  ON public.customization_options FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Vendor admins can manage options"
  ON public.customization_options FOR ALL
  USING (
    EXISTS (
      SELECT 1 FROM public.product_customizations
      JOIN public.products ON products.id = product_customizations.product_id
      JOIN public.vendors ON vendors.id = products.vendor_id
      WHERE product_customizations.id = customization_options.customization_id
      AND vendors.owner_id = auth.uid()
    )
  );

-- Orders policies (readable by vendor staff, writable by kiosks)
CREATE POLICY "Orders are viewable by store staff"
  ON public.orders FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.stores
      JOIN public.vendors ON vendors.id = stores.vendor_id
      WHERE stores.id = orders.store_id
      AND (vendors.owner_id = auth.uid() OR stores.manager_id = auth.uid() OR EXISTS (
        SELECT 1 FROM public.profiles
        WHERE profiles.id = auth.uid() AND profiles.role = 'kitchen_staff'
      ))
    )
  );

CREATE POLICY "Authenticated users can create orders"
  ON public.orders FOR INSERT
  TO authenticated
  WITH CHECK (true);

CREATE POLICY "Store staff can update orders"
  ON public.orders FOR UPDATE
  USING (
    EXISTS (
      SELECT 1 FROM public.stores
      JOIN public.vendors ON vendors.id = stores.vendor_id
      WHERE stores.id = orders.store_id
      AND (vendors.owner_id = auth.uid() OR stores.manager_id = auth.uid() OR EXISTS (
        SELECT 1 FROM public.profiles
        WHERE profiles.id = auth.uid() AND profiles.role = 'kitchen_staff'
      ))
    )
  );

-- Order items policies
CREATE POLICY "Order items are viewable with orders"
  ON public.order_items FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.orders
      JOIN public.stores ON stores.id = orders.store_id
      JOIN public.vendors ON vendors.id = stores.vendor_id
      WHERE orders.id = order_items.order_id
      AND (vendors.owner_id = auth.uid() OR stores.manager_id = auth.uid() OR EXISTS (
        SELECT 1 FROM public.profiles
        WHERE profiles.id = auth.uid() AND profiles.role = 'kitchen_staff'
      ))
    )
  );

CREATE POLICY "Authenticated users can create order items"
  ON public.order_items FOR INSERT
  TO authenticated
  WITH CHECK (true);

-- Order item customizations policies
CREATE POLICY "Customizations viewable with items"
  ON public.order_item_customizations FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.order_items
      JOIN public.orders ON orders.id = order_items.order_id
      JOIN public.stores ON stores.id = orders.store_id
      JOIN public.vendors ON vendors.id = stores.vendor_id
      WHERE order_items.id = order_item_customizations.order_item_id
      AND (vendors.owner_id = auth.uid() OR stores.manager_id = auth.uid() OR EXISTS (
        SELECT 1 FROM public.profiles
        WHERE profiles.id = auth.uid() AND profiles.role = 'kitchen_staff'
      ))
    )
  );

CREATE POLICY "Authenticated users can create customizations"
  ON public.order_item_customizations FOR INSERT
  TO authenticated
  WITH CHECK (true);

-- Kitchen displays policies
CREATE POLICY "Kitchen displays viewable by store staff"
  ON public.kitchen_displays FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.stores
      JOIN public.vendors ON vendors.id = stores.vendor_id
      WHERE stores.id = kitchen_displays.store_id
      AND (vendors.owner_id = auth.uid() OR stores.manager_id = auth.uid() OR EXISTS (
        SELECT 1 FROM public.profiles
        WHERE profiles.id = auth.uid() AND profiles.role = 'kitchen_staff'
      ))
    )
  );

CREATE POLICY "Store managers can manage kitchen displays"
  ON public.kitchen_displays FOR ALL
  USING (
    EXISTS (
      SELECT 1 FROM public.stores
      WHERE stores.id = kitchen_displays.store_id
      AND (stores.manager_id = auth.uid() OR EXISTS (
        SELECT 1 FROM public.vendors
        WHERE vendors.id = stores.vendor_id AND vendors.owner_id = auth.uid()
      ))
    )
  );
