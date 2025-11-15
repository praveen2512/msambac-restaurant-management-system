"use client";

import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Leaf, Plus } from 'lucide-react';
import type { Product } from "@/lib/types/database";
import Image from "next/image";

interface ProductGridProps {
  products: Product[];
  onSelectProduct: (product: Product) => void;
}

export function ProductGrid({ products, onSelectProduct }: ProductGridProps) {
  if (products.length === 0) {
    return (
      <div className="text-center py-12">
        <p className="text-muted-foreground text-lg">
          No products available in this category
        </p>
      </div>
    );
  }

  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
      {products.map((product) => (
        <Card
          key={product.id}
          className="overflow-hidden hover:shadow-lg transition-shadow cursor-pointer"
          onClick={() => onSelectProduct(product)}
        >
          <div className="relative h-40 sm:h-48 bg-muted">
            <Image
              src={product.image_url || "/placeholder.svg?height=200&width=300&query=delicious food dish"}
              alt={product.name}
              fill
              className="object-cover"
            />
            {product.is_veg && (
              <div className="absolute top-2 right-2 sm:top-3 sm:right-3 bg-white rounded-full p-1.5 shadow-md">
                <Leaf className="h-4 w-4 sm:h-5 sm:w-5 text-green-600" />
              </div>
            )}
          </div>

          <CardContent className="p-3 sm:p-4 space-y-2 sm:space-y-3">
            <div className="space-y-1">
              <h3 className="font-semibold text-base sm:text-lg leading-tight line-clamp-2">
                {product.name}
              </h3>
              {product.description && (
                <p className="text-xs sm:text-sm text-muted-foreground line-clamp-2">
                  {product.description}
                </p>
              )}
            </div>

            <div className="flex items-center justify-between">
              <p className="text-xl sm:text-2xl font-bold">
                ${Number(product.price).toFixed(2)}
              </p>
              <Button size="sm" className="h-9 sm:h-10">
                <Plus className="h-4 w-4 mr-1" />
                Add
              </Button>
            </div>

            <div className="text-xs text-muted-foreground">
              Ready in {product.preparation_time} mins
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
