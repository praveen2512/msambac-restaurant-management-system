"use client";

import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { createClient } from "@/lib/supabase/client";
import type { Product } from "@/lib/types/database";
import { Plus, Edit, Leaf } from 'lucide-react';
import { ProductDialog } from "../dialogs/product-dialog";
import Image from "next/image";

interface ProductsTabProps {
  vendorId: string;
}

export function ProductsTab({ vendorId }: ProductsTabProps) {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [isDialogOpen, setIsDialogOpen] = useState(false);

  const fetchProducts = async () => {
    setLoading(true);
    const supabase = createClient();

    const { data } = await supabase
      .from("products")
      .select("*")
      .eq("vendor_id", vendorId)
      .order("created_at", { ascending: false });

    setProducts(data || []);
    setLoading(false);
  };

  useEffect(() => {
    fetchProducts();
  }, [vendorId]);

  const handleAddProduct = () => {
    setSelectedProduct(null);
    setIsDialogOpen(true);
  };

  const handleEditProduct = (product: Product) => {
    setSelectedProduct(product);
    setIsDialogOpen(true);
  };

  const handleDialogClose = () => {
    setIsDialogOpen(false);
    setSelectedProduct(null);
    fetchProducts();
  };

  return (
    <>
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle>Products</CardTitle>
          <Button onClick={handleAddProduct}>
            <Plus className="h-4 w-4 mr-2" />
            Add Product
          </Button>
        </CardHeader>
        <CardContent>
          {loading ? (
            <p className="text-center py-8 text-muted-foreground">Loading...</p>
          ) : products.length === 0 ? (
            <p className="text-center py-8 text-muted-foreground">
              No products yet. Add your first product!
            </p>
          ) : (
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {products.map((product) => (
                <div
                  key={product.id}
                  className="border rounded-lg overflow-hidden hover:shadow-lg transition-shadow"
                >
                  <div className="relative h-48 bg-muted">
                    <Image
                      src={product.image_url || "/placeholder.svg?height=200&width=300"}
                      alt={product.name}
                      fill
                      className="object-cover"
                    />
                    {product.is_veg && (
                      <div className="absolute top-2 right-2 bg-white rounded-full p-1">
                        <Leaf className="h-4 w-4 text-green-600" />
                      </div>
                    )}
                  </div>
                  <div className="p-4 space-y-3">
                    <div>
                      <h3 className="font-semibold">{product.name}</h3>
                      <p className="text-sm text-muted-foreground line-clamp-2">
                        {product.description}
                      </p>
                    </div>
                    <div className="flex items-center justify-between">
                      <p className="text-lg font-bold">
                        ${Number(product.price).toFixed(2)}
                      </p>
                      <Badge
                        variant={product.is_available ? "default" : "secondary"}
                      >
                        {product.is_available ? "Available" : "Unavailable"}
                      </Badge>
                    </div>
                    <Button
                      variant="outline"
                      className="w-full"
                      onClick={() => handleEditProduct(product)}
                    >
                      <Edit className="h-4 w-4 mr-2" />
                      Edit
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      <ProductDialog
        open={isDialogOpen}
        onClose={handleDialogClose}
        vendorId={vendorId}
        product={selectedProduct}
      />
    </>
  );
}
