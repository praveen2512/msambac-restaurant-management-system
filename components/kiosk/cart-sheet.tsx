"use client";

import { useState } from "react";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { Minus, Plus, Trash2, ShoppingCart } from 'lucide-react';
import type { Product } from "@/lib/types/database";
import { createClient } from "@/lib/supabase/client";
import { useRouter } from 'next/navigation';
import { PaymentDialog } from "./payment-dialog";

interface CartItem {
  product: Product;
  quantity: number;
  customizations?: Array<{
    customization_name: string;
    option_name: string;
    price_modifier: number;
  }>;
}

interface CartSheetProps {
  open: boolean;
  onClose: () => void;
  cart: CartItem[];
  cartTotal: number;
  onUpdateQuantity: (index: number, quantity: number) => void;
  onClearCart: () => void;
  storeId: string;
  storeName: string;
}

export function CartSheet({
  open,
  onClose,
  cart,
  cartTotal,
  onUpdateQuantity,
  onClearCart,
  storeId,
  storeName,
}: CartSheetProps) {
  const [customerName, setCustomerName] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [loading, setLoading] = useState(false);
  const [paymentDialogOpen, setPaymentDialogOpen] = useState(false);
  const [orderData, setOrderData] = useState<any>(null);

  const taxAmount = cartTotal * 0.05;
  const finalTotal = cartTotal + taxAmount;

  const handleCheckout = async () => {
    if (cart.length === 0) return;

    setLoading(true);

    try {
      const supabase = createClient();

      // Get next order number
      const { data: lastOrder } = await supabase
        .from("orders")
        .select("order_number")
        .eq("store_id", storeId)
        .order("order_number", { ascending: false })
        .limit(1)
        .single();

      const orderNumber = (lastOrder?.order_number || 0) + 1;

      // Create order
      const { data: order, error: orderError } = await supabase
        .from("orders")
        .insert({
          store_id: storeId,
          order_number: orderNumber,
          customer_name: customerName || null,
          customer_phone: customerPhone || null,
          total_amount: finalTotal,
          tax_amount: taxAmount,
          status: "pending",
          payment_status: "pending",
        })
        .select()
        .single();

      if (orderError) throw orderError;

      const receiptItems = [];
      for (const item of cart) {
        let itemPrice = item.product.price;
        const customizationsList = [];
        
        if (item.customizations) {
          itemPrice += item.customizations.reduce(
            (sum, c) => sum + c.price_modifier,
            0
          );
          customizationsList.push(
            ...item.customizations.map(c => 
              `${c.option_name}${c.price_modifier > 0 ? ` (+$${c.price_modifier.toFixed(2)})` : ''}`
            )
          );
        }
        const subtotal = itemPrice * item.quantity;

        const { data: orderItem, error: itemError } = await supabase
          .from("order_items")
          .insert({
            order_id: order.id,
            product_id: item.product.id,
            product_name: item.product.name,
            product_price: item.product.price,
            quantity: item.quantity,
            subtotal: subtotal,
          })
          .select()
          .single();

        if (itemError) throw itemError;

        receiptItems.push({
          name: item.product.name,
          quantity: item.quantity,
          price: itemPrice,
          customizations: customizationsList,
          subtotal: subtotal,
        });

        // Create customizations if any
        if (item.customizations && item.customizations.length > 0) {
          const { error: customizationError } = await supabase
            .from("order_item_customizations")
            .insert(
              item.customizations.map((c) => ({
                order_item_id: orderItem.id,
                customization_name: c.customization_name,
                option_name: c.option_name,
                price_modifier: c.price_modifier,
              }))
            );

          if (customizationError) throw customizationError;
        }
      }

      const receiptData = {
        orderNumber: orderNumber,
        customerName: customerName || undefined,
        customerPhone: customerPhone || undefined,
        items: receiptItems,
        subtotal: cartTotal,
        tax: taxAmount,
        total: finalTotal,
        paymentMethod: '', // Will be set after payment
        timestamp: new Date(),
        storeName: storeName,
      };

      setOrderData({
        orderId: order.id,
        orderNumber: orderNumber,
        receiptData: receiptData,
      });

      setPaymentDialogOpen(true);
      
    } catch (error) {
      console.error("[v0] Error creating order:", error);
      alert("Failed to place order. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handlePaymentSuccess = () => {
    onClearCart();
    onClose();
    setPaymentDialogOpen(false);
    setCustomerName("");
    setCustomerPhone("");
  };

  const getItemPrice = (item: CartItem) => {
    let price = item.product.price;
    if (item.customizations) {
      price += item.customizations.reduce((sum, c) => sum + c.price_modifier, 0);
    }
    return price;
  };

  return (
    <>
      <Sheet open={open} onOpenChange={onClose}>
        <SheetContent className="w-full sm:max-w-lg flex flex-col">
          <SheetHeader>
            <SheetTitle className="flex items-center gap-2">
              <ShoppingCart className="h-5 w-5" />
              Your Cart ({cart.reduce((sum, item) => sum + item.quantity, 0)} items)
            </SheetTitle>
          </SheetHeader>

          {cart.length === 0 ? (
            <div className="flex-1 flex items-center justify-center">
              <div className="text-center">
                <ShoppingCart className="h-16 w-16 mx-auto mb-4 text-muted-foreground" />
                <p className="text-lg font-medium mb-2">Your cart is empty</p>
                <p className="text-muted-foreground">Add items to get started</p>
              </div>
            </div>
          ) : (
            <>
              <ScrollArea className="flex-1 -mx-6 px-6">
                <div className="space-y-4 py-4">
                  {cart.map((item, index) => (
                    <div key={index} className="space-y-2">
                      <div className="flex items-start gap-3">
                        <div className="flex-1">
                          <h4 className="font-semibold">{item.product.name}</h4>
                          {item.customizations && item.customizations.length > 0 && (
                            <div className="text-sm text-muted-foreground mt-1">
                              {item.customizations.map((c, i) => (
                                <div key={i}>
                                  {c.option_name}
                                  {c.price_modifier > 0 && ` (+$${c.price_modifier.toFixed(2)})`}
                                </div>
                              ))}
                            </div>
                          )}
                          <p className="text-sm font-medium mt-1">
                            ${getItemPrice(item).toFixed(2)} each
                          </p>
                        </div>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => onUpdateQuantity(index, 0)}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>

                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <Button
                            variant="outline"
                            size="icon"
                            className="h-8 w-8"
                            onClick={() =>
                              onUpdateQuantity(index, item.quantity - 1)
                            }
                          >
                            <Minus className="h-4 w-4" />
                          </Button>
                          <span className="w-12 text-center font-medium">
                            {item.quantity}
                          </span>
                          <Button
                            variant="outline"
                            size="icon"
                            className="h-8 w-8"
                            onClick={() =>
                              onUpdateQuantity(index, item.quantity + 1)
                            }
                          >
                            <Plus className="h-4 w-4" />
                          </Button>
                        </div>
                        <p className="font-semibold">
                          ${(getItemPrice(item) * item.quantity).toFixed(2)}
                        </p>
                      </div>
                      <Separator />
                    </div>
                  ))}
                </div>
              </ScrollArea>

              <div className="space-y-4 pt-4 border-t">
                {/* Customer Info */}
                <div className="space-y-3">
                  <div className="grid gap-2">
                    <Label htmlFor="name">Name (Optional)</Label>
                    <Input
                      id="name"
                      placeholder="Enter your name"
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                    />
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor="phone">Phone (Optional)</Label>
                    <Input
                      id="phone"
                      type="tel"
                      placeholder="Enter your phone"
                      value={customerPhone}
                      onChange={(e) => setCustomerPhone(e.target.value)}
                    />
                  </div>
                </div>

                {/* Order Summary */}
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span>Subtotal</span>
                    <span>${cartTotal.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span>Tax (5%)</span>
                    <span>${taxAmount.toFixed(2)}</span>
                  </div>
                  <Separator />
                  <div className="flex justify-between text-lg font-bold">
                    <span>Total</span>
                    <span>${finalTotal.toFixed(2)}</span>
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="space-y-2">
                  <Button
                    className="w-full"
                    size="lg"
                    onClick={handleCheckout}
                    disabled={loading}
                  >
                    {loading ? "Processing..." : "Proceed to Payment"}
                  </Button>
                  <Button
                    variant="outline"
                    className="w-full"
                    onClick={onClearCart}
                  >
                    Clear Cart
                  </Button>
                </div>
              </div>
            </>
          )}
        </SheetContent>
      </Sheet>

      {orderData && (
        <PaymentDialog
          open={paymentDialogOpen}
          onClose={() => setPaymentDialogOpen(false)}
          orderId={orderData.orderId}
          orderNumber={orderData.orderNumber}
          amount={finalTotal}
          customerName={customerName}
          customerPhone={customerPhone}
          onPaymentSuccess={handlePaymentSuccess}
          receiptData={{
            ...orderData.receiptData,
            paymentMethod: 'Razorpay',
          }}
        />
      )}
    </>
  );
}
