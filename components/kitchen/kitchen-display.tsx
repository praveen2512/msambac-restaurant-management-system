"use client";

import { useState, useEffect } from "react";
import { createClient } from "@/lib/supabase/client";
import { subscribeToOrders } from "@/lib/supabase/realtime";
import type { Order, OrderItem, OrderItemCustomization } from "@/lib/types/database";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ArrowLeft, RefreshCw, Bell } from 'lucide-react';
import { OrderCard } from "./order-card";

interface OrderWithItems extends Order {
  items: (OrderItem & { customizations: OrderItemCustomization[] })[];
}

interface KitchenDisplayProps {
  store: any;
  onBack: () => void;
}

export function KitchenDisplay({ store, onBack }: KitchenDisplayProps) {
  const [orders, setOrders] = useState<OrderWithItems[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<"new" | "preparing" | "ready">("new");

  useEffect(() => {
    fetchOrders();

    const channel = subscribeToOrders(store.id, () => {
      console.log("[v0] Real-time update received, fetching orders");
      fetchOrders();
    });

    return () => {
      channel.unsubscribe();
    };
  }, [store.id]);

  const fetchOrders = async () => {
    const supabase = createClient();

    // Fetch orders for this store
    const { data: ordersData } = await supabase
      .from("orders")
      .select("*")
      .eq("store_id", store.id)
      .in("status", ["pending", "confirmed", "preparing", "ready"])
      .order("created_at", { ascending: true });

    if (!ordersData) {
      setLoading(false);
      return;
    }

    // Fetch order items for each order
    const ordersWithItems = await Promise.all(
      ordersData.map(async (order) => {
        const { data: items } = await supabase
          .from("order_items")
          .select("*")
          .eq("order_id", order.id);

        if (!items) return { ...order, items: [] };

        // Fetch customizations for each item
        const itemsWithCustomizations = await Promise.all(
          items.map(async (item) => {
            const { data: customizations } = await supabase
              .from("order_item_customizations")
              .select("*")
              .eq("order_item_id", item.id);

            return { ...item, customizations: customizations || [] };
          })
        );

        return { ...order, items: itemsWithCustomizations };
      })
    );

    setOrders(ordersWithItems);
    setLoading(false);
  };

  const updateOrderStatus = async (orderId: string, newStatus: Order["status"]) => {
    const supabase = createClient();

    const updates: Partial<Order> = { status: newStatus };

    if (newStatus === "ready") {
      updates.estimated_ready_time = new Date().toISOString();
    } else if (newStatus === "completed") {
      updates.completed_at = new Date().toISOString();
    }

    await supabase.from("orders").update(updates).eq("id", orderId);

    fetchOrders();
  };

  const newOrders = orders.filter((o) => o.status === "pending" || o.status === "confirmed");
  const preparingOrders = orders.filter((o) => o.status === "preparing");
  const readyOrders = orders.filter((o) => o.status === "ready");

  return (
    <div className="min-h-screen bg-background flex flex-col">
      {/* Header */}
      <header className="border-b bg-gradient-to-r from-blue-600 to-indigo-600 text-white sticky top-0 z-10 shadow-lg">
        <div className="container mx-auto flex h-20 items-center justify-between px-6">
          <div className="flex items-center gap-4">
            <Button
              variant="ghost"
              size="icon"
              onClick={onBack}
              className="text-white hover:bg-white/20"
            >
              <ArrowLeft className="h-6 w-6" />
            </Button>
            <div>
              <h1 className="text-2xl font-bold">{store.vendors.name}</h1>
              <p className="text-sm text-white/90">{store.name} - Kitchen Display</p>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <div className="flex items-center gap-3">
              <div className="text-right">
                <div className="text-sm text-white/90">Active Orders</div>
                <div className="text-2xl font-bold">{orders.length}</div>
              </div>
              {newOrders.length > 0 && (
                <div className="relative">
                  <Bell className="h-8 w-8 animate-pulse" />
                  <Badge className="absolute -top-2 -right-2 bg-destructive text-destructive-foreground">
                    {newOrders.length}
                  </Badge>
                </div>
              )}
            </div>
            <Button
              variant="secondary"
              size="icon"
              onClick={fetchOrders}
              disabled={loading}
            >
              <RefreshCw className={`h-5 w-5 ${loading ? "animate-spin" : ""}`} />
            </Button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 container mx-auto p-6">
        <Tabs value={activeTab} onValueChange={(v: any) => setActiveTab(v)} className="space-y-6">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="new" className="relative">
              New Orders
              {newOrders.length > 0 && (
                <Badge className="ml-2 bg-yellow-500 text-yellow-900">
                  {newOrders.length}
                </Badge>
              )}
            </TabsTrigger>
            <TabsTrigger value="preparing" className="relative">
              Preparing
              {preparingOrders.length > 0 && (
                <Badge className="ml-2 bg-blue-500 text-white">
                  {preparingOrders.length}
                </Badge>
              )}
            </TabsTrigger>
            <TabsTrigger value="ready" className="relative">
              Ready
              {readyOrders.length > 0 && (
                <Badge className="ml-2 bg-green-500 text-white">
                  {readyOrders.length}
                </Badge>
              )}
            </TabsTrigger>
          </TabsList>

          <TabsContent value="new" className="space-y-4">
            {newOrders.length === 0 ? (
              <div className="text-center py-12 text-muted-foreground">
                <p className="text-lg">No new orders</p>
              </div>
            ) : (
              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {newOrders.map((order) => (
                  <OrderCard
                    key={order.id}
                    order={order}
                    onUpdateStatus={updateOrderStatus}
                    variant="new"
                  />
                ))}
              </div>
            )}
          </TabsContent>

          <TabsContent value="preparing" className="space-y-4">
            {preparingOrders.length === 0 ? (
              <div className="text-center py-12 text-muted-foreground">
                <p className="text-lg">No orders being prepared</p>
              </div>
            ) : (
              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {preparingOrders.map((order) => (
                  <OrderCard
                    key={order.id}
                    order={order}
                    onUpdateStatus={updateOrderStatus}
                    variant="preparing"
                  />
                ))}
              </div>
            )}
          </TabsContent>

          <TabsContent value="ready" className="space-y-4">
            {readyOrders.length === 0 ? (
              <div className="text-center py-12 text-muted-foreground">
                <p className="text-lg">No orders ready for pickup</p>
              </div>
            ) : (
              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {readyOrders.map((order) => (
                  <OrderCard
                    key={order.id}
                    order={order}
                    onUpdateStatus={updateOrderStatus}
                    variant="ready"
                  />
                ))}
              </div>
            )}
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );
}
