import type { Style } from "./styles";

/**
 * Instrução base de fidelidade estrutural (FR-008 / SC-004): o modelo deve
 * preservar a arquitetura do cômodo e mudar apenas a decoração.
 */
const STRUCTURAL_FIDELITY_INSTRUCTIONS =
  "Redesign the interior decoration of the room in the attached photo. " +
  "Strictly preserve the room's architecture and geometry: keep the same layout, walls, windows, doors, " +
  "ceiling, floor plan and camera perspective as in the original photo. " +
  "Only change furniture, colors, materials, textiles, lighting fixtures and decorative elements. " +
  "The result must be a photorealistic photo of the same room, taken from the same position and angle.";

/** Monta o prompt final: fidelidade estrutural + estilo + requisitos do usuário. */
export function buildPrompt(
  style: Style,
  additionalRequirements?: string,
): string {
  const parts = [
    STRUCTURAL_FIDELITY_INSTRUCTIONS,
    `Apply this interior design style: ${style.promptFragment}`,
  ];
  const requirements = additionalRequirements?.trim();
  if (requirements) {
    parts.push(
      `Additional requirements from the client, follow them faithfully: ${requirements}`,
    );
  }
  return parts.join("\n\n");
}
