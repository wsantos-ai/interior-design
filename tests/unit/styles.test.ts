import { describe, expect, it } from "vitest";
import { STYLES, getStyleById } from "@/lib/styles";

describe("catálogo de estilos", () => {
  it("contém os 8 estilos definidos no data-model", () => {
    expect(STYLES.map((style) => style.id)).toEqual([
      "modern",
      "minimalist",
      "scandinavian",
      "industrial",
      "boho",
      "classic",
      "rustic",
      "luxury-contemporary",
    ]);
  });

  it("tem ids únicos", () => {
    const ids = STYLES.map((style) => style.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it("tem todos os campos obrigatórios preenchidos", () => {
    for (const style of STYLES) {
      expect(style.id).toMatch(/^[a-z0-9-]+$/);
      expect(style.name.length).toBeGreaterThan(0);
      expect(style.description.length).toBeGreaterThan(0);
      expect(style.promptFragment.length).toBeGreaterThan(20);
    }
  });
});

describe("getStyleById", () => {
  it("retorna o estilo quando o id existe", () => {
    expect(getStyleById("boho")?.name).toBe("Boho");
  });

  it("retorna undefined para id desconhecido", () => {
    expect(getStyleById("art-deco")).toBeUndefined();
  });
});
