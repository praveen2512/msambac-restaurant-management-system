import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { ChefHat, Store, Monitor } from 'lucide-react';
import Link from "next/link";

export default function HomePage() {
  return (
    <div className="flex min-h-svh flex-col items-center justify-center p-6 bg-gradient-to-br from-orange-50 via-white to-amber-50">
      <div className="w-full max-w-4xl text-center space-y-8">
        <div className="space-y-4">
          <h1 className="text-4xl font-bold tracking-tight sm:text-5xl md:text-6xl text-balance">
            Restaurant Management System
          </h1>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto text-balance">
            Streamline your restaurant operations with our integrated platform for kiosk ordering, kitchen management, and vendor administration.
          </p>
        </div>

        <div className="grid gap-6 sm:grid-cols-3 mt-12">
          <Link href="/kiosk" className="block">
            <Card className="h-full hover:shadow-lg transition-shadow cursor-pointer bg-gradient-to-br from-orange-500 to-red-500 text-white border-0">
              <CardContent className="flex flex-col items-center justify-center p-8 space-y-4">
                <div className="rounded-full bg-white/20 p-4">
                  <Monitor className="h-8 w-8" />
                </div>
                <div className="space-y-2">
                  <h3 className="text-xl font-semibold">Kiosk</h3>
                  <p className="text-sm text-white/90">
                    Self-service ordering interface
                  </p>
                </div>
              </CardContent>
            </Card>
          </Link>

          <Link href="/kitchen" className="block">
            <Card className="h-full hover:shadow-lg transition-shadow cursor-pointer bg-gradient-to-br from-blue-500 to-indigo-500 text-white border-0">
              <CardContent className="flex flex-col items-center justify-center p-8 space-y-4">
                <div className="rounded-full bg-white/20 p-4">
                  <ChefHat className="h-8 w-8" />
                </div>
                <div className="space-y-2">
                  <h3 className="text-xl font-semibold">Kitchen</h3>
                  <p className="text-sm text-white/90">
                    Real-time order display system
                  </p>
                </div>
              </CardContent>
            </Card>
          </Link>

          <Link href="/admin" className="block">
            <Card className="h-full hover:shadow-lg transition-shadow cursor-pointer bg-gradient-to-br from-emerald-500 to-teal-500 text-white border-0">
              <CardContent className="flex flex-col items-center justify-center p-8 space-y-4">
                <div className="rounded-full bg-white/20 p-4">
                  <Store className="h-8 w-8" />
                </div>
                <div className="space-y-2">
                  <h3 className="text-xl font-semibold">Admin</h3>
                  <p className="text-sm text-white/90">
                    Vendor management dashboard
                  </p>
                </div>
              </CardContent>
            </Card>
          </Link>
        </div>

        <div className="pt-8">
          <Button asChild size="lg" variant="outline">
            <Link href="/auth/login">
              Sign In to Admin Panel
            </Link>
          </Button>
        </div>
      </div>
    </div>
  );
}
