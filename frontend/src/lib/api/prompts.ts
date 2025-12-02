import { PromptSuggestion } from "@/types";

// ═══════════════════════════════════════════════════════════════════
// GELİŞMİŞ PROMPT ÖNERİ SİSTEMİ
// Kategorilere göre özelleştirilmiş, gerçekçi prompt önerileri
// ═══════════════════════════════════════════════════════════════════

// Kategori bazlı prompt şablonları
const PROMPT_TEMPLATES = {
  portrait: [
    "Professional portrait photography, {subject}, studio lighting with softbox, shallow depth of field, 85mm lens, cinematic color grading, high-end fashion magazine quality",
    "Editorial portrait of {subject}, dramatic Rembrandt lighting, dark moody background, sharp focus on eyes, film grain, Hasselblad quality",
    "Natural light portrait, {subject}, golden hour, outdoor setting, bokeh background, warm tones, lifestyle photography style",
    "Black and white portrait, {subject}, high contrast, timeless elegance, fine art photography, museum quality print",
    "Environmental portrait, {subject}, contextual background, storytelling composition, documentary style, authentic emotion",
  ],
  landscape: [
    "Epic landscape photography, {subject}, golden hour, volumetric light rays, dramatic clouds, National Geographic quality, 8K resolution",
    "Moody landscape, {subject}, fog and mist, ethereal atmosphere, long exposure water, fine art nature photography",
    "Aerial landscape view, {subject}, drone perspective, patterns in nature, sunrise colors, cinematic wide shot",
    "Minimalist landscape, {subject}, negative space, serene composition, zen aesthetic, subtle color palette",
    "Storm chasing photography, {subject}, dramatic weather, lightning, dark clouds, powerful nature, action shot",
  ],
  architecture: [
    "Architectural photography, {subject}, blue hour, city lights, symmetrical composition, tilt-shift lens effect, premium quality",
    "Modern architecture, {subject}, geometric patterns, clean lines, minimalist design, brutalist aesthetic, dramatic shadows",
    "Interior architecture, {subject}, natural light flooding in, grand scale, luxurious materials, editorial style",
    "Urban architecture, {subject}, street level perspective, human scale, city life context, documentary approach",
    "Historic architecture, {subject}, preservation photography, heritage building, cultural significance, archival quality",
  ],
  product: [
    "Premium product photography, {subject}, studio lighting, floating effect, clean white background, e-commerce quality",
    "Lifestyle product shot, {subject}, in-context use, natural environment, aspirational setting, Instagram worthy",
    "Macro product detail, {subject}, extreme close-up, texture focus, premium materials visible, advertising quality",
    "Creative product photography, {subject}, unexpected angle, artistic composition, visual storytelling, campaign ready",
    "Technical product shot, {subject}, exploded view, components visible, engineering precision, industrial design showcase",
  ],
  food: [
    "Gourmet food photography, {subject}, overhead angle, styled composition, natural side lighting, editorial quality",
    "Restaurant dish presentation, {subject}, chef's table setting, steam rising, appetizing textures, Michelin star aesthetic",
    "Rustic food styling, {subject}, wooden surfaces, fresh ingredients, farm-to-table vibe, organic feel",
    "Food in motion, {subject}, pouring sauce, dynamic splash, frozen moment, high-speed photography",
    "Dessert photography, {subject}, sweet indulgence, perfect plating, candy colors, bakery advertisement quality",
  ],
  nature: [
    "Wildlife photography, {subject}, natural habitat, decisive moment, telephoto lens, National Geographic style",
    "Macro nature photography, {subject}, intricate details, morning dew, shallow depth of field, scientific precision",
    "Underwater nature, {subject}, crystal clear water, marine life, blue tones, ocean documentary quality",
    "Forest photography, {subject}, dappled sunlight, ancient trees, mystical atmosphere, fairy tale aesthetic",
    "Bird photography, {subject}, in flight action, sharp focus, clean background, ornithology documentation",
  ],
  abstract: [
    "Abstract art photography, {subject}, bold colors, geometric shapes, contemporary gallery piece, museum quality",
    "Light painting abstract, {subject}, long exposure, neon trails, cosmic feeling, experimental technique",
    "Texture abstract, {subject}, extreme close-up, pattern recognition, tactile quality, fine art print",
    "Motion blur abstract, {subject}, intentional camera movement, impressionistic style, artistic expression",
    "Reflections abstract, {subject}, water surface, distorted reality, dreamlike quality, surrealist influence",
  ],
  fashion: [
    "High fashion editorial, {subject}, avant-garde styling, dramatic lighting, Vogue magazine quality, runway ready",
    "Street fashion photography, {subject}, urban backdrop, candid style, trendy aesthetic, Instagram influencer vibe",
    "Fashion detail shot, {subject}, texture and fabric focus, luxury materials, craftsmanship visible, designer showcase",
    "Fashion campaign, {subject}, storytelling narrative, brand identity, aspirational lifestyle, advertising ready",
    "Vintage fashion editorial, {subject}, retro styling, nostalgic color grading, classic Hollywood glamour",
  ],
  scifi: [
    "Sci-fi concept art, {subject}, futuristic technology, neon lights, cyberpunk aesthetic, Blade Runner inspired",
    "Space exploration scene, {subject}, zero gravity, starfield background, astronaut perspective, Interstellar quality",
    "Alien world landscape, {subject}, bioluminescent flora, exotic atmosphere, otherworldly colors, Avatar inspired",
    "Dystopian cityscape, {subject}, massive structures, atmospheric pollution, gritty realism, cinematic scale",
    "Robot and AI scene, {subject}, humanoid androids, sleek design, blue accent lights, Ex Machina aesthetic",
  ],
  fantasy: [
    "Epic fantasy scene, {subject}, magical atmosphere, dramatic lighting, Lord of the Rings quality, cinematic composition",
    "Fairy tale illustration, {subject}, enchanted forest, whimsical creatures, storybook aesthetic, children's book quality",
    "Dark fantasy art, {subject}, gothic elements, mysterious mood, Game of Thrones inspired, gritty realism",
    "Magical creature portrait, {subject}, mythical beast, detailed scales/fur, fantasy realism, creature design",
    "Fantasy landscape, {subject}, floating islands, impossible architecture, dreamscape quality, surreal beauty",
  ],
};

