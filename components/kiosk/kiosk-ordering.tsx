"use client";

import { useState, useEffect } from "react";
import { createClient } from "@/lib/supabase/client";
import type { Category, Product } from "@/lib/types/database";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ArrowLeft, ShoppingCart } from 'lucide-react';
import { CategoryList } from "./category-list";
import { ProductGrid } from "./product-grid";
import { CartSheet } from "./cart-sheet";
import { ProductDialog } from "./product-dialog";

interface CartItem {
  product: Product;
  quantity: number;
  customizations?: Array<{
    customization_name: string;
    option_name: string;
    price_modifier: number;
  }>;
}

interface KioskOrderingProps {
  store: any;
  onBack: () => void;
}

export function KioskOrdering({ store, onBack }: KioskOrderingProps) {
  const [categories, setCategories] = useState<Category[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<Category | null>(null);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);

  useEffect(() => {
    fetchCategories();
  }, []);

  useEffect(() => {
    if (selectedCategory) {
      fetchProducts(selectedCategory.id);
    }
  }, [selectedCategory]);

  const fetchCategories = async () => {
    const supabase = createClient();
    const { data } = await supabase
      .from("categories")
      .select("*")
      .eq("vendor_id", store.vendors.id)
      .eq("is_active", true)
      .order("display_order", { ascending: true });

    if (data && data.length > 0) {
      setCategories(data);
      setSelectedCategory(data[0]);
    }
  };

  const fetchProducts = async (categoryId: string) => {
    const supabase = createClient();
    const { data } = await supabase
      .from("products")
      .select("*")
      .eq("category_id", categoryId)
      .eq("is_available", true)
      .order("name", { ascending: true });

    setProducts(data || []);
  };

  const addToCart = (
    product: Product,
    customizations?: Array<{
      customization_name: string;
      option_name: string;
      price_modifier: number;
    }>
  ) => {
    setCart((prev) => {
      const existingIndex = prev.findIndex(
        (item) =>
          item.product.id === product.id &&
          JSON.stringify(item.customizations) === JSON.stringify(customizations)
      );

      if (existingIndex >= 0) {
        const newCart = [...prev];
        newCart[existingIndex].quantity += 1;
        return newCart;
      }

      return [...prev, { product, quantity: 1, customizations }];
    });
    setSelectedProduct(null);
  };

  const updateCartQuantity = (index: number, quantity: number) => {
    if (quantity <= 0) {
      setCart((prev) => prev.filter((_, i) => i !== index));
    } else {
      setCart((prev) => {
        const newCart = [...prev];
        newCart[index].quantity = quantity;
        return newCart;
      });
    }
  };

  const clearCart = () => {
    setCart([]);
  };

  const cartTotal = cart.reduce((total, item) => {
    let itemPrice = item.product.price;
    if (item.customizations) {
      itemPrice += item.customizations.reduce(
        (sum, c) => sum + c.price_modifier,
        0
      );
    }
    return total + itemPrice * item.quantity;
  }, 0);

  const cartItemCount = cart.reduce((count, item) => count + item.quantity, 0);

  return (
    <div className="min-h-screen bg-background flex flex-col">
      {/* Header - Fixed at top */}
      <header className="border-b bg-card sticky top-0 z-10 shadow-sm">
        <div className="container mx-auto flex h-16 lg:h-20 items-center justify-between px-4 lg:px-6">
          <div className="flex items-center gap-3">
            <Button variant="ghost" size="icon" onClick={onBack} className="lg:h-12 lg:w-12">
              <ArrowLeft className="h-5 w-5 lg:h-6 lg:w-6" />
            </Button>
            <div>
              <h1 className="text-lg lg:text-2xl font-bold">{store.vendors.name}</h1>
              <p className="text-xs lg:text-sm text-muted-foreground">{store.name}</p>
            </div>
          </div>

          <Button
            size="lg"
            className="relative h-12 lg:h-14 px-4 lg:px-6"
            onClick={() => setIsCartOpen(true)}
          >
            <ShoppingCart className="h-5 w-5 mr-2" />
            <span className="hidden sm:inline">View Cart</span>
            {cartItemCount > 0 && (
              <Badge className="ml-2 bg-destructive text-destructive-foreground px-2 py-0.5">
                {cartItemCount}
              </Badge>
            )}
          </Button>
        </div>
      </header>

      {/* Main Content - Optimized for vertical layout */}
      <div className="flex flex-1 overflow-hidden flex-col lg:flex-row">
        {/* Categories - Horizontal scroll on mobile, sidebar on desktop */}
        <aside className="border-b lg:border-b-0 lg:border-r bg-muted/30 lg:w-64 shrink-0">
          <CategoryList
            categories={categories}
            selectedCategory={selectedCategory}
            onSelectCategory={setSelectedCategory}
          />
        </aside>

        {/* Products Area - Scrollable */}
        <main className="flex-1 overflow-auto">
          <div className="container mx-auto p-4 lg:p-6">
            {selectedCategory && (
              <div className="mb-4 lg:mb-6">
                <h2 className="text-2xl lg:text-3xl font-bold">{selectedCategory.name}</h2>
                {selectedCategory.description && (
                  <p className="text-muted-foreground mt-1 text-sm lg:text-base">
                    {selectedCategory.description}
                  </p>
                )}
              </div>
            )}

            <ProductGrid
              products={products}
              onSelectProduct={setSelectedProduct}
            />
          </div>
        </main>
      </div>

      {/* Cart Sheet */}
      <CartSheet
        open={isCartOpen}
        onClose={() => setIsCartOpen(false)}
        cart={cart}
        cartTotal={cartTotal}
        onUpdateQuantity={updateCartQuantity}
        onClearCart={clearCart}
        storeId={store.id}
        storeName={store.vendors.name}
      />

      {/* Product Customization Dialog */}
      {selectedProduct && (
        <ProductDialog
          product={selectedProduct}
          onClose={() => setSelectedProduct(null)}
          onAddToCart={addToCart}
        />
      )}
    </div>
  );
}
