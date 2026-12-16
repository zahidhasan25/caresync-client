"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { dashboardPath } from "@/lib/api";
import { useAuth } from "@/components/AuthProvider";

// /dashboard redirects to the signed-in user's role dashboard.
export default function DashboardRedirectPage() {
  const { user, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (loading) return;
    router.replace(user ? dashboardPath(user.role) : "/login?next=/dashboard");
  }, [user, loading, router]);

  return (
    <div className="page-shell flex min-h-[50vh] flex-col items-center justify-center gap-4 py-20">
      <span className="loading loading-spinner loading-lg text-teal-600" />
      <p className="font-semibold text-base-content/70">Opening your dashboard…</p>
    </div>
  );
}
