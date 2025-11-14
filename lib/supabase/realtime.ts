import { createClient } from "@/lib/supabase/client";
import type { RealtimeChannel } from "@supabase/supabase-js";

export function subscribeToOrders(
  storeId: string,
  onOrderUpdate: () => void
): RealtimeChannel {
  const supabase = createClient();

  // Subscribe to order changes for this store
  const channel = supabase
    .channel(`orders:store_id=eq.${storeId}`)
    .on(
      "postgres_changes",
      {
        event: "*",
        schema: "public",
        table: "orders",
        filter: `store_id=eq.${storeId}`,
      },
      (payload) => {
        console.log("[v0] Order change detected:", payload);
        onOrderUpdate();
      }
    )
    .subscribe();

  return channel;
}

export function subscribeToOrderItems(
  orderId: string,
  onItemUpdate: () => void
): RealtimeChannel {
  const supabase = createClient();

  const channel = supabase
    .channel(`order_items:order_id=eq.${orderId}`)
    .on(
      "postgres_changes",
      {
        event: "*",
        schema: "public",
        table: "order_items",
        filter: `order_id=eq.${orderId}`,
      },
      (payload) => {
        console.log("[v0] Order item change detected:", payload);
        onItemUpdate();
      }
    )
    .subscribe();

  return channel;
}
