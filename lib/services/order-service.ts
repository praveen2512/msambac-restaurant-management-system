import { createClient } from "@/lib/supabase/server";
import type { Order, OrderItem } from "@/lib/types/database";

export async function getNextOrderNumber(storeId: string): Promise<number> {
  const supabase = await createClient();
  
  const { data, error } = await supabase
    .from("orders")
    .select("order_number")
    .eq("store_id", storeId)
    .order("order_number", { ascending: false })
    .limit(1)
    .single();

  if (error && error.code !== "PGRST116") {
    throw error;
  }

  return (data?.order_number || 0) + 1;
}

export async function createOrder(
  storeId: string,
  kioskId: string | null,
  items: Array<{
    product_id: string;
    product_name: string;
    product_price: number;
    quantity: number;
    customizations?: Array<{
      customization_name: string;
      option_name: string;
      price_modifier: number;
    }>;
  }>,
  customerName?: string,
  customerPhone?: string
) {
  const supabase = await createClient();

  // Calculate totals
  let totalAmount = 0;
  const itemsWithSubtotal = items.map((item) => {
    let itemPrice = item.product_price;
    if (item.customizations) {
      itemPrice += item.customizations.reduce(
        (sum, c) => sum + c.price_modifier,
        0
      );
    }
    const subtotal = itemPrice * item.quantity;
    totalAmount += subtotal;
    return { ...item, subtotal };
  });

  const taxAmount = totalAmount * 0.05; // 5% tax
  totalAmount += taxAmount;

  // Get order number
  const orderNumber = await getNextOrderNumber(storeId);

  // Create order
  const { data: order, error: orderError } = await supabase
    .from("orders")
    .insert({
      store_id: storeId,
      kiosk_id: kioskId,
      order_number: orderNumber,
      customer_name: customerName,
      customer_phone: customerPhone,
      total_amount: totalAmount,
      tax_amount: taxAmount,
      status: "pending",
      payment_status: "pending",
    })
    .select()
    .single();

  if (orderError) throw orderError;

  // Create order items
  for (const item of itemsWithSubtotal) {
    const { data: orderItem, error: itemError } = await supabase
      .from("order_items")
      .insert({
        order_id: order.id,
        product_id: item.product_id,
        product_name: item.product_name,
        product_price: item.product_price,
        quantity: item.quantity,
        subtotal: item.subtotal,
      })
      .select()
      .single();

    if (itemError) throw itemError;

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

  return order;
}

export async function updateOrderStatus(
  orderId: string,
  status: Order["status"]
) {
  const supabase = await createClient();

  const updates: Partial<Order> = { status };

  if (status === "completed") {
    updates.completed_at = new Date().toISOString();
  } else if (status === "cancelled") {
    updates.cancelled_at = new Date().toISOString();
  }

  const { data, error } = await supabase
    .from("orders")
    .update(updates)
    .eq("id", orderId)
    .select()
    .single();

  if (error) throw error;
  return data;
}
