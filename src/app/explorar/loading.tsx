import { Cabecera, Tarjetas } from "@/components/skeletons";
export default function Loading() { return <div className="mx-auto max-w-6xl space-y-6 px-5 py-8"><Cabecera /><div className="skeleton h-10 w-2/3 rounded-full" /><Tarjetas /></div>; }
