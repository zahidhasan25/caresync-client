"use client";

import { Suspense, useCallback, useEffect, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { ChevronLeft, ChevronRight, RotateCcw, Search, SlidersHorizontal, UserRoundSearch } from "lucide-react";
import { apiFetch, DEPARTMENTS, LOCATIONS } from "@/lib/api";
import { CardSkeleton, DoctorCard, EmptyState, SectionHeading } from "@/components/ui";

const SORTS = [
  { value: "rating", label: "Highest rated" },
  { value: "fee-asc", label: "Fee: low to high" },
  { value: "fee-desc", label: "Fee: high to low" },
  { value: "experience", label: "Most experienced" },
  { value: "reviews", label: "Most reviewed" },
];

function DoctorsContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const [filters, setFilters] = useState({
    search: searchParams.get("search") || "",
    department: searchParams.get("department") || "",
    location: searchParams.get("location") || "",
    minFee: "",
    maxFee: "",
    sort: "rating",
  });
  const [page, setPage] = useState(1);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const requestSeq = useRef(0);
  const load = useCallback(async () => {
    const seq = ++requestSeq.current;
    setLoading(true);
    setError("");
    const params = new URLSearchParams({ page: String(page), limit: "9" });
    Object.entries(filters).forEach(([key, value]) => {
      if (value) params.set(key, value);
    });
    try {
      const res = await apiFetch(`/api/doctors?${params}`);
      if (seq !== requestSeq.current) return; // a newer search superseded this one
      setResult(res);
    } catch (err) {
      if (seq !== requestSeq.current) return;
      setError(err.message);
      setResult({ data: [], total: 0, totalPages: 1 });
    } finally {
      if (seq === requestSeq.current) setLoading(false);
    }
  }, [filters, page]);

  useEffect(() => {
    const timer = setTimeout(load, 250);
    return () => clearTimeout(timer);
  }, [load]);

  const update = (key, value) => {
    setFilters((f) => ({ ...f, [key]: value }));
    setPage(1);
  };

  const reset = () => {
    setFilters({ search: "", department: "", location: "", minFee: "", maxFee: "", sort: "rating" });
    setPage(1);
    router.replace("/doctors");
  };

  const totalPages = result?.totalPages || 1;
  const feeRangeInvalid =
    filters.minFee !== "" && filters.maxFee !== "" &&
    Number(filters.minFee) > Number(filters.maxFee);

  return (
    <div className="page-shell py-12 lg:py-16">
      <SectionHeading
        eyebrow="Find specialists"
        title="Book a verified specialist"
        subtitle="Filter by department, city and consultation fee. Every doctor below is admin-approved on CareSync."
      />

      <div className="rounded-3xl border border-base-300 bg-base-100 p-4 shadow-sm sm:p-5">
        <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-6">
          <label className="input input-bordered flex items-center gap-2 rounded-2xl xl:col-span-2">
            <Search className="h-4 w-4 shrink-0 text-teal-600" />
            <input
              value={filters.search}
              onChange={(e) => update("search", e.target.value)}
              placeholder="Search name, specialty, clinic…"
              className="grow"
              aria-label="Search specialists"
            />
          </label>
          <select
            value={filters.department}
            onChange={(e) => update("department", e.target.value)}
            className="select select-bordered rounded-2xl"
            aria-label="Filter by department"
          >
            <option value="">All departments</option>
            {DEPARTMENTS.map((dept) => (
              <option key={dept} value={dept}>{dept}</option>
            ))}
          </select>
          <select
            value={filters.location}
            onChange={(e) => update("location", e.target.value)}
            className="select select-bordered rounded-2xl"
            aria-label="Filter by location"
          >
            <option value="">All locations</option>
            {LOCATIONS.map((city) => (
              <option key={city} value={city}>{city}</option>
            ))}
          </select>
          <div className="flex gap-2">
            <input
              type="number"
              min="0"
              value={filters.minFee}
              onChange={(e) => update("minFee", e.target.value)}
              placeholder="Min ৳"
              className="input input-bordered w-full rounded-2xl"
              aria-label="Minimum fee in taka"
            />
            <input
              type="number"
              min="0"
              value={filters.maxFee}
              onChange={(e) => update("maxFee", e.target.value)}
              placeholder="Max ৳"
              className="input input-bordered w-full rounded-2xl"
              aria-label="Maximum fee in taka"
            />
          </div>
          <select
            value={filters.sort}
            onChange={(e) => update("sort", e.target.value)}
            className="select select-bordered rounded-2xl"
            aria-label="Sort specialists"
          >
            {SORTS.map((sort) => (
              <option key={sort.value} value={sort.value}>{sort.label}</option>
            ))}
          </select>
        </div>
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
          <p className="flex items-center gap-2 text-sm font-semibold text-base-content/70">
            <SlidersHorizontal className="h-4 w-4 text-teal-600" />
            {loading ? "Searching specialists…" : `${result?.total ?? 0} specialist${result?.total === 1 ? "" : "s"} found`}
          </p>
          <button type="button" onClick={reset} className="btn btn-ghost btn-sm rounded-xl">
            <RotateCcw className="h-4 w-4" /> Reset filters
          </button>
        </div>
      </div>

      <div className="mt-8">
        {loading ? (
          <CardSkeleton />
        ) : result?.data?.length ? (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {result.data.map((doctor) => (
              <DoctorCard key={doctor._id} doctor={doctor} />
            ))}
          </div>
        ) : (
          <EmptyState
            icon={UserRoundSearch}
            title="No specialists match your filters"
            message={error || "Try a different department, city or fee range — new verified doctors join CareSync every week."}
            action={
              <button type="button" onClick={reset} className="btn btn-primary rounded-xl">
                Clear all filters
              </button>
            }
          />
        )}
      </div>

      {totalPages > 1 && (
        <nav className="mt-10 flex items-center justify-center gap-2" aria-label="Doctor list pages">
          <button
            type="button"
            className="btn btn-outline btn-sm rounded-xl"
            disabled={page <= 1}
            onClick={() => setPage((p) => Math.max(1, p - 1))}
          >
            <ChevronLeft className="h-4 w-4" /> Previous
          </button>
          {Array.from({ length: totalPages }).map((_, i) => (
            <button
              key={i}
              type="button"
              onClick={() => setPage(i + 1)}
              className={`btn btn-sm rounded-xl ${page === i + 1 ? "btn-primary" : "btn-ghost"}`}
              aria-current={page === i + 1 ? "page" : undefined}
            >
              {i + 1}
            </button>
          ))}
          <button
            type="button"
            className="btn btn-outline btn-sm rounded-xl"
            disabled={page >= totalPages}
            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
          >
            Next <ChevronRight className="h-4 w-4" />
          </button>
        </nav>
      )}
    </div>
  );
}

export default function DoctorsPage() {
  return (
    <Suspense
      fallback={
        <div className="page-shell py-16">
          <CardSkeleton />
        </div>
      }
    >
      <DoctorsContent />
    </Suspense>
  );
}
