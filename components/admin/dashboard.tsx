"use client";

import { useState } from "react";
import { User } from "@supabase/supabase-js";
import type { Profile, Vendor } from "@/lib/types/database";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { OverviewTab } from "./tabs/overview-tab";
import { ProductsTab } from "./tabs/products-tab";
import { OrdersTab } from "./tabs/orders-tab";
import { StoresTab } from "./tabs/stores-tab";
import { CategoriesTab } from "./tabs/categories-tab";
import { AdminHeader } from "./admin-header";

interface AdminDashboardProps {
  user: User;
  profile: Profile;
  vendors: Vendor[];
}

export function AdminDashboard({ user, profile, vendors }: AdminDashboardProps) {
  const [selectedVendor, setSelectedVendor] = useState<Vendor | null>(
    vendors[0] || null
  );

  return (
    <div className="min-h-screen bg-background">
      <AdminHeader
        profile={profile}
        vendors={vendors}
        selectedVendor={selectedVendor}
        onVendorChange={setSelectedVendor}
      />

      <main className="container mx-auto p-6 space-y-6">
        {!selectedVendor ? (
          <div className="text-center py-12">
            <h2 className="text-2xl font-semibold mb-4">No Vendor Found</h2>
            <p className="text-muted-foreground">
              Please create a vendor to get started.
            </p>
          </div>
        ) : (
          <Tabs defaultValue="overview" className="space-y-6">
            <TabsList>
              <TabsTrigger value="overview">Overview</TabsTrigger>
              <TabsTrigger value="orders">Orders</TabsTrigger>
              <TabsTrigger value="products">Products</TabsTrigger>
              <TabsTrigger value="categories">Categories</TabsTrigger>
              <TabsTrigger value="stores">Stores</TabsTrigger>
            </TabsList>

            <TabsContent value="overview">
              <OverviewTab vendorId={selectedVendor.id} />
            </TabsContent>

            <TabsContent value="orders">
              <OrdersTab vendorId={selectedVendor.id} />
            </TabsContent>

            <TabsContent value="products">
              <ProductsTab vendorId={selectedVendor.id} />
            </TabsContent>

            <TabsContent value="categories">
              <CategoriesTab vendorId={selectedVendor.id} />
            </TabsContent>

            <TabsContent value="stores">
              <StoresTab vendorId={selectedVendor.id} />
            </TabsContent>
          </Tabs>
        )}
      </main>
    </div>
  );
}
