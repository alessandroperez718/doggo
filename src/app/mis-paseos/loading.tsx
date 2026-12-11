import { Cabecera, Lista } from "@/components/skeletons";
export default function Loading() { return <div className="mx-auto max-w-4xl space-y-6 px-5 py-8"><Cabecera /><div className="grid grid-cols-3 gap-3"><div className="skeleton h-28" /><div className="skeleton h-28" /><div className="skeleton h-28" /></div><Lista /></div>; }