// Kategorilere göre Unsplash görsel ID'leri (thumbnails için)
const CATEGORY_THUMBNAILS: Record<string, string[]> = {
  portrait: [
    "https://images.unsplash.com/photo-1531746020798-e6953c6e8e04?w=256&h=256&fit=crop",
    "https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=256&h=256&fit=crop",
    "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=256&h=256&fit=crop",
    "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=256&h=256&fit=crop",
  ],
  landscape: [
    "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=256&h=256&fit=crop",
    "https://images.unsplash.com/photo-1469474968028-56623f02e42e?w=256&h=256&fit=crop",
    "https://images.unsplash.com/photo-1501785888041-af3ef285b470?w=256&h=256&fit=crop",
    "https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=256&h=256&fit=crop",
  ],
  architecture: [
    "https://images.unsplash.com/photo-1486325212027-8081e485255e?w=256&h=256&fit=crop",
    "https://images.unsplash.com/photo-1487958449943-2429e8be8625?w=256&h=256&fit=crop",
    "https://images.unsplash.com/photo-1518005020951-eccb494ad742?w=256&h=256&fit=crop",
    "https://images.unsplash.com/photo-1545558014-8692077e9b5c?w=256&h=256&fit=crop",
  ],
  product: [
    "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=256&h=256&fit=crop",
    "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=256&h=256&fit=crop",
    "https://images.unsplash.com/photo-1526170375885-4d8ecf77b99f?w=256&h=256&fit=crop",
    "https://images.unsplash.com/photo-1572635196237-14b3f281503f?w=256&h=256&fit=crop",
  ],
  food: [
    "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=256&h=256&fit=crop",
    "https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=256&h=256&fit=crop",
    "https://images.unsplash.com/photo-1540189549336-e6e99c3679fe?w=256&h=256&fit=crop",
    "https://images.unsplash.com/photo-1567620905732-2d1ec7ab7445?w=256&h=256&fit=crop",
  ],
  nature: [
    "https://images.unsplash.com/photo-1518837695005-2083093ee35b?w=256&h=256&fit=crop",
    "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=256&h=256&fit=crop",
    "https://images.unsplash.com/photo-1470071459604-3b5ec3a7fe05?w=256&h=256&fit=crop",
    "https://images.unsplash.com/photo-1441974231531-c6227db76b6e?w=256&h=256&fit=crop",
  ],
  abstract: [
    "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=256&h=256&fit=crop",
    "https://images.unsplash.com/photo-1579546929518-9e396f3cc809?w=256&h=256&fit=crop",
    "https://images.unsplash.com/photo-1557682250-33bd709cbe85?w=256&h=256&fit=crop",
    "https://images.unsplash.com/photo-1550745165-9bc0b252726f?w=256&h=256&fit=crop",
  ],
  fashion: [
    "https://images.unsplash.com/photo-1509631179647-0177331693ae?w=256&h=256&fit=crop",
    "https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?w=256&h=256&fit=crop",
    "https://images.unsplash.com/photo-1469334031218-e382a71b716b?w=256&h=256&fit=crop",
    "https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=256&h=256&fit=crop",
  ],
  scifi: [
    "https://images.unsplash.com/photo-1451187580459-43490279c0fa?w=256&h=256&fit=crop",
    "https://images.unsplash.com/photo-1446776811953-b23d57bd21aa?w=256&h=256&fit=crop",
    "https://images.unsplash.com/photo-1462331940025-496dfbfc7564?w=256&h=256&fit=crop",
    "https://images.unsplash.com/photo-1419242902214-272b3f66ee7a?w=256&h=256&fit=crop",
  ],
  fantasy: [
    "https://images.unsplash.com/photo-1518709268805-4e9042af9f23?w=256&h=256&fit=crop",
    "https://images.unsplash.com/photo-1502136969935-8d8eef54d77b?w=256&h=256&fit=crop",
    "https://images.unsplash.com/photo-1534447677768-be436bb09401?w=256&h=256&fit=crop",
    "https://images.unsplash.com/photo-1507400492013-162706c8c05e?w=256&h=256&fit=crop",
  ],
};

