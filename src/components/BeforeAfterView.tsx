"use client";

type BeforeAfterViewProps = {
  beforeSrc: string;
  afterSrc: string;
  downloadName: string;
};

export default function BeforeAfterView({
  beforeSrc,
  afterSrc,
  downloadName,
}: BeforeAfterViewProps) {
  return (
    <div className="rounded-2xl border border-stone-200 bg-white p-4 shadow-sm sm:p-6">
      <div className="grid gap-4 sm:grid-cols-2">
        <figure>
          <figcaption className="mb-2 text-sm font-semibold uppercase tracking-wide text-stone-500">
            Antes
          </figcaption>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={beforeSrc}
            alt="Ambiente original, antes da aplicação do estilo"
            className="w-full rounded-xl object-contain"
          />
        </figure>
        <figure>
          <figcaption className="mb-2 text-sm font-semibold uppercase tracking-wide text-amber-600">
            Depois
          </figcaption>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={afterSrc}
            alt="Ambiente redecorado, depois da aplicação do estilo"
            className="w-full rounded-xl object-contain"
          />
        </figure>
      </div>
      <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-stone-500">
          Gostou? Baixe o resultado — ou escolha outro estilo e aplique de novo,
          sem reenviar a foto.
        </p>
        <a
          href={afterSrc}
          download={downloadName}
          className="rounded-lg bg-stone-900 px-4 py-2 text-sm font-medium text-white transition hover:bg-stone-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-500"
        >
          Baixar imagem
        </a>
      </div>
    </div>
  );
}
