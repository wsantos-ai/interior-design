"use client";

import { useId } from "react";
import { MAX_REQUIREMENTS_LENGTH } from "@/lib/validation";

type AdditionalRequirementsProps = {
  value: string;
  disabled?: boolean;
  onChange: (value: string) => void;
};

export default function AdditionalRequirements({
  value,
  disabled = false,
  onChange,
}: AdditionalRequirementsProps) {
  const textareaId = useId();
  return (
    <div>
      <label htmlFor={textareaId} className="mb-1 block font-medium">
        Informe requisitos adicionais{" "}
        <span className="text-sm font-normal text-stone-500">(opcional)</span>
      </label>
      <textarea
        id={textareaId}
        value={value}
        disabled={disabled}
        maxLength={MAX_REQUIREMENTS_LENGTH}
        rows={3}
        placeholder="Ex.: paredes em tom verde-oliva, manter a estante atual, adicionar plantas…"
        onChange={(event) => onChange(event.target.value)}
        className="w-full resize-y rounded-xl border border-stone-300 bg-white p-3 text-sm shadow-sm transition placeholder:text-stone-400 focus:border-amber-500 focus:outline-none focus:ring-1 focus:ring-amber-500 disabled:opacity-60"
      />
      <p className="mt-1 text-right text-xs text-stone-400">
        {value.length}/{MAX_REQUIREMENTS_LENGTH} caracteres
      </p>
    </div>
  );
}
