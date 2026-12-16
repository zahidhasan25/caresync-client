"use client";

import Link from "next/link";
import { Suspense, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import toast from "react-hot-toast";
import { LoaderCircle, Lock, Mail } from "lucide-react";
import { API_URL, dashboardPath } from "@/lib/api";
import { useAuth } from "@/components/AuthProvider";
import { Logo } from "@/components/ui";

const GOOGLE_ERRORS = {
  google_state_mismatch: "Google login session expired. Please try again.",
  google_token_failed: "Google login failed. Please try again.",
  google_no_email: "Your Google account did not share an email address.",
  google_failed: "Google login failed. Please try again or use email login.",
  account_suspended: "This account has been suspended by the admin.",
};

function LoginContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { user, loading, login } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const rawNext = searchParams.get("next");
  // Only same-site paths: never redirect to an external URL from ?next=.
  const next =
    rawNext && /^\/(?![/\\])/.test(rawNext) && !/[\\\u0000-\u001f]/.test(rawNext) ? rawNext : null;

  useEffect(() => {
    const error = searchParams.get("error");
    if (error) toast.error(GOOGLE_ERRORS[error] || "Login failed. Please try again.");
  }, [searchParams]);

  useEffect(() => {
    if (!loading && user) router.replace(next || dashboardPath(user.role));
  }, [user, loading, next, router]);

  const submit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const loggedIn = await login(email.trim(), password);
      toast.success(`Welcome back, ${loggedIn.name}!`);
      router.push(next || dashboardPath(loggedIn.role));
      router.refresh();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const fillDemo = (demoEmail, demoPassword) => {
    setEmail(demoEmail);
    setPassword(demoPassword);
    toast.success("Demo credentials filled. Press Login to continue.");
  };

  return (
    <div className="page-shell flex justify-center py-14">
      <div className="w-full max-w-md rounded-3xl border border-base-300 bg-base-100 p-8 shadow-sm">
        <div className="flex justify-center">
          <Logo />
        </div>
        <h1 className="mt-6 text-center text-2xl font-extrabold">Welcome back</h1>
        <p className="mt-1 text-center text-sm text-base-content/65">
          Log in to manage appointments, slots or the platform.
        </p>

        <form onSubmit={submit} className="mt-7 space-y-4">
          <label className="form-control">
            <span className="label-text mb-1.5 font-bold">Email address</span>
            <span className="input input-bordered flex items-center gap-2 rounded-2xl">
              <Mail className="h-4 w-4 shrink-0 text-teal-600" />
              <input
                required
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="grow"
                autoComplete="email"
              />
            </span>
          </label>
          <label className="form-control">
            <span className="label-text mb-1.5 font-bold">Password</span>
            <span className="input input-bordered flex items-center gap-2 rounded-2xl">
              <Lock className="h-4 w-4 shrink-0 text-teal-600" />
              <input
                required
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Your password"
                className="grow"
                autoComplete="current-password"
              />
            </span>
          </label>
          <button type="submit" disabled={submitting} className="btn btn-primary w-full rounded-2xl">
            {submitting && <LoaderCircle className="h-5 w-5 animate-spin" />}
            Login
          </button>
        </form>

        <div className="divider text-xs font-semibold text-base-content/50">OR</div>

        <a
          href={`${API_URL}/api/auth/google`}
          className="btn btn-outline w-full rounded-2xl"
        >
          <svg viewBox="0 0 24 24" className="h-5 w-5" aria-hidden="true">
            <path fill="#4285F4" d="M23.5 12.3c0-.9-.1-1.5-.3-2.2H12v4.3h6.5c-.1 1.1-.8 2.7-2.4 3.8l3.7 2.9c2.3-2.1 3.7-5.2 3.7-8.8z" />
            <path fill="#34A853" d="M12 24c3.2 0 5.9-1.1 7.9-2.9l-3.7-2.9c-1 .7-2.4 1.2-4.2 1.2-3.2 0-5.9-2.1-6.8-5L1.3 17.3C3.3 21.3 7.3 24 12 24z" />
            <path fill="#FBBC05" d="M5.2 14.4c-.2-.7-.4-1.5-.4-2.4s.1-1.7.4-2.4L1.3 6.7C.5 8.3 0 10.1 0 12s.5 3.7 1.3 5.3l3.9-2.9z" />
            <path fill="#EA4335" d="M12 4.7c1.8 0 3 .8 3.7 1.4l3.3-3.2C17.9 1.1 15.2 0 12 0 7.3 0 3.3 2.7 1.3 6.7l3.9 2.9c.9-2.8 3.6-4.9 6.8-4.9z" />
          </svg>
          Continue with Google
        </a>

        <div className="mt-6 rounded-2xl bg-base-200/70 p-4">
          <p className="text-xs font-extrabold uppercase tracking-wide text-base-content/60">
            Demo accounts — one click fill
          </p>
          <div className="mt-2.5 flex flex-wrap gap-2">
            <button type="button" className="btn btn-xs btn-outline rounded-lg" onClick={() => fillDemo("admin@caresync.com", "Admin@1234")}>
              Admin
            </button>
            <button type="button" className="btn btn-xs btn-outline rounded-lg" onClick={() => fillDemo("doctor@caresync.com", "Doctor@123")}>
              Doctor
            </button>
            <button type="button" className="btn btn-xs btn-outline rounded-lg" onClick={() => fillDemo("patient@caresync.com", "Patient@123")}>
              Patient
            </button>
          </div>
        </div>

        <p className="mt-6 text-center text-sm text-base-content/70">
          New to CareSync?{" "}
          <Link href="/register" className="font-bold text-teal-700 hover:underline dark:text-teal-300">
            Create an account
          </Link>
        </p>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<div className="page-shell py-20 text-center"><span className="loading loading-spinner loading-lg text-teal-600" /></div>}>
      <LoginContent />
    </Suspense>
  );
}
