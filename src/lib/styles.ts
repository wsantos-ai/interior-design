export type Style = {
  /** Identificador único usado no contrato da API (kebab-case). */
  id: string;
  /** Nome exibido na UI, em português. */
  name: string;
  /** Frase curta para o card de seleção. */
  description: string;
  /** Descrição rica do estilo, em inglês, injetada no prompt do modelo. */
  promptFragment: string;
};

export const STYLES: readonly Style[] = [
  {
    id: "modern",
    name: "Moderno",
    description: "Linhas retas, cores neutras e ambientes despojados.",
    promptFragment:
      "Modern interior design: clean straight lines, a neutral color palette with bold accent pieces, " +
      "sleek low-profile furniture, glass and polished metal details, uncluttered surfaces and recessed lighting.",
  },
  {
    id: "minimalist",
    name: "Minimalista",
    description: "O essencial, com muito espaço livre e paleta clara.",
    promptFragment:
      "Minimalist interior design: only essential furniture, generous empty space, a restrained palette of " +
      "white, beige and soft gray, hidden storage, matte surfaces and a serene, clutter-free atmosphere.",
  },
  {
    id: "scandinavian",
    name: "Escandinavo",
    description: "Madeira clara, tons suaves e aconchego funcional.",
    promptFragment:
      "Scandinavian interior design: light woods like birch and pine, white walls, soft pastel accents, " +
      "cozy wool and linen textiles, functional simple furniture, abundant natural light and hygge warmth.",
  },
  {
    id: "industrial",
    name: "Industrial",
    description: "Tijolo aparente, metal e concreto com ar urbano.",
    promptFragment:
      "Industrial interior design: exposed brick and raw concrete textures, black steel frames and pipes, " +
      "reclaimed wood furniture, Edison bulb lighting, leather accents and an urban loft character.",
  },
  {
    id: "boho",
    name: "Boho",
    description: "Camadas de texturas, plantas e cores vibrantes.",
    promptFragment:
      "Bohemian (boho) interior design: layered rugs and textiles with ethnic patterns, rattan and macramé, " +
      "plenty of potted plants, warm earthy and jewel tones, eclectic decor collected over time and a relaxed vibe.",
  },
  {
    id: "classic",
    name: "Clássico",
    description: "Elegância atemporal com detalhes refinados.",
    promptFragment:
      "Classic traditional interior design: elegant symmetric layout, wood furniture with refined carved details, " +
      "crown molding and wainscoting, damask or striped upholstery, a warm sophisticated palette and timeless charm.",
  },
  {
    id: "rustic",
    name: "Rústico",
    description: "Madeira de demolição, pedra e tons terrosos.",
    promptFragment:
      "Rustic interior design: reclaimed rough-hewn wood, natural stone surfaces, earthy warm tones, " +
      "handcrafted furniture, woven baskets, vintage farmhouse accents and a cozy countryside feeling.",
  },
  {
    id: "luxury-contemporary",
    name: "Contemporâneo Luxo",
    description: "Materiais nobres, brilho sutil e sofisticação.",
    promptFragment:
      "Luxury contemporary interior design: noble materials such as marble, velvet and brushed brass, " +
      "statement lighting fixtures, rich layered neutrals with gold accents, plush textures and a refined hotel-like sophistication.",
  },
];

export function getStyleById(id: string): Style | undefined {
  return STYLES.find((style) => style.id === id);
}
