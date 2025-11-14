import { redirect } from 'next/navigation';
import { createClient } from "@/lib/supabase/server";
import { KioskSelector } from "@/components/kiosk/kiosk-selector";

export default async function KioskPage() {
  const supabase = await createClient();

  // Get all active stores
  const { data: stores } = await supabase
    .from("stores")
    .select("*, vendors(*)")
    .eq("is_active", true);

  if (!stores || stores.length === 0) {
    return (
      <div className="flex min-h-screen items-center justify-center p-6 bg-gradient-to-br from-orange-50 to-amber-50">
        <div className="text-center">
          <h1 className="text-2xl font-bold mb-4">No Stores Available</h1>
          <p className="text-muted-foreground">
            Please contact the administrator.
          </p>
        </div>
      </div>
    );
  }

  return <KioskSelector stores={stores} />;
}
