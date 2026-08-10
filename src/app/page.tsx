"use client";

import { useRef, useState } from "react";
import AdditionalRequirements from "@/components/AdditionalRequirements";
import BeforeAfterView from "@/components/BeforeAfterView";
import GenerationProgress from "@/components/GenerationProgress";
import ImageUploader, { type OriginalPhoto } from "@/components/ImageUploader";
import StyleSelector from "@/components/StyleSelector";

/** Máquina de estados da sessão (specs/001-ai-interior-redesign/data-model.md). */
type Generation =
  | { status: "idle" }
  | { status: "generating" }
  | { status: "success"; image: string }
  | { status: "error"; message: string };

const CONNECTION_ERROR_MESSAGE =
  "Falha de conexão. Verifique sua internet e tente novamente.";

function buildDownloadName(photo: OriginalPhoto, generatedImage: string) {
  const baseName = photo.fileName.replace(/\.[^.]+$/, "") || "ambiente";
  const extension =
    generatedImage.match(/^data:image\/(jpeg|png|webp)/)?.[1] ?? "png";
  return `${baseName}-stylish-interior.${extension === "jpeg" ? "jpg" : extension}`;
}

export default function Home() {
  const [photo, setPhoto] = useState<OriginalPhoto | null>(null);
  const [styleId, setStyleId] = useState<string | null>(null);
  const [requirements, setRequirements] = useState("");
  const [generation, setGeneration] = useState<Generation>({ status: "idle" });
  const abortRef = useRef<AbortController | null>(null);
  const resultRef = useRef<HTMLDivElement>(null);

  const isGenerating = generation.status === "generating";
  const canGenerate = photo !== null && styleId !== null && !isGenerating;

  function handlePhotoChange(newPhoto: OriginalPhoto) {
    // Nova foto substitui a anterior e limpa o resultado (data-model: qualquer → idle)
    setPhoto(newPhoto);
    setGeneration({ status: "idle" });
  }

  async function handleGenerate() {
    if (!photo || !styleId || isGenerating) return;
    const controller = new AbortController();
    abortRef.current = controller;
    setGeneration({ status: "generating" });
    try {
      const trimmedRequirements = requirements.trim();
      const response = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          image: photo.dataUrl,
          styleId,
          ...(trimmedRequirements
            ? { additionalRequirements: trimmedRequirements }
            : {}),
        }),
        signal: controller.signal,
      });
      const data = await response.json().catch(() => null);
      if (!response.ok) {
        // FR-013: foto, estilo e requisitos são preservados no estado
        setGeneration({
          status: "error",
          message:
            data?.error?.message ??
            "Falha ao gerar a imagem. Tente novamente em instantes.",
        });
        return;
      }
      setGeneration({ status: "success", image: data.image as string });
      resultRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    } catch (error) {
      if (error instanceof DOMException && error.name === "AbortError") {
        setGeneration({ status: "idle" }); // cancelado: seleções preservadas
        return;
      }
      setGeneration({ status: "error", message: CONNECTION_ERROR_MESSAGE });
    } finally {
      abortRef.current = null;
    }
  }

  return (
    <main className="mx-auto flex max-w-5xl flex-col gap-8 px-4 py-10 sm:px-6">
      <header className="text-center">
        <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
          <span aria-hidden>🛋️ </span>Stylish Interior
        </h1>
        <p className="mx-auto mt-2 max-w-2xl text-stone-600">
          Envie a foto de um cômodo da sua casa ou escritório, escolha um
          estilo de design de interiores e veja o antes e o depois do ambiente
          transformado com Inteligência Artificial.
        </p>
      </header>

      <section aria-labelledby="step-photo">
        <h2 id="step-photo" className="mb-3 text-lg font-semibold">
          <span className="mr-2 inline-flex h-7 w-7 items-center justify-center rounded-full bg-amber-500 text-sm font-bold text-white">
            1
          </span>
          Envie a foto do ambiente
        </h2>
        <ImageUploader
          photo={photo}
          disabled={isGenerating}
          onPhotoChange={handlePhotoChange}
        />
      </section>

      <section aria-labelledby="step-style">
        <h2 id="step-style" className="mb-3 text-lg font-semibold">
          <span className="mr-2 inline-flex h-7 w-7 items-center justify-center rounded-full bg-amber-500 text-sm font-bold text-white">
            2
          </span>
          Escolha um estilo
        </h2>
        <StyleSelector
          selectedStyleId={styleId}
          disabled={isGenerating}
          onSelect={setStyleId}
        />
      </section>

      <section aria-labelledby="step-requirements">
        <h2 id="step-requirements" className="mb-3 text-lg font-semibold">
          <span className="mr-2 inline-flex h-7 w-7 items-center justify-center rounded-full bg-amber-500 text-sm font-bold text-white">
            3
          </span>
          Personalize (opcional)
        </h2>
        <AdditionalRequirements
          value={requirements}
          disabled={isGenerating}
          onChange={setRequirements}
        />
      </section>

      <div className="flex flex-col items-center gap-2">
        <button
          type="button"
          disabled={!canGenerate}
          onClick={handleGenerate}
          className="rounded-xl bg-amber-500 px-8 py-3 text-lg font-semibold text-white shadow-md transition hover:bg-amber-600 focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-700 disabled:cursor-not-allowed disabled:bg-stone-300 disabled:shadow-none"
        >
          Aplicar estilo
        </button>
        {!canGenerate && !isGenerating && (
          <p className="text-sm text-stone-500">
            {photo === null
              ? "Envie uma foto do ambiente para começar."
              : "Selecione um estilo para aplicar."}
          </p>
        )}
      </div>

      <div ref={resultRef}>
        {generation.status === "generating" && (
          <GenerationProgress onCancel={() => abortRef.current?.abort()} />
        )}

        {generation.status === "error" && (
          <div
            role="alert"
            className="flex flex-col items-center gap-3 rounded-2xl border border-red-200 bg-red-50 p-6 text-center"
          >
            <p className="font-medium text-red-700">{generation.message}</p>
            <button
              type="button"
              onClick={handleGenerate}
              className="rounded-lg bg-red-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-red-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-red-800"
            >
              Tentar novamente
            </button>
          </div>
        )}

        {generation.status === "success" && photo && (
          <section aria-labelledby="result-heading">
            <h2 id="result-heading" className="mb-3 text-lg font-semibold">
              Resultado
            </h2>
            <BeforeAfterView
              beforeSrc={photo.dataUrl}
              afterSrc={generation.image}
              downloadName={buildDownloadName(photo, generation.image)}
            />
          </section>
        )}
      </div>

      <footer className="border-t border-stone-200 pt-4 text-center text-xs text-stone-400">
        As imagens são processadas apenas durante a sessão e não ficam
        armazenadas. Geração via Google Gemini API · Gemini 3.1 Flash Lite Image.
      </footer>
    </main>
  );
}
