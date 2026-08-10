"use client";

import { useEffect, useState } from "react";

const STAGE_MESSAGES = [
  "Analisando o seu ambiente…",
  "Aplicando o estilo escolhido…",
  "Ajustando móveis, cores e iluminação…",
  "Finalizando os detalhes…",
];

type GenerationProgressProps = {
  onCancel: () => void;
};

export default function GenerationProgress({
  onCancel,
}: GenerationProgressProps) {
  const [stageIndex, setStageIndex] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setStageIndex((index) => Math.min(index + 1, STAGE_MESSAGES.length - 1));
    }, 12_000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div
      role="status"
      aria-live="polite"
      className="flex flex-col items-center gap-4 rounded-2xl border border-stone-200 bg-white p-8 text-center shadow-sm"
    >
      <span
        aria-hidden
        className="h-10 w-10 animate-spin rounded-full border-4 border-amber-500 border-t-transparent"
      />
      <div>
        <p className="font-medium">{STAGE_MESSAGES[stageIndex]}</p>
        <p className="mt-1 text-sm text-stone-500">
          A geração costuma levar até um minuto.
        </p>
      </div>
      <button
        type="button"
        onClick={onCancel}
        className="rounded-lg border border-stone-300 px-4 py-2 text-sm font-medium text-stone-600 transition hover:bg-stone-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-500"
      >
        Cancelar
      </button>
    </div>
  );
}