// Model isimleri
const AI_MODELS = ["midjourney", "stable-diffusion", "dall-e", "leonardo", "runway"];

// ═══════════════════════════════════════════════════════════════════
// ANA FONKSİYONLAR
// ═══════════════════════════════════════════════════════════════════

// Sorguya göre kategori tespit et
function detectCategory(query: string): keyof typeof PROMPT_TEMPLATES {
  const lowerQuery = query.toLowerCase();
  
  const categoryKeywords: Record<string, string[]> = {
    portrait: ["portrait", "face", "person", "headshot", "selfie", "yüz", "portre"],
    landscape: ["landscape", "mountain", "nature", "sunset", "sunrise", "manzara", "dağ", "doğa"],
    architecture: ["building", "architecture", "city", "urban", "interior", "bina", "mimari", "şehir"],
    product: ["product", "item", "object", "gadget", "device", "ürün", "nesne"],
    food: ["food", "dish", "meal", "restaurant", "cooking", "yemek", "yiyecek"],
    nature: ["wildlife", "animal", "bird", "flower", "forest", "hayvan", "kuş", "çiçek", "orman"],
    abstract: ["abstract", "pattern", "texture", "geometric", "soyut", "desen"],
    fashion: ["fashion", "style", "clothing", "model", "runway", "moda", "giyim"],
    scifi: ["scifi", "sci-fi", "future", "space", "robot", "cyber", "uzay", "gelecek"],
    fantasy: ["fantasy", "magic", "dragon", "fairy", "wizard", "fantastik", "büyü", "ejderha"],
  };
  
  for (const [category, keywords] of Object.entries(categoryKeywords)) {
    if (keywords.some(keyword => lowerQuery.includes(keyword))) {
      return category as keyof typeof PROMPT_TEMPLATES;
    }
  }
  
  // Varsayılan
  const categories = Object.keys(PROMPT_TEMPLATES) as (keyof typeof PROMPT_TEMPLATES)[];
  return categories[Math.floor(Math.random() * categories.length)];
}

// Sorgudan prompt oluştur
function generatePromptFromQuery(query: string, template: string): string {
  return template.replace("{subject}", query);
}

// Rastgele beğeni sayısı
function randomLikes(): number {
  return Math.floor(Math.random() * 5000) + 500;
}

// Rastgele thumbnail
function getRandomThumbnail(category: string): string {
  const thumbnails = CATEGORY_THUMBNAILS[category] || CATEGORY_THUMBNAILS.abstract;
  return thumbnails[Math.floor(Math.random() * thumbnails.length)];
}

// Rastgele model
function getRandomModel(): string {
  return AI_MODELS[Math.floor(Math.random() * AI_MODELS.length)];
}

// ═══════════════════════════════════════════════════════════════════
// EXPORT FONKSİYONLAR
// ═══════════════════════════════════════════════════════════════════

export async function fetchPromptSuggestions(query: string): Promise<PromptSuggestion[]> {
  // Simüle edilmiş API gecikmesi
  await new Promise((resolve) => setTimeout(resolve, 500 + Math.random() * 500));
  
  const category = detectCategory(query);
  const templates = PROMPT_TEMPLATES[category];
  
  const suggestions: PromptSuggestion[] = templates.slice(0, 4).map((template, index) => ({
    id: `suggestion_${Date.now()}_${index}`,
    prompt: generatePromptFromQuery(query, template),
    thumbnail: getRandomThumbnail(category),
    likes: randomLikes(),
    model: getRandomModel(),
  }));
  
  return suggestions;
}

