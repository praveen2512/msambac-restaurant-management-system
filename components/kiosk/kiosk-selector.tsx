"use client";

import { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Store, MapPin } from 'lucide-react';
import { KioskOrdering } from "./kiosk-ordering";

interface KioskSelectorProps {
  stores: any[];
}

export function KioskSelector({ stores }: KioskSelectorProps) {
  const [selectedStore, setSelectedStore] = useState<any>(null);

  if (selectedStore) {
    return <KioskOrdering store={selectedStore} onBack={() => setSelectedStore(null)} />;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 via-white to-amber-50 p-6">
      <div className="container mx-auto max-w-4xl">
        <div className="text-center mb-12 pt-12">
          <h1 className="text-5xl font-bold mb-4 text-balance">
            Welcome to Self-Service Kiosk
          </h1>
          <p className="text-xl text-muted-foreground">
            Select your location to start ordering
          </p>
        </div>

        <div className="grid gap-6 md:grid-cols-2">
          {stores.map((store) => (
            <Card
              key={store.id}
              className="hover:shadow-xl transition-all cursor-pointer border-2 hover:border-primary"
              onClick={() => setSelectedStore(store)}
            >
              <CardContent className="p-8">
                <div className="space-y-4">
                  <div className="flex items-center gap-3">
                    <div className="rounded-full bg-primary/10 p-3">
                      <Store className="h-8 w-8 text-primary" />
                    </div>
                    <div>
                      <h3 className="text-2xl font-bold">{store.vendors.name}</h3>
                      <p className="text-lg font-medium text-muted-foreground">
                        {store.name}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 text-muted-foreground">
                    <MapPin className="h-5 w-5" />
                    <span>{store.location}</span>
                  </div>
                  <Button className="w-full" size="lg">
                    Start Ordering
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
}
