export default function ProtectedLoading() {
  return (
    <main aria-busy="true" aria-label="Cargando sección" className="space-y-4">
      <div className="my-6 flex items-center justify-between gap-3">
        <div className="h-8 w-40 animate-pulse rounded-xl bg-secondary" />
        <div className="flex items-center gap-2">
          <div className="h-10 w-36 animate-pulse rounded-full bg-secondary" />
          <div className="h-10 w-40 animate-pulse rounded-full bg-secondary" />
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <div className="h-40 animate-pulse rounded-[20px] border border-border bg-card" />
        <div className="h-40 animate-pulse rounded-[20px] border border-border bg-card" />
        <div className="hidden h-40 animate-pulse rounded-[20px] border border-border bg-card lg:block" />
      </div>
    </main>
  );
}
