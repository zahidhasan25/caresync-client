export default function Loading() {
  return (
    <div className="page-shell py-16" aria-label="Loading page">
      <div className="skeleton mx-auto h-10 w-72 rounded-2xl" />
      <div className="skeleton mx-auto mt-4 h-5 w-96 max-w-full rounded-xl" />
      <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {[1, 2, 3, 4, 5, 6].map((i) => (
          <div key={i} className="rounded-3xl border border-base-300 bg-base-100 p-6">
            <div className="skeleton h-16 w-16 rounded-2xl" />
            <div className="skeleton mt-4 h-5 w-3/4" />
            <div className="skeleton mt-2 h-4 w-1/2" />
            <div className="skeleton mt-6 h-10 w-full" />
          </div>
        ))}
      </div>
    </div>
  );
}
