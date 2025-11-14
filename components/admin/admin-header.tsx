"use client";

import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Store, LogOut } from 'lucide-react';
import type { Profile, Vendor } from "@/lib/types/database";
import { createClient } from "@/lib/supabase/client";
import { useRouter } from 'next/navigation';

interface AdminHeaderProps {
  profile: Profile;
  vendors: Vendor[];
  selectedVendor: Vendor | null;
  onVendorChange: (vendor: Vendor) => void;
}

export function AdminHeader({
  profile,
  vendors,
  selectedVendor,
  onVendorChange,
}: AdminHeaderProps) {
  const router = useRouter();

  const handleSignOut = async () => {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.push("/auth/login");
  };

  return (
    <header className="border-b bg-card">
      <div className="container mx-auto flex h-16 items-center justify-between px-6">
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2">
            <Store className="h-6 w-6 text-primary" />
            <h1 className="text-xl font-bold">Admin Dashboard</h1>
          </div>

          {vendors.length > 0 && (
            <Select
              value={selectedVendor?.id}
              onValueChange={(value) => {
                const vendor = vendors.find((v) => v.id === value);
                if (vendor) onVendorChange(vendor);
              }}
            >
              <SelectTrigger className="w-[200px]">
                <SelectValue placeholder="Select vendor" />
              </SelectTrigger>
              <SelectContent>
                {vendors.map((vendor) => (
                  <SelectItem key={vendor.id} value={vendor.id}>
                    {vendor.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          )}
        </div>

        <div className="flex items-center gap-4">
          <div className="text-sm">
            <p className="font-medium">{profile.full_name}</p>
            <p className="text-muted-foreground capitalize">{profile.role.replace('_', ' ')}</p>
          </div>
          <Button variant="ghost" size="icon" onClick={handleSignOut}>
            <LogOut className="h-5 w-5" />
          </Button>
        </div>
      </div>
    </header>
  );
}