export async function fetchRandomPrompts(count: number = 5): Promise<PromptSuggestion[]> {
  const themes = [
    "futuristic city at night",
    "mystical enchanted forest",
    "luxury penthouse interior",
    "dramatic desert landscape",
    "underwater coral reef",
    "space station orbiting Earth",
    "medieval castle at sunset",
    "neon-lit Tokyo streets",
    "serene mountain lake",
    "cyberpunk android portrait",
  ];
  
  const randomTheme = themes[Math.floor(Math.random() * themes.length)];
  const suggestions = await fetchPromptSuggestions(randomTheme);
  return suggestions.slice(0, count);
}

export async function getAutocompleteSuggestions(partial: string): Promise<string[]> {
  // Simüle edilmiş gecikme
  await new Promise((resolve) => setTimeout(resolve, 100));
  
  const completions = [
    `${partial}, cinematic lighting, 8K resolution`,
    `${partial}, photorealistic, highly detailed`,
    `${partial}, dramatic atmosphere, moody`,
    `${partial}, golden hour, soft shadows`,
    `${partial}, professional photography`,
    `${partial}, trending on artstation`,
    `${partial}, award-winning composition`,
    `${partial}, octane render, unreal engine`,
  ];
  
  return completions.slice(0, 5);
}

// Kategori bazlı öneriler
export async function fetchSuggestionsByCategory(
  category: keyof typeof PROMPT_TEMPLATES
): Promise<PromptSuggestion[]> {
  await new Promise((resolve) => setTimeout(resolve, 300));
  
  const templates = PROMPT_TEMPLATES[category];
  const sampleSubjects: Record<string, string[]> = {
    portrait: ["a mysterious woman", "an elderly man", "a child laughing"],
    landscape: ["snow-capped mountains", "tropical beach sunset", "autumn forest"],
    architecture: ["modern skyscraper", "ancient temple", "cozy cabin"],
    product: ["luxury watch", "smartphone", "perfume bottle"],
    food: ["gourmet steak", "artisan pizza", "colorful sushi platter"],
    nature: ["majestic eagle", "colorful butterfly", "blooming cherry blossom"],
    abstract: ["flowing liquid metal", "crystalline structures", "infinite fractal patterns"],
    fashion: ["haute couture gown", "street style outfit", "vintage accessories"],
    scifi: ["alien spacecraft", "futuristic cityscape", "robotic companion"],
    fantasy: ["fire-breathing dragon", "enchanted castle", "mystical portal"],
  };
  
  const subjects = sampleSubjects[category] || ["beautiful scene"];
  
  return templates.slice(0, 3).map((template, index) => ({
    id: `cat_${category}_${Date.now()}_${index}`,
    prompt: generatePromptFromQuery(subjects[index] || subjects[0], template),
    thumbnail: getRandomThumbnail(category),
    likes: randomLikes(),
    model: getRandomModel(),
  }));
}

// Trend promptlar
export async function fetchTrendingPrompts(): Promise<PromptSuggestion[]> {
  await new Promise((resolve) => setTimeout(resolve, 400));
  
  const trendingPrompts = [
    {
      prompt: "A hyperrealistic portrait of a cyberpunk samurai, neon reflections on chrome armor, rainy Tokyo streets background, cinematic lighting, 8K, trending on artstation",
      category: "scifi",
    },
    {
      prompt: "Enchanted forest with bioluminescent mushrooms, fairy dust particles, magical atmosphere, fantasy art, detailed illustration, dreamlike quality",
      category: "fantasy",
    },
    {
      prompt: "Minimalist Scandinavian interior, floor-to-ceiling windows, morning light, cozy hygge aesthetic, architectural photography, editorial quality",
      category: "architecture",
    },
    {
      prompt: "Epic mountain landscape at golden hour, dramatic clouds, reflection in alpine lake, National Geographic quality, panoramic view",
      category: "landscape",
    },
    {
      prompt: "High fashion editorial portrait, avant-garde makeup, dramatic studio lighting, Vogue magazine cover quality, haute couture aesthetic",
      category: "fashion",
    },
  ];
  
  return trendingPrompts.map((item, index) => ({
    id: `trending_${Date.now()}_${index}`,
    prompt: item.prompt,
    thumbnail: getRandomThumbnail(item.category),
    likes: randomLikes() + 3000, // Trend olanlar daha popüler
    model: getRandomModel(),
  }));
}

