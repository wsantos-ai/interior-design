// @vitest-environment node
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { POST } from "@/app/api/generate/route";

const VALID_DATA_URL = "data:image/png;base64,iVBORw0KGgoAAA==";
const GENERATED_DATA_URL = "data:image/png;base64,QUJDREVG";

function makeRequest(body: unknown): Request {
  return new Request("http://localhost/api/generate", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: typeof body === "string" ? body : JSON.stringify(body),
  });
}

function geminiSuccess() {
  return new Response(
    JSON.stringify({
      steps: [
        {
          type: "model_output",
          content: [{ type: "image", mime_type: "image/png", data: "QUJDREVG" }],
        },
      ],
    }),
    { status: 200, headers: { "Content-Type": "application/json" } },
  );
}

const fetchMock = vi.fn();

beforeEach(() => {
  vi.stubEnv("GEMINI_API_KEY", "test-key");
  vi.stubGlobal("fetch", fetchMock);
  fetchMock.mockReset();
  vi.spyOn(console, "error").mockImplementation(() => {});
});

afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe("POST /api/generate — sucesso", () => {
  it("retorna 200 com a imagem gerada e o modelo", async () => {
    fetchMock.mockResolvedValueOnce(geminiSuccess());
    const response = await POST(
      makeRequest({
        image: VALID_DATA_URL,
        styleId: "modern",
        additionalRequirements: "sofá azul",
      }),
    );
    expect(response.status).toBe(200);
    const data = await response.json();
    expect(data.image).toBe(GENERATED_DATA_URL);
    expect(data.model).toBe("gemini-3.1-flash-lite-image");

    const [, init] = fetchMock.mock.calls[0];
    const upstreamBody = JSON.parse((init as RequestInit).body as string);
    expect(upstreamBody.model).toBe("gemini-3.1-flash-lite-image");
    expect(upstreamBody.response_format).toEqual([{ type: "image" }]);
    expect(upstreamBody.input[0].text).toContain("sofá azul");
    expect(upstreamBody.input[1].mime_type).toBe("image/png");
    expect(upstreamBody.input[1].data).toBe("iVBORw0KGgoAAA==");
  });
});

describe("POST /api/generate — validação (400)", () => {
  it.each([
    [
      "imagem inválida",
      { image: "não-é-data-url", styleId: "modern" },
      "INVALID_IMAGE",
    ],
    [
      "estilo fora do catálogo",
      { image: VALID_DATA_URL, styleId: "inexistente" },
      "INVALID_STYLE",
    ],
    [
      "requisitos muito longos",
      {
        image: VALID_DATA_URL,
        styleId: "modern",
        additionalRequirements: "a".repeat(1001),
      },
      "REQUIREMENTS_TOO_LONG",
    ],
  ])("rejeita %s", async (_label, body, expectedCode) => {
    const response = await POST(makeRequest(body));
    expect(response.status).toBe(400);
    const data = await response.json();
    expect(data.error.code).toBe(expectedCode);
    expect(typeof data.error.message).toBe("string");
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("rejeita corpo que não é JSON", async () => {
    const response = await POST(makeRequest("isto não é json"));
    expect(response.status).toBe(400);
    const data = await response.json();
    expect(data.error.code).toBe("INVALID_IMAGE");
  });
});

describe("POST /api/generate — erros do upstream", () => {
  const validBody = { image: VALID_DATA_URL, styleId: "modern" };

  it("mapeia 403 por bloqueio de segurança para 422 CONTENT_REJECTED", async () => {
    fetchMock.mockResolvedValueOnce(
      new Response(JSON.stringify({ error: { message: "Blocked by safety policy" } }), {
        status: 403,
      }),
    );
    const response = await POST(makeRequest(validBody));
    expect(response.status).toBe(422);
    expect((await response.json()).error.code).toBe("CONTENT_REJECTED");
  });

  it("mapeia 403 de permissão (chave/modelo inválido) para 502 UPSTREAM_ERROR", async () => {
    fetchMock.mockResolvedValueOnce(
      new Response(JSON.stringify({ error: { message: "PERMISSION_DENIED" } }), {
        status: 403,
      }),
    );
    const response = await POST(makeRequest(validBody));
    expect(response.status).toBe(502);
    expect((await response.json()).error.code).toBe("UPSTREAM_ERROR");
  });

  it("mapeia 5xx do upstream para 502 UPSTREAM_ERROR", async () => {
    fetchMock.mockResolvedValueOnce(new Response("boom", { status: 500 }));
    const response = await POST(makeRequest(validBody));
    expect(response.status).toBe(502);
    expect((await response.json()).error.code).toBe("UPSTREAM_ERROR");
  });

  it("mapeia resposta 200 sem imagem para 502 UPSTREAM_ERROR", async () => {
    fetchMock.mockResolvedValueOnce(
      new Response(JSON.stringify({ steps: [{ type: "model_output", content: [] }] }), {
        status: 200,
        headers: { "Content-Type": "application/json" },
      }),
    );
    const response = await POST(makeRequest(validBody));
    expect(response.status).toBe(502);
    expect((await response.json()).error.code).toBe("UPSTREAM_ERROR");
  });

  it("mapeia timeout para 504 UPSTREAM_TIMEOUT", async () => {
    const timeoutError = new Error("timeout");
    timeoutError.name = "TimeoutError";
    fetchMock.mockRejectedValueOnce(timeoutError);
    const response = await POST(makeRequest(validBody));
    expect(response.status).toBe(504);
    expect((await response.json()).error.code).toBe("UPSTREAM_TIMEOUT");
  });

  it("retorna 502 quando a GEMINI_API_KEY está ausente", async () => {
    vi.stubEnv("GEMINI_API_KEY", "");
    const response = await POST(makeRequest(validBody));
    expect(response.status).toBe(502);
    expect((await response.json()).error.code).toBe("UPSTREAM_ERROR");
    expect(fetchMock).not.toHaveBeenCalled();
  });
});
