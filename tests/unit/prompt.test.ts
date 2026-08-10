import { describe, expect, it } from "vitest";
import { buildPrompt } from "@/lib/prompt";
import { getStyleById } from "@/lib/styles";

const style = getStyleById("scandinavian")!;

describe("buildPrompt", () => {
  it("sempre inclui as instruções de fidelidade estrutural", () => {
    const prompt = buildPrompt(style);
    expect(prompt).toContain("preserve the room's architecture");
    expect(prompt).toContain("camera perspective");
    expect(prompt).toContain("photorealistic");
  });

  it("inclui o fragmento do estilo selecionado", () => {
    expect(buildPrompt(style)).toContain(style.promptFragment);
  });

  it("incorpora os requisitos adicionais quando informados", () => {
    const prompt = buildPrompt(style, "paredes em tom verde-oliva");
    expect(prompt).toContain("Additional requirements");
    expect(prompt).toContain("paredes em tom verde-oliva");
  });

  it("omite a seção de requisitos quando vazios ou só espaços", () => {
    expect(buildPrompt(style)).not.toContain("Additional requirements");
    expect(buildPrompt(style, "   ")).not.toContain("Additional requirements");
  });
});
