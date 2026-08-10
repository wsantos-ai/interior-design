export const MODEL_ID = "gemini-3.1-flash-lite-image";

const GEMINI_URL = "https://generativelanguage.googleapis.com/v1beta/interactions";
const TIMEOUT_MS = 180_000;

export type GenerationErrorCode =
  | "CONTENT_REJECTED"
  | "UPSTREAM_ERROR"
  | "UPSTREAM_TIMEOUT";

export class GenerationError extends Error {
  constructor(public readonly code: GenerationErrorCode) {
    super(code);
    this.name = "GenerationError";
  }
}

type GeminiContentItem = {
  type?: string;
  mime_type?: string;
  data?: string;
};

type GeminiStep = {
  type?: string;
  content?: GeminiContentItem[];
};

type GeminiResponse = {
  error?: { code?: number | string; message?: string; status?: string };
  steps?: GeminiStep[];
  // Campo de conveniência mencionado na documentação para o último item de imagem gerado.
  output_image?: { mime_type?: string; data?: string };
};

function splitDataUrl(dataUrl: string): { mimeType: string; data: string } {
  const match = /^data:([^;]+);base64,([\s\S]+)$/.exec(dataUrl);
  if (!match) {
    throw new GenerationError("UPSTREAM_ERROR");
  }
  return { mimeType: match[1], data: match[2] };
}

function extractGeneratedImage(data: GeminiResponse): string | null {
  if (data.output_image?.data) {
    const mimeType = data.output_image.mime_type ?? "image/png";
    return `data:${mimeType};base64,${data.output_image.data}`;
  }

  const modelOutputs = data.steps?.filter((step) => step.type === "model_output") ?? [];
  for (const step of modelOutputs.reverse()) {
    const imageItem = step.content?.find((item) => item.type === "image" && item.data);
    if (imageItem?.data) {
      const mimeType = imageItem.mime_type ?? "image/png";
      return `data:${mimeType};base64,${imageItem.data}`;
    }
  }

  return null;
}

/**
 * Chama a Gemini API (Google AI Studio) — Interactions API — para editar a
 * imagem. Roda apenas no servidor: usa GEMINI_API_KEY do .env.
 * Retorna a imagem gerada como data URL; lança GenerationError em falhas.
 */
export async function generateStyledImage(
  prompt: string,
  imageDataUrl: string,
): Promise<string> {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    console.error("[gemini] GEMINI_API_KEY ausente no .env");
    throw new GenerationError("UPSTREAM_ERROR");
  }

  const { mimeType, data } = splitDataUrl(imageDataUrl);

  const isTimeoutError = (error: unknown): boolean =>
    error instanceof Error &&
    (error.name === "TimeoutError" || error.name === "AbortError");

  let response: Response;
  try {
    response = await fetch(GEMINI_URL, {
      method: "POST",
      headers: {
        "x-goog-api-key": apiKey,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: MODEL_ID,
        input: [
          { type: "text", text: prompt },
          { type: "image", mime_type: mimeType, data },
        ],
        response_format: [{ type: "image" }],
      }),
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
  } catch (error) {
    if (isTimeoutError(error)) {
      console.error("[gemini] timeout após", TIMEOUT_MS, "ms");
      throw new GenerationError("UPSTREAM_TIMEOUT");
    }
    console.error("[gemini] falha de rede:", error);
    throw new GenerationError("UPSTREAM_ERROR");
  }

  if (!response.ok) {
    const body = await response.text().catch(() => "");
    console.error("[gemini] erro upstream", response.status, body);
    // Um 403 no Gemini normalmente é PERMISSION_DENIED (chave inválida,
    // modelo não habilitado, faturamento ausente) — só tratamos como
    // conteúdo recusado quando o corpo confirma um bloqueio de segurança.
    if (/safety|blocked|policy/i.test(body)) {
      throw new GenerationError("CONTENT_REJECTED");
    }
    throw new GenerationError("UPSTREAM_ERROR");
  }

  let data_: GeminiResponse;
  try {
    data_ = (await response.json()) as GeminiResponse;
  } catch (error) {
    if (isTimeoutError(error)) {
      console.error("[gemini] timeout durante leitura do corpo após", TIMEOUT_MS, "ms");
      throw new GenerationError("UPSTREAM_TIMEOUT");
    }
    console.error("[gemini] resposta não-JSON:", error);
    throw new GenerationError("UPSTREAM_ERROR");
  }

  if (data_.error) {
    console.error("[gemini] erro no corpo da resposta:", data_.error);
    const status = String(data_.error.code ?? data_.error.status ?? "");
    throw new GenerationError(
      status === "403" || data_.error.status === "PERMISSION_DENIED"
        ? "CONTENT_REJECTED"
        : "UPSTREAM_ERROR",
    );
  }

  const imageUrl = extractGeneratedImage(data_);
  if (!imageUrl) {
    console.error(
      "[gemini] resposta 200 sem imagem gerada reconhecida; corpo bruto:",
      JSON.stringify(data_).slice(0, 2000),
    );
    throw new GenerationError("UPSTREAM_ERROR");
  }
  return imageUrl;
}
