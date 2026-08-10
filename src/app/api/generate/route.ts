import { NextResponse } from "next/server";
import {
  GenerationError,
  MODEL_ID,
  generateStyledImage,
  type GenerationErrorCode,
} from "@/lib/gemini";
import { buildPrompt } from "@/lib/prompt";
import { getStyleById } from "@/lib/styles";
import {
  ERROR_MESSAGES,
  validateGenerationRequest,
  type GenerationRequestBody,
} from "@/lib/validation";

// A geração de imagem pode levar bem mais que o padrão de 15s (Vercel/Node
// serverless). Alinhado ao TIMEOUT_MS de lib/gemini.ts.
export const maxDuration = 180;

/** Mapeamento de erros de geração para o contrato (contracts/generate-api.md). */
const GENERATION_ERROR_RESPONSES: Record<
  GenerationErrorCode,
  { status: number; message: string }
> = {
  CONTENT_REJECTED: {
    status: 422,
    message:
      "Não foi possível atender a esses requisitos. Ajuste o texto e tente novamente.",
  },
  UPSTREAM_ERROR: {
    status: 502,
    message: "Falha ao gerar a imagem. Tente novamente em instantes.",
  },
  UPSTREAM_TIMEOUT: {
    status: 504,
    message: "A geração demorou demais. Tente novamente.",
  },
};

export async function POST(request: Request): Promise<NextResponse> {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: { code: "INVALID_IMAGE", message: ERROR_MESSAGES.INVALID_IMAGE } },
      { status: 400 },
    );
  }

  const validationError = validateGenerationRequest(body);
  if (validationError) {
    return NextResponse.json({ error: validationError }, { status: 400 });
  }

  const { image, styleId, additionalRequirements } =
    body as GenerationRequestBody;
  const style = getStyleById(styleId)!;

  try {
    const generatedImage = await generateStyledImage(
      buildPrompt(style, additionalRequirements),
      image,
    );
    return NextResponse.json({ image: generatedImage, model: MODEL_ID });
  } catch (error) {
    if (error instanceof GenerationError) {
      const { status, message } = GENERATION_ERROR_RESPONSES[error.code];
      return NextResponse.json(
        { error: { code: error.code, message } },
        { status },
      );
    }
    console.error("[api/generate] erro inesperado:", error);
    return NextResponse.json(
      {
        error: {
          code: "INTERNAL_ERROR",
          message: "Erro inesperado. Tente novamente.",
        },
      },
      { status: 500 },
    );
  }
}
