"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import {
  CalendarCheck,
  LayoutDashboard,
  LogOut,
  Menu,
  Moon,
  Sun,
  UserRound,
} from "lucide-react";
import { dashboardPath } from "@/lib/api";
import { useAuth } from "@/components/AuthProvider";
import { Avatar, Logo, RoleBadge } from "@/components/ui";

const LINKS = [
  { href: "/", label: "Home" },
  { href: "/doctors", label: "Find Specialists" },
  { href: "/departments", label: "Clinics & Departments" },
  { href: "/how-it-works", label: "How It Works" },
  { href: "/ai-assistant", label: "AI Health Assistant" },
];

export function ThemeToggle() {
  const [theme, setTheme] = useState("caresync-light");

  useEffect(() => {
    const saved = localStorage.getItem("caresync-theme");
    const initial =
      saved ||
      (window.matchMedia("(prefers-color-scheme: dark)").matches
        ? "caresync-dark"
        : "caresync-light");
    setTheme(initial);
    document.documentElement.setAttribute("data-theme", initial);
  }, []);

  const toggle = () => {
    const next = theme === "caresync-dark" ? "caresync-light" : "caresync-dark";
    setTheme(next);
    document.documentElement.setAttribute("data-theme", next);
    localStorage.setItem("caresync-theme", next);
  };

  return (
    <button
      type="button"
      onClick={toggle}
      className="btn btn-circle btn-ghost btn-sm"
      aria-label={theme === "caresync-dark" ? "Switch to light mode" : "Switch to dark mode"}
    >
      {theme === "caresync-dark" ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
    </button>
  );
}

export default function Navbar() {
  const { user, loading, logout } = useAuth();
  const pathname = usePathname();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => setMobileOpen(false), [pathname]);

  const isActive = (href) =>
    href === "/" ? pathname === "/" : pathname.startsWith(href);

  const handleLogout = async () => {
    setMobileOpen(false);
    await logout();
    router.push("/");
    router.refresh();
  };

  const appointmentsLink =
    user?.role === "operator"
      ? { href: "/dashboard/operator?tab=queue", label: "Schedule Queue" }
      : user?.role === "patient"
        ? { href: "/dashboard/patient", label: "My Appointments" }
        : null;

  return (
    <header className="sticky top-0 z-50 border-b border-base-300/70 bg-base-100/90 backdrop-blur">
      <div className="page-shell flex h-16 items-center justify-between gap-3">
        <Logo />

        <nav className="hidden items-center gap-1 lg:flex" aria-label="Main navigation">
          {LINKS.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={`rounded-xl px-3 py-2 text-sm font-semibold transition hover:bg-teal-500/10 hover:text-teal-700 dark:hover:text-teal-300 ${
                isActive(link.href) ? "bg-teal-500/10 text-teal-700 dark:text-teal-300" : ""
              }`}
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-1.5">
          <ThemeToggle />
          {loading ? (
            <span className="loading loading-spinner loading-sm text-teal-600" />
          ) : user ? (
            <div className="dropdown dropdown-end">
              <button
                type="button"
                tabIndex={0}
                className="flex items-center gap-2.5 rounded-2xl py-1 pl-1 pr-2 transition hover:bg-base-200"
                aria-label="Account menu"
              >
                <Avatar user={user} />
                <span className="hidden text-left leading-tight sm:block">
                  <span className="block max-w-32 truncate text-sm font-bold">{user.name}</span>
                  <RoleBadge role={user.role} />
                </span>
              </button>
              <ul
                tabIndex={0}
                className="menu dropdown-content z-50 mt-3 w-64 rounded-2xl border border-base-300 bg-base-100 p-2 shadow-xl"
              >
                <li className="menu-title">
                  <span className="truncate">{user.email}</span>
                </li>
                <li>
                  <Link href={dashboardPath(user.role)}>
                    <LayoutDashboard className="h-4 w-4" /> Dashboard
                  </Link>
                </li>
                {appointmentsLink && (
                  <li>
                    <Link href={appointmentsLink.href}>
                      <CalendarCheck className="h-4 w-4" /> {appointmentsLink.label}
                    </Link>
                  </li>
                )}
                <li>
                  <Link href="/profile">
                    <UserRound className="h-4 w-4" /> Profile Settings
                  </Link>
                </li>
                <li>
                  <button type="button" onClick={handleLogout} className="text-error">
                    <LogOut className="h-4 w-4" /> Logout
                  </button>
                </li>
              </ul>
            </div>
          ) : (
            <div className="hidden items-center gap-2 sm:flex">
              <Link href="/login" className="btn btn-ghost btn-sm rounded-xl px-4">
                Login
              </Link>
              <Link href="/register" className="btn btn-primary btn-sm rounded-xl px-4">
                Register
              </Link>
            </div>
          )}
          <button
            type="button"
            className="btn btn-circle btn-ghost btn-sm lg:hidden"
            onClick={() => setMobileOpen((open) => !open)}
            aria-label="Toggle menu"
          >
            <Menu className="h-5 w-5" />
          </button>
        </div>
      </div>

      {mobileOpen && (
        <nav className="border-t border-base-300 bg-base-100 px-4 py-3 lg:hidden" aria-label="Mobile navigation">
          <div className="flex flex-col gap-1">
            {LINKS.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setMobileOpen(false)}
                className={`rounded-xl px-3 py-2.5 text-sm font-semibold ${
                  isActive(link.href) ? "bg-teal-500/10 text-teal-700" : ""
                }`}
              >
                {link.label}
              </Link>
            ))}
            {!user && (
              <div className="mt-2 flex gap-2">
                <Link href="/login" onClick={() => setMobileOpen(false)} className="btn btn-outline btn-sm flex-1 rounded-xl">
                  Login
                </Link>
                <Link href="/register" onClick={() => setMobileOpen(false)} className="btn btn-primary btn-sm flex-1 rounded-xl">
                  Register
                </Link>
              </div>
            )}
          </div>
        </nav>
      )}
    </header>
  );
}
