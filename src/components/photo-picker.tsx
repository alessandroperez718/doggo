"use client";
import { useRef, useState } from "react";
import { Camera } from "lucide-react";

export function PhotoPicker({ onChange, label = "Agregar foto", round = false }: { onChange: (f: File | null) => void; label?: string; round?: boolean }) {
  const ref = useRef<HTMLInputElement>(null);
  const [preview, setPreview] = useState<string | null>(null);
  return (
    <button
      type="button"
      onClick={() => ref.current?.click()}
      className={`relative grid h-36 w-36 place-items-center overflow-hidden border-2 border-dashed border-brand bg-brand-soft text-brand transition hover:bg-orange-100 ${round ? "rounded-full" : "rounded-3xl"}`}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      {preview ? <img src={preview} alt="Vista previa" className="h-full w-full object-cover" /> : (
        <span className="flex flex-col items-center gap-1 text-sm font-extrabold"><Camera /> {label}</span>
      )}
      <input
        ref={ref}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        hidden
        onChange={(e) => {
          const f = e.target.files?.[0] ?? null;
          if (f && f.size > 5 * 1024 * 1024) { alert("La foto pesa más de 5 MB"); return; }
          onChange(f);
          setPreview(f ? URL.createObjectURL(f) : null);
        }}
      />
    </button>
  );
}
