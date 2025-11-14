"use client";

import { useState, useEffect } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { createClient } from "@/lib/supabase/client";
import type { Product, Category } from "@/lib/types/database";

interface ProductDialogProps {
  open: boolean;
  onClose: () => void;
  vendorId: string;
  product: Product | null;
}

export function ProductDialog({
  open,
  onClose,
  vendorId,
  product,
}: ProductDialogProps) {
  const [categories, setCategories] = useState<Category[]>([]);
  const [formData, setFormData] = useState({
    name: "",
    description: "",
    price: "",
    category_id: "",
    is_veg: true,
    is_available: true,
    preparation_time: "10",
    image_url: "",
  });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (open) {
      fetchCategories();
      if (product) {
        setFormData({
          name: product.name,
          description: product.description || "",
          price: product.price.toString(),
          category_id: product.category_id,
          is_veg: product.is_veg,
          is_available: product.is_available,
          preparation_time: product.preparation_time.toString(),
          image_url: product.image_url || "",
        });
      } else {
        setFormData({
          name: "",
          description: "",
          price: "",
          category_id: "",
          is_veg: true,
          is_available: true,
          preparation_time: "10",
          image_url: "",
        });
      }
    }
  }, [open, product]);

  const fetchCategories = async () => {
    const supabase = createClient();
    const { data } = await supabase
      .from("categories")
      .select("*")
      .eq("vendor_id", vendorId)
      .eq("is_active", true);
    setCategories(data || []);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    const supabase = createClient();

    const productData = {
      vendor_id: vendorId,
      name: formData.name,
      description: formData.description,
      price: parseFloat(formData.price),
      category_id: formData.category_id,
      is_veg: formData.is_veg,
      is_available: formData.is_available,
      preparation_time: parseInt(formData.preparation_time),
      image_url: formData.image_url || `/placeholder.svg?height=400&width=400&query=${encodeURIComponent(formData.name)}`,
    };

    if (product) {
      await supabase
        .from("products")
        .update(productData)
        .eq("id", product.id);
    } else {
      await supabase.from("products").insert(productData);
    }

    setLoading(false);
    onClose();
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>
            {product ? "Edit Product" : "Add New Product"}
          </DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid gap-4">
            <div className="grid gap-2">
              <Label htmlFor="name">Product Name *</Label>
              <Input
                id="name"
                value={formData.name}
                onChange={(e) =>
                  setFormData({ ...formData, name: e.target.value })
                }
                required
              />
            </div>

            <div className="grid gap-2">
              <Label htmlFor="description">Description</Label>
              <Textarea
                id="description"
                value={formData.description}
                onChange={(e) =>
                  setFormData({ ...formData, description: e.target.value })
                }
                rows={3}
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="grid gap-2">
                <Label htmlFor="price">Price ($) *</Label>
                <Input
                  id="price"
                  type="number"
                  step="0.01"
                  value={formData.price}
                  onChange={(e) =>
                    setFormData({ ...formData, price: e.target.value })
                  }
                  required
                />
              </div>

              <div className="grid gap-2">
                <Label htmlFor="prep_time">Prep Time (mins) *</Label>
                <Input
                  id="prep_time"
                  type="number"
                  value={formData.preparation_time}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      preparation_time: e.target.value,
                    })
                  }
                  required
                />
              </div>
            </div>

            <div className="grid gap-2">
              <Label htmlFor="category">Category *</Label>
              <Select
                value={formData.category_id}
                onValueChange={(value) =>
                  setFormData({ ...formData, category_id: value })
                }
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select category" />
                </SelectTrigger>
                <SelectContent>
                  {categories.map((cat) => (
                    <SelectItem key={cat.id} value={cat.id}>
                      {cat.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="grid gap-2">
              <Label htmlFor="image_url">Image URL (optional)</Label>
              <Input
                id="image_url"
                type="url"
                value={formData.image_url}
                onChange={(e) =>
                  setFormData({ ...formData, image_url: e.target.value })
                }
                placeholder="Leave blank for auto-generated placeholder"
              />
            </div>

            <div className="flex items-center justify-between rounded-lg border p-4">
              <Label htmlFor="is_veg" className="cursor-pointer">
                Vegetarian
              </Label>
              <Switch
                id="is_veg"
                checked={formData.is_veg}
                onCheckedChange={(checked) =>
                  setFormData({ ...formData, is_veg: checked })
                }
              />
            </div>

            <div className="flex items-center justify-between rounded-lg border p-4">
              <Label htmlFor="is_available" className="cursor-pointer">
                Available for Order
              </Label>
              <Switch
                id="is_available"
                checked={formData.is_available}
                onCheckedChange={(checked) =>
                  setFormData({ ...formData, is_available: checked })
                }
              />
            </div>
          </div>

          <div className="flex justify-end gap-3">
            <Button type="button" variant="outline" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit" disabled={loading}>
              {loading ? "Saving..." : product ? "Update" : "Create"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
