"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import {
  BadgeCheck,
  CalendarCheck,
  Heart,
  MapPin,
  Star,
  Stethoscope,
} from "lucide-react";
import { initials, roleLabel, taka } from "@/lib/api";
import { useAuth } from "@/components/AuthProvider";

export function Logo({ light = false }) {
  return (
    <Link href="/" className="flex items-center gap-2.5" aria-label="CareSync home">
      <span className="grid h-10 w-10 place-items-center rounded-2xl bg-gradient-to-br from-teal-500 to-emerald-600 text-white shadow-md shadow-teal-600/30">
        <Stethoscope className="h-5 w-5" />
      </span>
      <span className={`text-xl font-extrabold tracking-tight ${light ? "text-white" : ""}`}>
        Care<span className="text-teal-500">Sync</span>
      </span>
    </Link>
  );
}

// Image with graceful fallback: if an external photo URL is broken or the
// host is down, show initials instead of a broken-image icon.
export function SafeImage({ src, alt, className, fallbackText }) {
  const [broken, setBroken] = useState(false);
  useEffect(() => setBroken(false), [src]); // new src gets a fresh chance
  const safeSrc =
    typeof src === "string" && /^(https?:|data:image\/|blob:)/i.test(src) ? src : null;
  if (!safeSrc || broken) {
    return (
      <span className={`${className} grid place-items-center bg-teal-500/10 font-extrabold text-teal-700`}>
        {fallbackText || initials(alt)}
      </span>
    );
  }
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={safeSrc} alt={alt || ""} className={className} onError={() => setBroken(true)} loading="lazy" />
  );
}

export function Avatar({ user, size = "h-10 w-10 text-sm" }) {
  if (user?.image) {
    return (
      <SafeImage
        src={user.image}
        alt={user.name || "User"}
        className={`${size} rounded-full object-cover ring-2 ring-teal-500/40`}
      />
    );
  }
  return (
    <span
      className={`${size} grid place-items-center rounded-full bg-gradient-to-br from-teal-500 to-navy-700 bg-secondary font-bold text-white`}
    >
      {initials(user?.name)}
    </span>
  );
}

export function RoleBadge({ role }) {
  const color =
    role === "admin"
      ? "badge-error"
      : role === "operator"
        ? "badge-info"
        : "badge-success";
  return <span className={`badge badge-sm ${color} font-semibold`}>{roleLabel(role)}</span>;
}

const STATUS_STYLES = {
  Pending: "badge-warning",
  Confirmed: "badge-success",
  "In-Progress": "badge-info",
  Completed: "badge-primary",
  Cancelled: "badge-error",
  Paid: "badge-success",
  Unpaid: "badge-warning",
  Failed: "badge-error",
  approved: "badge-success",
  pending: "badge-warning",
  rejected: "badge-error",
  active: "badge-success",
  suspended: "badge-error",
  open: "badge-info",
};

export function StatusBadge({ status }) {
  return (
    <span className={`badge ${STATUS_STYLES[status] || "badge-ghost"} font-semibold capitalize`}>
      {status}
    </span>
  );
}

export function SectionHeading({ eyebrow, title, subtitle, center = true }) {
  return (
    <div className={`mb-10 ${center ? "text-center" : ""}`}>
      {eyebrow && (
        <p className="mb-2 text-sm font-bold uppercase tracking-widest text-teal-600 dark:text-teal-400">
          {eyebrow}
        </p>
      )}
      <h2 className="text-3xl font-extrabold tracking-tight sm:text-4xl">{title}</h2>
      {subtitle && (
        <p className={`mt-3 max-w-2xl text-base-content/70 ${center ? "mx-auto" : ""}`}>
          {subtitle}
        </p>
      )}
    </div>
  );
}

export function EmptyState({ icon: Icon = CalendarCheck, title, message, action }) {
  return (
    <div className="flex flex-col items-center rounded-3xl border border-dashed border-base-300 bg-base-200/50 px-6 py-14 text-center">
      <span className="mb-4 grid h-14 w-14 place-items-center rounded-2xl bg-teal-500/10 text-teal-600">
        <Icon className="h-7 w-7" />
      </span>
      <h3 className="text-lg font-bold">{title}</h3>
      {message && <p className="mt-1 max-w-md text-sm text-base-content/70">{message}</p>}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}

export function CardSkeleton({ count = 6 }) {
  return (
    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="rounded-3xl border border-base-300 bg-base-100 p-6">
          <div className="skeleton h-16 w-16 rounded-2xl" />
          <div className="skeleton mt-4 h-5 w-3/4" />
          <div className="skeleton mt-2 h-4 w-1/2" />
          <div className="skeleton mt-4 h-4 w-full" />
          <div className="skeleton mt-6 h-10 w-full" />
        </div>
      ))}
    </div>
  );
}

