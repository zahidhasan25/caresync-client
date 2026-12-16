import Link from "next/link";
import { CalendarX, Home, Search } from "lucide-react";

export const metadata = { title: "Page Not Found" };

export default function NotFound() {
  return (
    <div className="page-shell flex min-h-[55vh] flex-col items-center justify-center py-20 text-center">
      <span className="grid h-20 w-20 place-items-center rounded-full bg-teal-500/10 text-teal-600">
        <CalendarX className="h-10 w-10" />
      </span>
      <p className="mt-6 text-sm font-extrabold uppercase tracking-widest text-teal-600">Error 404</p>
      <h1 className="mt-2 text-4xl font-extrabold tracking-tight">This page could not be found</h1>
      <p className="mt-3 max-w-md text-base-content/70">
        The page may have moved, or the doctor profile is no longer available.
        Let us help you find the right specialist instead.
      </p>
      <div className="mt-7 flex flex-wrap justify-center gap-3">
        <Link href="/" className="btn btn-primary rounded-2xl px-6">
          <Home className="h-4.5 w-4.5" /> Go home
        </Link>
        <Link href="/doctors" className="btn btn-outline rounded-2xl px-6">
          <Search className="h-4.5 w-4.5" /> Find specialists
        </Link>
      </div>
    </div>
  );
}
