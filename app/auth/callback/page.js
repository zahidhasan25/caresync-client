"use client";

import { Suspense, useEffect } from "react";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import { dashboardPath, saveToken } from "@/lib/api";
import { useAuth } from "@/components/AuthProvider";

// Landing page after Google OAuth: the server has set the auth cookie and
// redirects here. Refresh the session, then send the user to their dashboard.
function CallbackContent() {
  const router = useRouter();
  const { refreshUser } = useAuth();

  useEffect(() => {
    (async () => {
      // Google login returns the JWT in the URL fragment as a fallback for
      // browsers that block the cross-site auth cookie.
      const hash = new URLSearchParams(window.location.hash.replace(/^#/, ""));
      if (hash.get("token")) saveToken(hash.get("token"));
      const user = await refreshUser();
      if (user) {
        toast.success(`Welcome, ${user.name}! Google login successful.`);
        router.replace(dashboardPath(user.role));
      } else {
        toast.error("Google login could not be completed. Please log in again.");
        router.replace("/login");
      }
      router.refresh();
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="page-shell flex min-h-[50vh] flex-col items-center justify-center gap-4 py-20">
      <span className="loading loading-spinner loading-lg text-teal-600" />
      <p className="font-semibold text-base-content/70">Completing your Google login…</p>
    </div>
  );
}

export default function AuthCallbackPage() {
  return (
    <Suspense fallback={null}>
      <CallbackContent />
    </Suspense>
  );
}
