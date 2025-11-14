"use client";

import { useState, useEffect } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Checkbox } from "@/components/ui/checkbox";
import { Badge } from "@/components/ui/badge";
import { Leaf, Clock } from 'lucide-react';
import { createClient } from "@/lib/supabase/client";
import type { Product, ProductCustomization, CustomizationOption } from "@/lib/types/database";
import Image from "next/image";

interface ProductDialogProps {
  product: Product;
  onClose: () => void;
  onAddToCart: (
    product: Product,
    customizations?: Array<{
      customization_name: string;
      option_name: string;
      price_modifier: number;
    }>
  ) => void;
}

export function ProductDialog({
  product,
  onClose,
  onAddToCart,
}: ProductDialogProps) {
  const [customizations, setCustomizations] = useState<
    (ProductCustomization & { options: CustomizationOption[] })[]
  >([]);
  const [selections, setSelections] = useState<Record<string, string[]>>({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchCustomizations();
  }, [product.id]);

  const fetchCustomizations = async () => {
    const supabase = createClient();

    const { data: customizationData } = await supabase
      .from("product_customizations")
      .select("*")
      .eq("product_id", product.id);

    if (!customizationData || customizationData.length === 0) {
      setLoading(false);
      return;
    }

    const customizationsWithOptions = await Promise.all(
      customizationData.map(async (customization) => {
        const { data: options } = await supabase
          .from("customization_options")
          .select("*")
          .eq("customization_id", customization.id);

        return { ...customization, options: options || [] };
      })
    );

    setCustomizations(customizationsWithOptions);
    setLoading(false);
  };

  const handleSingleSelect = (customizationId: string, optionId: string) => {
    setSelections((prev) => ({
      ...prev,
      [customizationId]: [optionId],
    }));
  };

  const handleMultiSelect = (customizationId: string, optionId: string, checked: boolean) => {
    setSelections((prev) => {
      const current = prev[customizationId] || [];
      if (checked) {
        return { ...prev, [customizationId]: [...current, optionId] };
      } else {
        return {
          ...prev,
          [customizationId]: current.filter((id) => id !== optionId),
        };
      }
    });
  };

  const calculateTotal = () => {
    let total = product.price;

    customizations.forEach((customization) => {
      const selected = selections[customization.id] || [];
      selected.forEach((optionId) => {
        const option = customization.options.find((o) => o.id === optionId);
        if (option) {
          total += option.price_modifier;
        }
      });
    });

    return total;
  };

  const handleAddToCart = () => {
    const selectedCustomizations: Array<{
      customization_name: string;
      option_name: string;
      price_modifier: number;
    }> = [];

    customizations.forEach((customization) => {
      const selected = selections[customization.id] || [];
      selected.forEach((optionId) => {
        const option = customization.options.find((o) => o.id === optionId);
        if (option) {
          selectedCustomizations.push({
            customization_name: customization.name,
            option_name: option.name,
            price_modifier: option.price_modifier,
          });
        }
      });
    });

    onAddToCart(
      product,
      selectedCustomizations.length > 0 ? selectedCustomizations : undefined
    );
  };

  const canAddToCart = () => {
    return customizations.every((customization) => {
      if (!customization.is_required) return true;
      const selected = selections[customization.id] || [];
      return selected.length > 0;
    });
  };

  return (
    <Dialog open={true} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="sr-only">{product.name}</DialogTitle>
        </DialogHeader>

        <div className="space-y-6">
          {/* Product Image */}
          <div className="relative h-64 rounded-lg overflow-hidden bg-muted">
            <Image
              src={product.image_url || "/placeholder.svg?height=300&width=500"}
              alt={product.name}
              fill
              className="object-cover"
            />
            {product.is_veg && (
              <div className="absolute top-4 right-4 bg-white rounded-full p-2 shadow-md">
                <Leaf className="h-6 w-6 text-green-600" />
              </div>
            )}
          </div>

          {/* Product Info */}
          <div className="space-y-2">
            <h2 className="text-3xl font-bold">{product.name}</h2>
            {product.description && (
              <p className="text-muted-foreground">{product.description}</p>
            )}
            <div className="flex items-center gap-4 text-sm text-muted-foreground">
              <div className="flex items-center gap-1">
                <Clock className="h-4 w-4" />
                <span>{product.preparation_time} mins</span>
              </div>
              <span className="text-2xl font-bold text-foreground">
                ${Number(product.price).toFixed(2)}
              </span>
            </div>
          </div>

          {/* Customizations */}
          {!loading && customizations.length > 0 && (
            <div className="space-y-6">
              {customizations.map((customization) => (
                <div key={customization.id} className="space-y-3">
                  <div className="flex items-center gap-2">
                    <Label className="text-lg font-semibold">
                      {customization.name}
                    </Label>
                    {customization.is_required && (
                      <Badge variant="destructive" className="text-xs">
                        Required
                      </Badge>
                    )}
                  </div>

                  {customization.type === "single_select" ? (
                    <RadioGroup
                      value={selections[customization.id]?.[0] || ""}
                      onValueChange={(value) =>
                        handleSingleSelect(customization.id, value)
                      }
                    >
                      {customization.options.map((option) => (
                        <div
                          key={option.id}
                          className="flex items-center justify-between p-3 border rounded-lg"
                        >
                          <div className="flex items-center gap-3">
                            <RadioGroupItem value={option.id} id={option.id} />
                            <Label htmlFor={option.id} className="cursor-pointer">
                              {option.name}
                            </Label>
                          </div>
                          {option.price_modifier > 0 && (
                            <span className="text-sm font-medium">
                              +${option.price_modifier.toFixed(2)}
                            </span>
                          )}
                        </div>
                      ))}
                    </RadioGroup>
                  ) : (
                    <div className="space-y-2">
                      {customization.options.map((option) => (
                        <div
                          key={option.id}
                          className="flex items-center justify-between p-3 border rounded-lg"
                        >
                          <div className="flex items-center gap-3">
                            <Checkbox
                              id={option.id}
                              checked={(
                                selections[customization.id] || []
                              ).includes(option.id)}
                              onCheckedChange={(checked) =>
                                handleMultiSelect(
                                  customization.id,
                                  option.id,
                                  checked as boolean
                                )
                              }
                            />
                            <Label htmlFor={option.id} className="cursor-pointer">
                              {option.name}
                            </Label>
                          </div>
                          {option.price_modifier > 0 && (
                            <span className="text-sm font-medium">
                              +${option.price_modifier.toFixed(2)}
                            </span>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}

          {/* Add to Cart Button */}
          <div className="flex items-center justify-between pt-4 border-t">
            <div className="text-2xl font-bold">
              Total: ${calculateTotal().toFixed(2)}
            </div>
            <Button
              size="lg"
              onClick={handleAddToCart}
              disabled={!canAddToCart()}
            >
              Add to Cart
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
