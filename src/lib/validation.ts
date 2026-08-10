import { getStyleById } from "./styles";

export const ALLOWED_MIME_TYPES = ["image/jpeg", "image/png", "image/webp"] as const;
export const MAX_IMAGE_BYTES = 10 * 1024 * 1024; // 10 MB (FR-001)
export const MAX_REQUIREMENTS_LENGTH = 1000;

export type ValidationErrorCode =
  | "INVALID_IMAGE"
  | "INVALID_STYLE"
  | "REQUIREMENTS_TOO_LONG";

export type ValidationError = {
  code: ValidationErrorCode;
  message: string;
};

/** Mensagens exibíveis ao usuário, conforme contracts/generate-api.md. */
export const ERROR_MESSAGES: Record<ValidationErrorCode, string> = {
  INVALID_IMAGE: "A imagem deve ser JPEG, PNG ou WebP com até 10 MB.",
  INVALID_STYLE: "Selecione um estilo válido.",
  REQUIREMENTS_TOO_LONG:
    "Os requisitos adicionais devem ter no máximo 1000 caracteres.",
};

function invalid(code: ValidationErrorCode): ValidationError {
  return { code, message: ERROR_MESSAGES[code] };
}

/** Validação no cliente, antes da leitura do arquivo (FR-001/FR-002). */
export function validateImageFile(
  mimeType: string,
  sizeBytes: number,
): ValidationError | null {
  if (!(ALLOWED_MIME_TYPES as readonly string[]).includes(mimeType)) {
    return invalid("INVALID_IMAGE");
  }
  if (sizeBytes <= 0 || sizeBytes > MAX_IMAGE_BYTES) {
    return invalid("INVALID_IMAGE");
  }
  return null;
}

/**
 * Valida uma data URL base64 (formato, MIME permitido e tamanho decodificado).
 * Usada no servidor como defesa em profundidade e no cliente após o FileReader.
 */
export function validateImageDataUrl(dataUrl: unknown): ValidationError | null {
  if (typeof dataUrl !== "string" || !dataUrl.startsWith("data:")) {
    return invalid("INVALID_IMAGE");
  }
  const separator = ";base64,";
  const separatorIndex = dataUrl.indexOf(separator);
  if (separatorIndex === -1) {
    return invalid("INVALID_IMAGE");
  }
  const mimeType = dataUrl.slice("data:".length, separatorIndex);
  if (!(ALLOWED_MIME_TYPES as readonly string[]).includes(mimeType)) {
    return invalid("INVALID_IMAGE");
  }
  const base64 = dataUrl.slice(separatorIndex + separator.length);
  if (base64.length === 0) {
    return invalid("INVALID_IMAGE");
  }
  const padding = base64.endsWith("==") ? 2 : base64.endsWith("=") ? 1 : 0;
  const decodedBytes = (base64.length * 3) / 4 - padding;
  if (decodedBytes <= 0 || decodedBytes > MAX_IMAGE_BYTES) {
    return invalid("INVALID_IMAGE");
  }
  return null;
}

export type GenerationRequestBody = {
  image: string;
  styleId: string;
  additionalRequirements?: string;
};

/**
 * Valida o payload do POST /api/generate no servidor.
 * Retorna o primeiro erro encontrado ou null quando o corpo é válido.
 */
export function validateGenerationRequest(
  body: unknown,
): ValidationError | null {
  if (body === null || typeof body !== "object") {
    return invalid("INVALID_IMAGE");
  }
  const { image, styleId, additionalRequirements } =
    body as Partial<GenerationRequestBody>;

  const imageError = validateImageDataUrl(image);
  if (imageError) {
    return imageError;
  }
  if (typeof styleId !== "string" || !getStyleById(styleId)) {
    return invalid("INVALID_STYLE");
  }
  if (
    additionalRequirements !== undefined &&
    (typeof additionalRequirements !== "string" ||
      additionalRequirements.length > MAX_REQUIREMENTS_LENGTH)
  ) {
    return invalid("REQUIREMENTS_TOO_LONG");
  }
  return null;
}
