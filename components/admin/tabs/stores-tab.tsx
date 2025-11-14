"use client";

import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { createClient } from "@/lib/supabase/client";
import type { Store } from "@/lib/types/database";
import { Plus, MapPin } from 'lucide-react';

interface StoresTabProps {
  vendorId: string;
}

export function StoresTab({ vendorId }: StoresTabProps) {
  const [stores, setStores] = useState<Store[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchStores = async () => {
    setLoading(true);
    const supabase = createClient();

    const { data } = await supabase
      .from("stores")
      .select("*")
      .eq("vendor_id", vendorId)
      .order("created_at", { ascending: false });

    setStores(data || []);
    setLoading(false);
  };

  useEffect(() => {
    fetchStores();
  }, [vendorId]);

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle>Stores</CardTitle>
        <Button>
          <Plus className="h-4 w-4 mr-2" />
          Add Store
        </Button>
      </CardHeader>
      <CardContent>
        {loading ? (
          <p className="text-center py-8 text-muted-foreground">Loading...</p>
        ) : stores.length === 0 ? (
          <p className="text-center py-8 text-muted-foreground">
            No stores yet. Add your first store!
          </p>
        ) : (
          <div className="grid gap-4 md:grid-cols-2">
            {stores.map((store) => (
              <div
                key={store.id}
                className="border rounded-lg p-6 space-y-3"
              >
                <div className="flex items-start justify-between">
                  <div>
                    <h3 className="font-semibold text-lg">{store.name}</h3>
                    <div className="flex items-center gap-2 mt-1 text-sm text-muted-foreground">
                      <MapPin className="h-4 w-4" />
                      {store.location}
                    </div>
                  </div>
                  <Badge variant={store.is_active ? "default" : "secondary"}>
                    {store.is_active ? "Active" : "Inactive"}
                  </Badge>
                </div>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
