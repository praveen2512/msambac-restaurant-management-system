import { redirect } from 'next/navigation';
import { createClient } from "@/lib/supabase/server";
import { AdminDashboard } from "@/components/admin/dashboard";

export default async function AdminPage() {
  const supabase = await createClient();

  const { data, error } = await supabase.auth.getUser();
  if (error || !data?.user) {
    redirect("/auth/login");
  }

  // Get user profile
  const { data: profile } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", data.user.id)
    .single();

  if (!profile) {
    redirect("/auth/login");
  }

  // Get vendor data
  const { data: vendors } = await supabase
    .from("vendors")
    .select("*")
    .eq("owner_id", data.user.id);

  return <AdminDashboard user={data.user} profile={profile} vendors={vendors || []} />;
}