export function DoctorCard({ doctor }) {
  const { user, wishlistIds, toggleWishlist } = useAuth();
  const saved = wishlistIds.includes(doctor._id);
  return (
    <article className="card-hover flex h-full flex-col rounded-3xl border border-base-300 bg-base-100 p-6 shadow-sm">
      <div className="flex items-start gap-4">
        {doctor.image ? (
          <SafeImage
            src={doctor.image}
            alt={doctor.name}
            className="h-16 w-16 shrink-0 rounded-2xl object-cover"
          />
        ) : (
          <span className="grid h-16 w-16 shrink-0 place-items-center rounded-2xl bg-teal-500/10 text-lg font-extrabold text-teal-700">
            {initials(doctor.name)}
          </span>
        )}
        <div className="min-w-0 flex-1">
          <h3 className="flex items-center gap-1.5 font-bold leading-snug">
            <span className="truncate">{doctor.name}</span>
            {doctor.verified && (
              <BadgeCheck className="h-4.5 w-4.5 shrink-0 text-teal-500" aria-label="Verified doctor" />
            )}
          </h3>
          <p className="text-sm text-teal-700 dark:text-teal-400">{doctor.specialty}</p>
          <p className="mt-0.5 text-xs font-medium text-base-content/60">
            {doctor.department} · {doctor.experienceYears}+ years experience
          </p>
        </div>
        {(!user || user.role === "patient") && (
          <button
            type="button"
            onClick={() => toggleWishlist(doctor)}
            aria-label={saved ? "Remove from wishlist" : "Save to wishlist"}
            className={`btn btn-circle btn-sm shrink-0 ${saved ? "btn-error text-white" : "btn-ghost"}`}
          >
            <Heart className={`h-4.5 w-4.5 ${saved ? "fill-current" : ""}`} />
          </button>
        )}
      </div>

      <div className="mt-4 space-y-1.5 text-sm text-base-content/70">
        <p className="flex items-center gap-1.5">
          <Star className="h-4 w-4 fill-amber-400 text-amber-400" />
          <span className="font-bold text-base-content">
            {doctor.rating ? Number(doctor.rating).toFixed(1) : "New"}
          </span>
          ({doctor.reviews || 0} reviews)
        </p>
        <p className="flex items-start gap-1.5">
          <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-teal-600" />
          <span>
            {doctor.clinic} · {doctor.location}
          </span>
        </p>
      </div>

      <div className="mt-auto flex items-end justify-between gap-3 pt-5">
        <div>
          <p className="text-xs text-base-content/60">Consultation fee</p>
          <p className="text-xl font-extrabold text-teal-700 dark:text-teal-400">
            {taka(doctor.fee)}
          </p>
        </div>
        <Link href={`/doctors/${doctor._id}`} className="btn btn-primary btn-sm rounded-xl px-4">
          Book Appointment
        </Link>
      </div>
    </article>
  );
}

// Guards private dashboard pages. Waits for the /me check so a reload on a
// private route keeps the session instead of bouncing to login.
export function RequireRole({ roles, children }) {
  const { user, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (loading) return;
    if (!user) {
      router.replace(`/login?next=${encodeURIComponent(window.location.pathname)}`);
    } else if (roles && !roles.includes(user.role)) {
      router.replace("/dashboard");
    }
  }, [user, loading, roles, router]);

  if (loading || !user || (roles && !roles.includes(user.role))) {
    return (
      <div className="page-shell flex min-h-[50vh] flex-col items-center justify-center gap-4 py-20">
        <span className="loading loading-spinner loading-lg text-teal-600" />
        <p className="text-sm text-base-content/70">Checking your session…</p>
      </div>
    );
  }
  return children;
}

export function StatCard({ icon: Icon, label, value, hint, tone = "text-teal-600 bg-teal-500/10" }) {
  return (
    <div className="rounded-3xl border border-base-300 bg-base-100 p-5 shadow-sm">
      <div className="flex items-center justify-between">
        <p className="text-sm font-medium text-base-content/70">{label}</p>
        <span className={`grid h-10 w-10 place-items-center rounded-xl ${tone}`}>
          <Icon className="h-5 w-5" />
        </span>
      </div>
      <p className="mt-2 text-2xl font-extrabold tracking-tight">{value}</p>
      {hint && <p className="mt-1 text-xs text-base-content/60">{hint}</p>}
    </div>
  );
}

export function BarChart({ data, valueKey, labelKey, format = (v) => v, color = "bg-teal-500" }) {
  if (!data?.length) {
    return <p className="py-8 text-center text-sm text-base-content/60">No data yet for this period.</p>;
  }
  const max = Math.max(...data.map((d) => Number(d[valueKey]) || 0), 1);
  return (
    <div className="flex items-end gap-3 overflow-x-auto pb-1 pt-4" role="img" aria-label="Bar chart">
      {data.map((d, i) => (
        <div key={i} className="flex min-w-14 flex-1 flex-col items-center gap-2">
          <span className="text-xs font-bold">{format(d[valueKey])}</span>
          <div className="flex h-36 w-full items-end rounded-xl bg-base-200">
            <div
              className={`w-full rounded-xl ${color} transition-all duration-500`}
              style={{ height: `${Math.max(4, ((Number(d[valueKey]) || 0) / max) * 100)}%` }}
            />
          </div>
          <span className="text-center text-[11px] font-medium text-base-content/60">{d[labelKey]}</span>
        </div>
      ))}
    </div>
  );
}
