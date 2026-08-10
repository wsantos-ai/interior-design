import { describe, expect, it } from "vitest";
import {
  MAX_IMAGE_BYTES,
  MAX_REQUIREMENTS_LENGTH,
  validateGenerationRequest,
  validateImageDataUrl,
  validateImageFile,
} from "@/lib/validation";

const VALID_DATA_URL = "data:image/png;base64,iVBORw0KGgoAAA==";

describe("validateImageFile", () => {
  it("aceita JPEG, PNG e WebP dentro do limite", () => {
    expect(validateImageFile("image/jpeg", 1024)).toBeNull();
    expect(validateImageFile("image/png", MAX_IMAGE_BYTES)).toBeNull();
    expect(validateImageFile("image/webp", 500)).toBeNull();
  });

  it("rejeita MIME não permitido", () => {
    expect(validateImageFile("application/pdf", 1024)?.code).toBe(
      "INVALID_IMAGE",
    );
    expect(validateImageFile("image/gif", 1024)?.code).toBe("INVALID_IMAGE");
  });

  it("rejeita arquivos acima de 10 MB ou vazios", () => {
    expect(validateImageFile("image/jpeg", MAX_IMAGE_BYTES + 1)?.code).toBe(
      "INVALID_IMAGE",
    );
    expect(validateImageFile("image/jpeg", 0)?.code).toBe("INVALID_IMAGE");
  });
});

describe("validateImageDataUrl", () => {
  it("aceita data URL válida de imagem permitida", () => {
    expect(validateImageDataUrl(VALID_DATA_URL)).toBeNull();
  });

  it("rejeita valores que não são data URL", () => {
    expect(validateImageDataUrl("https://example.com/foto.png")?.code).toBe(
      "INVALID_IMAGE",
    );
    expect(validateImageDataUrl(42)?.code).toBe("INVALID_IMAGE");
    expect(validateImageDataUrl(undefined)?.code).toBe("INVALID_IMAGE");
  });

  it("rejeita MIME não permitido e base64 vazio", () => {
    expect(validateImageDataUrl("data:text/plain;base64,QUJD")?.code).toBe(
      "INVALID_IMAGE",
    );
    expect(validateImageDataUrl("data:image/png;base64,")?.code).toBe(
      "INVALID_IMAGE",
    );
  });

  it("rejeita imagem cujo conteúdo decodificado excede 10 MB", () => {
    // 14 MiB de base64 ≈ 10,5 MiB decodificados (> limite de 10 MiB)
    const oversized = `data:image/png;base64,${"A".repeat(14 * 1024 * 1024)}`;
    expect(validateImageDataUrl(oversized)?.code).toBe("INVALID_IMAGE");
  });
});

describe("validateGenerationRequest", () => {
  const validBody = { image: VALID_DATA_URL, styleId: "scandinavian" };

  it("aceita payload válido com e sem requisitos adicionais", () => {
    expect(validateGenerationRequest(validBody)).toBeNull();
    expect(
      validateGenerationRequest({
        ...validBody,
        additionalRequirements: "sofá azul",
      }),
    ).toBeNull();
    expect(
      validateGenerationRequest({
        ...validBody,
        additionalRequirements: "a".repeat(MAX_REQUIREMENTS_LENGTH),
      }),
    ).toBeNull();
  });

  it("rejeita corpo sem imagem válida", () => {
    expect(validateGenerationRequest(null)?.code).toBe("INVALID_IMAGE");
    expect(
      validateGenerationRequest({ styleId: "scandinavian" })?.code,
    ).toBe("INVALID_IMAGE");
  });

  it("rejeita estilo ausente ou fora do catálogo", () => {
    expect(
      validateGenerationRequest({ image: VALID_DATA_URL })?.code,
    ).toBe("INVALID_STYLE");
    expect(
      validateGenerationRequest({ image: VALID_DATA_URL, styleId: "gótico" })
        ?.code,
    ).toBe("INVALID_STYLE");
  });

  it("rejeita requisitos adicionais acima de 1000 caracteres", () => {
    expect(
      validateGenerationRequest({
        ...validBody,
        additionalRequirements: "a".repeat(MAX_REQUIREMENTS_LENGTH + 1),
      })?.code,
    ).toBe("REQUIREMENTS_TOO_LONG");
  });
});
