"use client";

import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Clock, User, Phone } from 'lucide-react';
import type { Order, OrderItem, OrderItemCustomization } from "@/lib/types/database";
import { formatDistanceToNow } from "date-fns";

interface OrderWithItems extends Order {
  items: (OrderItem & { customizations: OrderItemCustomization[] })[];
}

interface OrderCardProps {
  order: OrderWithItems;
  onUpdateStatus: (orderId: string, status: Order["status"]) => void;
  variant: "new" | "preparing" | "ready";
}

const variantStyles = {
  new: {
    border: "border-yellow-500",
    bg: "bg-yellow-50 dark:bg-yellow-950/20",
    badge: "bg-yellow-500 text-yellow-900 dark:text-yellow-100",
  },
  preparing: {
    border: "border-blue-500",
    bg: "bg-blue-50 dark:bg-blue-950/20",
    badge: "bg-blue-500 text-white",
  },
  ready: {
    border: "border-green-500",
    bg: "bg-green-50 dark:bg-green-950/20",
    badge: "bg-green-500 text-white",
  },
};

export function OrderCard({ order, onUpdateStatus, variant }: OrderCardProps) {
  const styles = variantStyles[variant];

  const getActionButton = () => {
    if (variant === "new") {
      return (
        <Button
          className="w-full"
          onClick={() => onUpdateStatus(order.id, "preparing")}
        >
          Start Preparing
        </Button>
      );
    }
    if (variant === "preparing") {
      return (
        <Button
          className="w-full bg-green-600 hover:bg-green-700"
          onClick={() => onUpdateStatus(order.id, "ready")}
        >
          Mark as Ready
        </Button>
      );
    }
    return (
      <Button
        className="w-full"
        variant="outline"
        onClick={() => onUpdateStatus(order.id, "completed")}
      >
        Complete Order
      </Button>
    );
  };

  return (
    <Card className={`${styles.border} ${styles.bg} border-2 shadow-lg`}>
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between">
          <div>
            <div className="text-3xl font-bold mb-1">#{order.order_number}</div>
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <Clock className="h-4 w-4" />
              <span>{formatDistanceToNow(new Date(order.created_at), { addSuffix: true })}</span>
            </div>
          </div>
          <Badge className={styles.badge}>
            {variant === "new" && "NEW"}
            {variant === "preparing" && "PREPARING"}
            {variant === "ready" && "READY"}
          </Badge>
        </div>

        {order.customer_name && (
          <div className="mt-3 space-y-1">
            <div className="flex items-center gap-2 text-sm">
              <User className="h-4 w-4" />
              <span className="font-medium">{order.customer_name}</span>
            </div>
            {order.customer_phone && (
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <Phone className="h-4 w-4" />
                <span>{order.customer_phone}</span>
              </div>
            )}
          </div>
        )}
      </CardHeader>

      <Separator />

      <CardContent className="pt-4 pb-3">
        <div className="space-y-3">
          {order.items.map((item) => (
            <div key={item.id} className="space-y-1">
              <div className="flex items-start justify-between gap-2">
                <div className="flex-1">
                  <div className="font-semibold">
                    {item.quantity}x {item.product_name}
                  </div>
                  {item.customizations.length > 0 && (
                    <div className="text-sm text-muted-foreground mt-1 space-y-0.5">
                      {item.customizations.map((c, i) => (
                        <div key={i}>• {c.option_name}</div>
                      ))}
                    </div>
                  )}
                  {item.special_instructions && (
                    <div className="text-sm text-destructive mt-1 font-medium">
                      Note: {item.special_instructions}
                    </div>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>

        {order.special_instructions && (
          <div className="mt-4 p-3 bg-destructive/10 rounded-md">
            <p className="text-sm font-medium text-destructive">
              Order Note: {order.special_instructions}
            </p>
          </div>
        )}
      </CardContent>

      <Separator />

      <CardFooter className="pt-4">{getActionButton()}</CardFooter>
    </Card>
  );
}
