"use client";

import { ScrollArea } from "@/components/ui/scroll-area";
import { cn } from "@/lib/utils";
import type { Category } from "@/lib/types/database";
import Image from "next/image";

interface CategoryListProps {
  categories: Category[];
  selectedCategory: Category | null;
  onSelectCategory: (category: Category) => void;
}

export function CategoryList({
  categories,
  selectedCategory,
  onSelectCategory,
}: CategoryListProps) {
  return (
    <ScrollArea className="h-full">
      <div className="p-2 lg:p-4 space-y-0 lg:space-y-2">
        {/* Mobile: Horizontal scroll */}
        <div className="flex lg:hidden gap-2 overflow-x-auto pb-2">
          {categories.map((category) => (
            <button
              key={category.id}
              onClick={() => onSelectCategory(category)}
              className={cn(
                "flex-shrink-0 px-4 py-3 rounded-lg transition-all hover:bg-accent whitespace-nowrap",
                selectedCategory?.id === category.id
                  ? "bg-primary text-primary-foreground hover:bg-primary/90"
                  : "bg-card border"
              )}
            >
              <div className="flex items-center gap-2">
                {category.image_url && (
                  <div className="relative h-8 w-8 flex-shrink-0 rounded-md overflow-hidden">
                    <Image
                      src={category.image_url || "/placeholder.svg"}
                      alt={category.name}
                      fill
                      className="object-cover"
                    />
                  </div>
                )}
                <p className="font-semibold text-sm">{category.name}</p>
              </div>
            </button>
          ))}
        </div>

        {/* Desktop: Vertical list */}
        <div className="hidden lg:block space-y-2">
          {categories.map((category) => (
            <button
              key={category.id}
              onClick={() => onSelectCategory(category)}
              className={cn(
                "w-full text-left p-4 rounded-lg transition-all hover:bg-accent",
                selectedCategory?.id === category.id
                  ? "bg-primary text-primary-foreground hover:bg-primary/90"
                  : "bg-card"
              )}
            >
              <div className="flex items-center gap-3">
                {category.image_url && (
                  <div className="relative h-12 w-12 flex-shrink-0 rounded-md overflow-hidden">
                    <Image
                      src={category.image_url || "/placeholder.svg"}
                      alt={category.name}
                      fill
                      className="object-cover"
                    />
                  </div>
                )}
                <div className="flex-1 min-w-0">
                  <p className="font-semibold truncate">{category.name}</p>
                </div>
              </div>
            </button>
          ))}
        </div>
      </div>
    </ScrollArea>
  );
}
