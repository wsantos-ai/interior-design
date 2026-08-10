"use client";

import { STYLES } from "@/lib/styles";

/** Amostra visual (gradiente) de cada estilo do catálogo. */
const STYLE_SWATCHES: Record<string, string> = {
  modern: "from-slate-400 to-slate-700",
  minimalist: "from-stone-200 to-stone-400",
  scandinavian: "from-amber-100 to-sky-200",
  industrial: "from-zinc-500 to-stone-800",
  boho: "from-orange-300 to-rose-400",
  classic: "from-amber-700 to-stone-500",
  rustic: "from-amber-600 to-emerald-800",
  "luxury-contemporary": "from-yellow-500 to-stone-900",
};

type StyleSelectorProps = {
  selectedStyleId: string | null;
  disabled?: boolean;
  onSelect: (styleId: string) => void;
};

export default function StyleSelector({
  selectedStyleId,
  disabled = false,
  onSelect,
}: StyleSelectorProps) {
  return (
    <div
      role="radiogroup"
      aria-label="Estilos de design de interiores"
      className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4"
    >
      {STYLES.map((style) => {
        const isSelected = style.id === selectedStyleId;
        return (
          <button
            key={style.id}
            type="button"
            role="radio"
            aria-checked={isSelected}
            disabled={disabled}
            onClick={() => onSelect(style.id)}
            className={`flex flex-col overflow-hidden rounded-xl border-2 bg-white text-left transition focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-500 disabled:opacity-60 ${
              isSelected
                ? "border-amber-500 shadow-md ring-1 ring-amber-500"
                : "border-stone-200 hover:border-amber-300 hover:shadow-sm"
            }`}
          >
            <span
              aria-hidden
              className={`h-14 w-full bg-gradient-to-br ${STYLE_SWATCHES[style.id] ?? "from-stone-200 to-stone-400"}`}
            />
            <span className="flex flex-col gap-0.5 p-3">
              <span className="text-sm font-semibold">
                {style.name}
                {isSelected && (
                  <span aria-hidden className="ml-1 text-amber-600">
                    ✓
                  </span>
                )}
              </span>
              <span className="text-xs leading-snug text-stone-500">
                {style.description}
              </span>
            </span>
          </button>
        );
      })}
    </div>
  );
}
