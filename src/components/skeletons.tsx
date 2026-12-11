export function Cabecera() {
  return <div className="skeleton h-36 rounded-[2.5rem]" />;
}

export function Tarjetas({ n = 6 }: { n?: number }) {
  return (
    <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
      {Array.from({ length: n }).map((_, i) => (
        <div key={i} className="space-y-3 rounded-[2rem] bg-white p-3 shadow-sm">
          <div className="skeleton aspect-[4/3] rounded-[1.5rem]" />
          <div className="skeleton h-5 w-3/4" />
          <div className="skeleton h-4 w-1/2" />
          <div className="skeleton h-4 w-2/3" />
        </div>
      ))}
    </div>
  );
}

export function Lista({ n = 4 }: { n?: number }) {
  return (
    <div className="space-y-4">
      {Array.from({ length: n }).map((_, i) => (
        <div key={i} className="flex gap-4 rounded-[2rem] bg-white p-3 shadow-sm">
          <div className="skeleton size-24 shrink-0 rounded-2xl" />
          <div className="flex-1 space-y-2 py-1"><div className="skeleton h-4 w-1/3" /><div className="skeleton h-5 w-3/4" /><div className="skeleton h-4 w-1/2" /></div>
        </div>
      ))}
    </div>
  );
}
