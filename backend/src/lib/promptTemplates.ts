export const promptTemplates = {
  style: {
    cinematic: "cinematic lighting, dramatic shadows, film grain, wide angle shot",
    anime: "anime style, vibrant colors, clean lineart, cel shaded",
    photorealistic: "photorealistic, 8k uhd, professional photography, dslr",
    painterly: "oil painting, brush strokes, artistic, impressionist style",
  },

  story: {
    hero: "epic hero journey, dramatic scene, triumphant moment",
    mystery: "mysterious atmosphere, fog, dim lighting, suspenseful",
    romance: "romantic setting, soft lighting, warm colors, intimate",
  },

  product: {
    ecommerce: "product photography, white background, studio lighting, sharp focus",
    lifestyle: "lifestyle shot, natural setting, ambient lighting",
    minimal: "minimalist composition, clean background, soft shadows",
  },
};

export function applyTemplate(base: string, category: string, variant: string): string {
  const template = promptTemplates[category as keyof typeof promptTemplates]?.[variant];
  return template ? `${base}, ${template}` : base;
}
