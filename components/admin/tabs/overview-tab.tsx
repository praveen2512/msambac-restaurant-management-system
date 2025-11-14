"use client";

import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { createClient } from "@/lib/supabase/client";
import { ShoppingCart, DollarSign, Package, TrendingUp } from 'lucide-react';

interface OverviewTabProps {
  vendorId: string;
}

export function OverviewTab({ vendorId }: OverviewTabProps) {
  const [stats, setStats] = useState({
    todayOrders: 0,
    todayRevenue: 0,
    activeProducts: 0,
    pendingOrders: 0,
  });

  useEffect(() => {
    const fetchStats = async () => {
      const supabase = createClient();

      // Get stores for this vendor
      const { data: stores } = await supabase
        .from("stores")
        .select("id")
        .eq("vendor_id", vendorId);

      if (!stores) return;

      const storeIds = stores.map((s) => s.id);

      // Today's date range
      const today = new Date();
      today.setHours(0, 0, 0, 0);

      // Get today's orders
      const { data: todayOrders } = await supabase
        .from("orders")
        .select("total_amount, status")
        .in("store_id", storeIds)
        .gte("created_at", today.toISOString());

      // Get active products
      const { count: activeProducts } = await supabase
        .from("products")
        .select("*", { count: "exact", head: true })
        .eq("vendor_id", vendorId)
        .eq("is_available", true);

      // Get pending orders
      const { count: pendingOrders } = await supabase
        .from("orders")
        .select("*", { count: "exact", head: true })
        .in("store_id", storeIds)
        .in("status", ["pending", "confirmed", "preparing"]);

      setStats({
        todayOrders: todayOrders?.length || 0,
        todayRevenue: todayOrders?.reduce((sum, o) => sum + Number(o.total_amount), 0) || 0,
        activeProducts: activeProducts || 0,
        pendingOrders: pendingOrders || 0,
      });
    };

    fetchStats();
  }, [vendorId]);

  return (
    <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
      <Card>
        <CardHeader className="flex flex-row items-center justify-between pb-2">
          <CardTitle className="text-sm font-medium">Today's Orders</CardTitle>
          <ShoppingCart className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">{stats.todayOrders}</div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between pb-2">
          <CardTitle className="text-sm font-medium">Today's Revenue</CardTitle>
          <DollarSign className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">${stats.todayRevenue.toFixed(2)}</div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between pb-2">
          <CardTitle className="text-sm font-medium">Active Products</CardTitle>
          <Package className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">{stats.activeProducts}</div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between pb-2">
          <CardTitle className="text-sm font-medium">Pending Orders</CardTitle>
          <TrendingUp className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">{stats.pendingOrders}</div>
        </CardContent>
      </Card>
    </div>
  );
}
