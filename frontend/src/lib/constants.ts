import { ProviderInfo, PromptConfig } from "@/types";

// ═══════════════════════════════════════════════════════════════════
// PROVIDERS
// ═══════════════════════════════════════════════════════════════════

export const PROVIDERS: ProviderInfo[] = [
  {
    id: "midjourney",
    value: "midjourney",
    name: "Midjourney",
    label: "Midjourney",
    icon: "◆",
    color: "#5865F2",
    description: "Yüksek kaliteli sanat eserleri ve fotogerçekçi görüntüler",
  },
  {
    id: "gemini",
    value: "gemini",
    name: "Google Gemini",
    label: "Gemini",
    icon: "✦",
    color: "#4285F4",
    description: "Açıklayıcı prompt'larla detaylı görüntüler",
  },
  {
    id: "kling",
    value: "kling",
    name: "Kling AI",
    label: "Kling",
    icon: "▶",
    color: "#FF6B6B",
    description: "Video ve hareketli içerik üretimi",
  },
  {
    id: "leonardo",
    value: "leonardo",
    name: "Leonardo AI",
    label: "Leonardo",
    icon: "🎨",
    color: "#9333EA",
    description: "Yaratıcı ve stilize görsel üretimi",
  },
  {
    id: "generic",
    value: "generic",
    name: "Generic",
    label: "Generic",
    icon: "○",
    color: "#71717a",
    description: "Tüm platformlar için genel format",
  },
];

// ═══════════════════════════════════════════════════════════════════
// SCENE OPTIONS
// ═══════════════════════════════════════════════════════════════════

export const SCENE_CATEGORIES = [
  { value: "desert", label: "Çöl", icon: "🏜️" },
  { value: "city", label: "Şehir", icon: "🏙️" },
  { value: "forest", label: "Orman", icon: "🌲" },
  { value: "interior", label: "İç Mekan", icon: "🏠" },
  { value: "exterior", label: "Dış Mekan", icon: "🏛️" },
  { value: "space", label: "Uzay", icon: "🚀" },
  { value: "ocean", label: "Okyanus", icon: "🌊" },
  { value: "mountain", label: "Dağ", icon: "⛰️" },
  { value: "other", label: "Diğer", icon: "✨" },
];

export const WEATHER_OPTIONS = [
  { value: "clear", label: "Açık", icon: "☀️", preview: "/previews/weather/clear.jpg" },
  { value: "overcast", label: "Bulutlu", icon: "☁️", preview: "/previews/weather/overcast.jpg" },
  { value: "storm", label: "Fırtına", icon: "⛈️", preview: "/previews/weather/storm.jpg" },
  { value: "fog", label: "Sisli", icon: "🌫️", preview: "/previews/weather/fog.jpg" },
  { value: "rain", label: "Yağmur", icon: "🌧️", preview: "/previews/weather/rain.jpg" },
  { value: "snow", label: "Kar", icon: "❄️", preview: "/previews/weather/snow.jpg" },
  { value: "sandstorm", label: "Kum Fırtınası", icon: "🌪️", preview: "/previews/weather/sandstorm.jpg" },
];

export const TIME_OF_DAY_OPTIONS = [
  { value: "sunrise", label: "Gün Doğumu", icon: "🌅", color: "#FFB347" },
  { value: "golden_hour", label: "Altın Saat", icon: "🌄", color: "#FFD700" },
  { value: "noon", label: "Öğle", icon: "☀️", color: "#FFFACD" },
  { value: "blue_hour", label: "Mavi Saat", icon: "🌆", color: "#4169E1" },
  { value: "sunset", label: "Gün Batımı", icon: "🌇", color: "#FF6347" },
  { value: "night", label: "Gece", icon: "🌙", color: "#191970" },
];

export const ATMOSPHERE_OPTIONS = [
  { value: "cinematic", label: "Sinematik", icon: "🎬" },
  { value: "dystopian", label: "Distopik", icon: "🏚️" },
  { value: "utopian", label: "Ütopik", icon: "🌈" },
  { value: "mystical", label: "Mistik", icon: "✨" },
  { value: "peaceful", label: "Huzurlu", icon: "🕊️" },
  { value: "tense", label: "Gergin", icon: "😰" },
  { value: "romantic", label: "Romantik", icon: "💕" },
  { value: "horror", label: "Korku", icon: "👻" },
];

// ═══════════════════════════════════════════════════════════════════
// LIGHTING OPTIONS
// ═══════════════════════════════════════════════════════════════════

export const LIGHTING_TYPES = [
  { value: "soft", label: "Yumuşak", icon: "💡", description: "Gölgeler yumuşak, geçişler doğal" },
  { value: "hard", label: "Sert", icon: "🔦", description: "Keskin gölgeler, yüksek kontrast" },
  { value: "backlit", label: "Arka Işık", icon: "🌟", description: "Arkadan aydınlatma, siluet efekti" },
  { value: "rim", label: "Kenar Işık", icon: "✨", description: "Kenarları vurgulayan ışık" },
  { value: "dramatic", label: "Dramatik", icon: "🎭", description: "Yoğun kontrastlar, güçlü gölgeler" },
  { value: "ambient", label: "Ortam", icon: "🌤️", description: "Doğal, yaygın aydınlatma" },
];

export const LIGHT_SOURCES = [
  { value: "sun", label: "Güneş", icon: "☀️" },
  { value: "moon", label: "Ay", icon: "🌙" },
  { value: "neon", label: "Neon", icon: "💜" },
  { value: "street_lamps", label: "Sokak Lambası", icon: "🏮" },
  { value: "studio", label: "Stüdyo", icon: "📸" },
  { value: "candle", label: "Mum", icon: "🕯️" },
  { value: "fire", label: "Ateş", icon: "🔥" },
  { value: "screen", label: "Ekran", icon: "📺" },
];

export const LIGHT_TEMPERATURES = [
  { value: "warm", label: "Sıcak (3000K)", color: "#FF9800" },
  { value: "neutral", label: "Nötr (5000K)", color: "#FFFFFF" },
  { value: "cool", label: "Soğuk (7000K)", color: "#64B5F6" },
];

// ═══════════════════════════════════════════════════════════════════
// CAMERA OPTIONS
// ═══════════════════════════════════════════════════════════════════

export const CAMERA_ANGLES = [
  { value: "eye_level", label: "Göz Hizası", icon: "👁️", description: "Normal bakış açısı" },
  { value: "low_angle", label: "Alçak Açı", icon: "⬆️", description: "Aşağıdan yukarı, güç hissi" },
  { value: "high_angle", label: "Yüksek Açı", icon: "⬇️", description: "Yukarıdan aşağı, kırılganlık" },
  { value: "dutch_angle", label: "Dutch Açı", icon: "↗️", description: "Eğik kadraj, gerilim" },
  { value: "bird_view", label: "Kuşbakışı", icon: "🦅", description: "Tepeden görünüm" },
  { value: "worm_view", label: "Yerden", icon: "🐛", description: "Yere yakın bakış" },
];

export const CAMERA_LEVELS = [
  { value: "aerial", label: "Havadan", icon: "✈️" },
  { value: "eye", label: "Göz", icon: "👁️" },
  { value: "shoulder", label: "Omuz", icon: "🙆" },
  { value: "hip", label: "Kalça", icon: "🧍" },
  { value: "knee", label: "Diz", icon: "🧎" },
  { value: "ground", label: "Yer", icon: "⬇️" },
];

export const LENS_OPTIONS = [
  { value: 14, label: "14mm", type: "Ultra Wide", description: "Dramatik perspektif" },
  { value: 24, label: "24mm", type: "Wide", description: "Geniş alan, mimari" },
  { value: 35, label: "35mm", type: "Standard Wide", description: "Doğal görünüm" },
  { value: 50, label: "50mm", type: "Normal", description: "İnsan gözü gibi" },
  { value: 85, label: "85mm", type: "Portrait", description: "Portre, bokeh" },
  { value: 135, label: "135mm", type: "Telephoto", description: "Sıkıştırılmış perspektif" },
  { value: 200, label: "200mm", type: "Long Telephoto", description: "Uzak objeler" },
];

export const ASPECT_RATIOS = [
  { value: "1:1", label: "1:1 Kare", icon: "⬜", use: "Instagram, sosyal medya" },
  { value: "4:3", label: "4:3", icon: "📺", use: "Klasik TV formatı" },
  { value: "3:2", label: "3:2", icon: "📷", use: "Fotoğraf standart" },
  { value: "16:9", label: "16:9", icon: "🎬", use: "Sinema, video" },
  { value: "21:9", label: "21:9", icon: "🎞️", use: "Sinematik geniş" },
  { value: "9:16", label: "9:16 Dikey", icon: "📱", use: "TikTok, Reels" },
  { value: "2:3", label: "2:3 Dikey", icon: "🖼️", use: "Pinterest, poster" },
];

export const COMPOSITION_RULES = [
  { value: "rule_of_thirds", label: "Üçte Bir Kuralı", icon: "📐", description: "Klasik kompozisyon" },
  { value: "golden_ratio", label: "Altın Oran", icon: "🌀", description: "Doğal denge" },
  { value: "centered", label: "Merkezi", icon: "⊙", description: "Simetrik güç" },
  { value: "diagonal", label: "Diagonal", icon: "↗️", description: "Dinamik hareket" },
  { value: "framing", label: "Çerçeveleme", icon: "🖼️", description: "Doğal çerçeve" },
  { value: "leading_lines", label: "Yönlendirici Çizgiler", icon: "➡️", description: "Göz yönlendirme" },
];

// ═══════════════════════════════════════════════════════════════════
// STYLE OPTIONS
// ═══════════════════════════════════════════════════════════════════

export const STYLE_REFERENCES = [
  { value: "dune_2", label: "Dune 2 (2024)", category: "film", color: "#D4A574" },
  { value: "blade_runner", label: "Blade Runner 2049", category: "film", color: "#FF6B35" },
  { value: "interstellar", label: "Interstellar", category: "film", color: "#1A1A2E" },
  { value: "wes_anderson", label: "Wes Anderson", category: "director", color: "#FFB6C1" },
  { value: "studio_ghibli", label: "Studio Ghibli", category: "animation", color: "#87CEEB" },
  { value: "cyberpunk", label: "Cyberpunk", category: "genre", color: "#FF0080" },
  { value: "stranger_things", label: "Stranger Things", category: "tv", color: "#E50914" },
  { value: "apple_store", label: "Apple Store", category: "aesthetic", color: "#F5F5F7" },
  { value: "brutalist", label: "Brutalist", category: "architecture", color: "#808080" },
  { value: "minimalist", label: "Minimalist", category: "aesthetic", color: "#FFFFFF" },
];

export const COLOR_PALETTES = [
  { value: "muted", label: "Mat/Pastel", colors: ["#B8C4BB", "#D4C5B9", "#A8A29E"] },
  { value: "vibrant", label: "Canlı", colors: ["#FF6B6B", "#4ECDC4", "#FFE66D"] },
  { value: "monochrome", label: "Monokrom", colors: ["#1a1a1a", "#4a4a4a", "#8a8a8a"] },
  { value: "teal_orange", label: "Teal & Orange", colors: ["#008080", "#FF8C00", "#004040"] },
  { value: "pastel", label: "Pastel", colors: ["#FFB3BA", "#BAFFC9", "#BAE1FF"] },
  { value: "neon", label: "Neon", colors: ["#FF00FF", "#00FFFF", "#FF0080"] },
  { value: "earth", label: "Toprak Tonları", colors: ["#8B4513", "#D2691E", "#DEB887"] },
  { value: "cold", label: "Soğuk", colors: ["#4169E1", "#6495ED", "#87CEEB"] },
];

export const LOOK_OPTIONS = [
  { value: "photorealistic", label: "Fotogerçekçi", icon: "📷" },
  { value: "cinematic", label: "Sinematik", icon: "🎬" },
  { value: "analog_film", label: "Analog Film", icon: "🎞️" },
  { value: "digital_art", label: "Dijital Sanat", icon: "🎨" },
  { value: "illustration", label: "İllüstrasyon", icon: "✏️" },
  { value: "3d_render", label: "3D Render", icon: "🧊" },
  { value: "anime", label: "Anime", icon: "🇯🇵" },
  { value: "watercolor", label: "Suluboya", icon: "🖌️" },
];

// ═══════════════════════════════════════════════════════════════════
// NEGATIVE PROMPT PRESETS
// ═══════════════════════════════════════════════════════════════════

export const NEGATIVE_PRESETS = [
  { value: "quality", label: "Kalite", terms: "low quality, blurry, pixelated, jpeg artifacts" },
  { value: "anatomy", label: "Anatomi", terms: "deformed, bad anatomy, extra limbs, mutated hands" },
  { value: "text", label: "Metin", terms: "text, watermark, signature, logo, words" },
  { value: "ai_artifacts", label: "AI Hataları", terms: "artificial, uncanny valley, plastic" },
  { value: "people", label: "İnsan", terms: "people, person, human, crowd" },
];

// ═══════════════════════════════════════════════════════════════════
// READY-TO-USE PRESETS (Hazır Şablonlar)
// ═══════════════════════════════════════════════════════════════════

export const QUICK_PRESETS: { id: string; name: string; description: string; icon: string; config: Partial<PromptConfig> }[] = [
  {
    id: "dune-desert-hotel",
    name: "Dune Çöl Oteli",
    description: "Futuristik çöl otel mimarisi, Dune film estetiği",
    icon: "🏜️",
    config: {
      scene: {
        title: "Dune Desert Hotel",
        category: "desert",
        description: "A luxurious brutalist hotel emerging from the golden dunes, monolithic concrete structures with flowing organic curves, inspired by Dune 2 aesthetics, massive windows reflecting the desert sun",
      },
      environment: {
        weather: "clear",
        timeOfDay: "golden_hour",
        atmosphere: ["cinematic", "mystical"],
      },
      lighting: {
        type: "natural",
        source: ["sun"],
        temperature: "warm",
        intensity: 120,
        threePoint: { key: true, fill: false, back: true },
      },
      camera: {
        angle: "low_angle",
        level: "low",
        lensMm: 24,
        aspectRatio: "21:9",
        composition: "centered",
        fov: 65,
      },
      style: {
        references: ["Dune 2", "Denis Villeneuve"],
        colorPalette: "earth",
        look: ["cinematic", "photorealistic"],
      },
    },
  },
  {
    id: "cyberpunk-street",
    name: "Cyberpunk Sokak",
    description: "Neon ışıklı gece şehri, blade runner estetiği",
    icon: "🌃",
    config: {
      scene: {
        title: "Cyberpunk Night Street",
        category: "city",
        description: "A rain-soaked neon-lit street in a dystopian megacity, holographic advertisements, steam rising from grates, flying cars in the distance, Blade Runner atmosphere",
      },
      environment: {
        weather: "rain",
        timeOfDay: "night",
        atmosphere: ["dystopian", "cinematic"],
      },
      lighting: {
        type: "neon",
        source: ["neon_signs", "street_lights"],
        temperature: "cool",
        intensity: 80,
        threePoint: { key: false, fill: false, back: true },
      },
      camera: {
        angle: "eye_level",
        level: "eye",
        lensMm: 35,
        aspectRatio: "21:9",
        composition: "leading_lines",
        fov: 50,
      },
      style: {
        references: ["Blade Runner 2049", "Ghost in the Shell"],
        colorPalette: "neon",
        look: ["cinematic", "photorealistic"],
      },
    },
  },
  {
    id: "stranger-things",
    name: "Stranger Things",
    description: "80'ler nostaljisi, Hawkins kasabası atmosferi",
    icon: "🔦",
    config: {
      scene: {
        title: "Stranger Things Suburbia",
        category: "city",
        description: "A quiet suburban street in 1980s Indiana, autumn leaves, wood-paneled station wagons, warm porch lights, mysterious fog rolling in from the forest",
      },
      environment: {
        weather: "fog",
        timeOfDay: "blue_hour",
        atmosphere: ["mystical", "tense"],
      },
      lighting: {
        type: "practical",
        source: ["street_lights", "window_light"],
        temperature: "warm",
        intensity: 60,
        threePoint: { key: true, fill: true, back: false },
      },
      camera: {
        angle: "eye_level",
        level: "eye",
        lensMm: 50,
        aspectRatio: "16:9",
        composition: "rule_of_thirds",
        fov: 45,
      },
      style: {
        references: ["Stranger Things", "E.T.", "Super 8"],
        colorPalette: "muted",
        look: ["analog_film", "cinematic"],
      },
    },
  },
  {
    id: "brutalist-villa",
    name: "Brutalist Gece Villa",
    description: "Minimalist beton mimari, dramatik gece aydınlatması",
    icon: "🏛️",
    config: {
      scene: {
        title: "Brutalist Night Villa",
        category: "exterior",
        description: "A minimalist brutalist concrete villa perched on a cliff edge, infinity pool reflecting the stars, warm interior glow through floor-to-ceiling windows, architectural masterpiece",
      },
      environment: {
        weather: "clear",
        timeOfDay: "night",
        atmosphere: ["peaceful", "cinematic"],
      },
      lighting: {
        type: "soft",
        source: ["moon", "interior_glow"],
        temperature: "cool",
        intensity: 40,
        threePoint: { key: false, fill: true, back: true },
      },
      camera: {
        angle: "low_angle",
        level: "low",
        lensMm: 24,
        aspectRatio: "16:9",
        composition: "golden_ratio",
        fov: 70,
      },
      style: {
        references: ["Tadao Ando", "John Pawson"],
        colorPalette: "monochrome",
        look: ["photorealistic", "3d_render"],
      },
    },
  },
  {
    id: "luxury-car-showroom",
    name: "Lüks Araba Showroom",
    description: "Premium otomobil fotoğrafçılığı",
    icon: "🚗",
    config: {
      scene: {
        title: "Luxury Car Showroom",
        category: "interior",
        description: "A sleek sports car in a minimalist showroom environment, dramatic spotlight, reflective polished floor, premium automotive photography",
      },
      environment: {
        weather: "clear",
        timeOfDay: "noon",
        atmosphere: ["cinematic"],
      },
      lighting: {
        type: "studio",
        source: ["spotlight", "softbox"],
        temperature: "neutral",
        intensity: 100,
        threePoint: { key: true, fill: true, back: true },
      },
      camera: {
        angle: "eye_level",
        level: "eye",
        lensMm: 85,
        aspectRatio: "16:9",
        composition: "rule_of_thirds",
        fov: 35,
      },
      style: {
        references: ["automotive photography", "Mercedes-Benz", "Porsche ads"],
        colorPalette: "monochrome",
        look: ["photorealistic"],
      },
    },
  },
  {
    id: "japanese-garden",
    name: "Japon Bahçesi",
    description: "Huzurlu Zen atmosferi, sakura ağaçları",
    icon: "🌸",
    config: {
      scene: {
        title: "Japanese Zen Garden",
        category: "exterior",
        description: "A serene Japanese garden with cherry blossoms in full bloom, koi pond with stone stepping stones, traditional tea house in the background, morning mist",
      },
      environment: {
        weather: "fog",
        timeOfDay: "sunrise",
        atmosphere: ["peaceful", "mystical"],
      },
      lighting: {
        type: "soft",
        source: ["sun"],
        temperature: "warm",
        intensity: 80,
        threePoint: { key: true, fill: true, back: false },
      },
      camera: {
        angle: "eye_level",
        level: "eye",
        lensMm: 35,
        aspectRatio: "16:9",
        composition: "rule_of_thirds",
        fov: 50,
      },
      style: {
        references: ["Hayao Miyazaki", "traditional Japanese art"],
        colorPalette: "pastel",
        look: ["photorealistic", "cinematic"],
      },
    },
  },
  {
    id: "sci-fi-spaceship",
    name: "Sci-Fi Uzay Gemisi",
    description: "Epik uzay gemisi iç mekanı",
    icon: "🚀",
    config: {
      scene: {
        title: "Sci-Fi Spaceship Interior",
        category: "space",
        description: "The command bridge of a massive spaceship, holographic displays, crew silhouettes, a distant planet visible through panoramic windows, epic scale",
      },
      environment: {
        weather: "clear",
        timeOfDay: "night",
        atmosphere: ["cinematic", "tense"],
      },
      lighting: {
        type: "neon",
        source: ["console_lights", "ambient_glow"],
        temperature: "cool",
        intensity: 60,
        threePoint: { key: true, fill: false, back: true },
      },
      camera: {
        angle: "low_angle",
        level: "low",
        lensMm: 24,
        aspectRatio: "21:9",
        composition: "centered",
        fov: 75,
      },
      style: {
        references: ["Interstellar", "The Expanse", "Mass Effect"],
        colorPalette: "teal_orange",
        look: ["cinematic", "3d_render"],
      },
    },
  },
  {
    id: "dark-forest",
    name: "Karanlık Orman",
    description: "Mistik ışık huzmeli ormanlık",
    icon: "🌲",
    config: {
      scene: {
        title: "Mystical Dark Forest",
        category: "forest",
        description: "Ancient forest with towering trees, rays of ethereal light breaking through the canopy, mysterious fog at ground level, moss-covered stones, fairy tale atmosphere",
      },
      environment: {
        weather: "fog",
        timeOfDay: "golden_hour",
        atmosphere: ["mystical", "peaceful"],
      },
      lighting: {
        type: "natural",
        source: ["sun", "volumetric"],
        temperature: "warm",
        intensity: 70,
        threePoint: { key: true, fill: false, back: true },
      },
      camera: {
        angle: "eye_level",
        level: "eye",
        lensMm: 24,
        aspectRatio: "16:9",
        composition: "leading_lines",
        fov: 65,
      },
      style: {
        references: ["Lord of the Rings", "Fangorn Forest"],
        colorPalette: "muted",
        look: ["cinematic", "photorealistic"],
      },
    },
  },
  // New presets added
  {
    id: "underwater-world",
    name: "Sualtı Dünyası",
    description: "Derin okyanus, mercan resifleri ve deniz yaşamı",
    icon: "🐠",
    config: {
      scene: {
        title: "Underwater Paradise",
        category: "underwater",
        description: "A vibrant coral reef teeming with tropical fish, sunlight filtering through crystal clear water, sea turtles gliding gracefully, bioluminescent creatures in the depths",
      },
      environment: {
        weather: "clear",
        timeOfDay: "noon",
        atmosphere: ["peaceful", "mystical"],
      },
      lighting: {
        type: "natural",
        source: ["sun", "caustics"],
        temperature: "cool",
        intensity: 70,
        threePoint: { key: true, fill: true, back: false },
      },
      camera: {
        angle: "eye_level",
        level: "eye",
        lensMm: 24,
        aspectRatio: "16:9",
        composition: "rule_of_thirds",
        fov: 75,
      },
      style: {
        references: ["Blue Planet", "National Geographic"],
        colorPalette: "vibrant",
        look: ["photorealistic", "cinematic"],
      },
    },
  },
  {
    id: "steampunk-workshop",
    name: "Steampunk Atölye",
    description: "Viktorya dönemi mekanik atölyesi",
    icon: "⚙️",
    config: {
      scene: {
        title: "Steampunk Workshop",
        category: "interior",
        description: "A cluttered Victorian-era inventor's workshop filled with brass gears, copper pipes, steam-powered machines, leather-bound books, and mysterious contraptions",
      },
      environment: {
        weather: "clear",
        timeOfDay: "afternoon",
        atmosphere: ["cinematic", "mystical"],
      },
      lighting: {
        type: "practical",
        source: ["gas_lamps", "window_light"],
        temperature: "warm",
        intensity: 60,
        threePoint: { key: true, fill: false, back: true },
      },
      camera: {
        angle: "eye_level",
        level: "eye",
        lensMm: 35,
        aspectRatio: "16:9",
        composition: "golden_ratio",
        fov: 50,
      },
      style: {
        references: ["Bioshock Infinite", "Hugo"],
        colorPalette: "earth",
        look: ["cinematic", "photorealistic"],
      },
    },
  },
  {
    id: "arctic-expedition",
    name: "Kutup Keşfi",
    description: "Buzul manzaraları ve kuzey ışıkları",
    icon: "🏔️",
    config: {
      scene: {
        title: "Arctic Expedition",
        category: "arctic",
        description: "A vast frozen landscape with towering icebergs, aurora borealis dancing in the sky, a lone expedition tent, polar bears in the distance, pristine white snow",
      },
      environment: {
        weather: "snow",
        timeOfDay: "blue_hour",
        atmosphere: ["peaceful", "cinematic"],
      },
      lighting: {
        type: "natural",
        source: ["aurora", "moon"],
        temperature: "cool",
        intensity: 50,
        threePoint: { key: false, fill: true, back: true },
      },
      camera: {
        angle: "wide",
        level: "eye",
        lensMm: 16,
        aspectRatio: "21:9",
        composition: "centered",
        fov: 90,
      },
      style: {
        references: ["Planet Earth", "The Revenant"],
        colorPalette: "monochrome",
        look: ["photorealistic", "cinematic"],
      },
    },
  },
  {
    id: "medieval-castle",
    name: "Ortaçağ Kalesi",
    description: "Epik fantezi kalesi ve şövalye atmosferi",
    icon: "🏰",
    config: {
      scene: {
        title: "Medieval Castle",
        category: "exterior",
        description: "A majestic medieval castle perched on a rocky cliff, banners flying in the wind, knights on horseback approaching the drawbridge, dramatic storm clouds gathering",
      },
      environment: {
        weather: "overcast",
        timeOfDay: "golden_hour",
        atmosphere: ["cinematic", "tense"],
      },
      lighting: {
        type: "dramatic",
        source: ["sun", "torches"],
        temperature: "warm",
        intensity: 90,
        threePoint: { key: true, fill: false, back: true },
      },
      camera: {
        angle: "low_angle",
        level: "low",
        lensMm: 24,
        aspectRatio: "21:9",
        composition: "rule_of_thirds",
        fov: 65,
      },
      style: {
        references: ["Game of Thrones", "Lord of the Rings"],
        colorPalette: "muted",
        look: ["cinematic", "photorealistic"],
      },
    },
  },
  {
    id: "neon-tokyo",
    name: "Neon Tokyo",
    description: "Gece Tokyo sokakları, Japon pop kültürü",
    icon: "🗼",
    config: {
      scene: {
        title: "Neon Tokyo Night",
        category: "city",
        description: "A bustling Tokyo street at night, neon signs in Japanese, crowded crosswalks, vending machines glowing, rain-slicked streets reflecting colorful lights",
      },
      environment: {
        weather: "rain",
        timeOfDay: "night",
        atmosphere: ["cinematic", "energetic"],
      },
      lighting: {
        type: "neon",
        source: ["neon_signs", "street_lights"],
        temperature: "cool",
        intensity: 85,
        threePoint: { key: false, fill: true, back: true },
      },
      camera: {
        angle: "eye_level",
        level: "eye",
        lensMm: 35,
        aspectRatio: "16:9",
        composition: "leading_lines",
        fov: 50,
      },
      style: {
        references: ["Lost in Translation", "Enter the Void"],
        colorPalette: "neon",
        look: ["cinematic", "photorealistic"],
      },
    },
  },
];

// ═══════════════════════════════════════════════════════════════════
// DEFAULT CONFIG
// ═══════════════════════════════════════════════════════════════════

export const DEFAULT_CONFIG: PromptConfig = {
  provider: "midjourney",
  scene: {
    title: "",
    category: "city",
    description: "",
  },
  environment: {
    weather: "clear",
    timeOfDay: "golden_hour",
    atmosphere: ["cinematic"],
  },
  lighting: {
    type: "soft",
    source: ["sun"],
    temperature: "warm",
    intensity: 100,
    threePoint: {
      key: true,
      fill: true,
      back: false,
    },
  },
  camera: {
    angle: "eye_level",
    level: "eye",
    lensMm: 35,
    aspectRatio: "16:9",
    composition: "rule_of_thirds",
    fov: 50,
  },
  subjects: {
    vehicles: [],
    people: { enabled: false, style: "", pose: "", count: 0 },
    extraObjects: [],
  },
  style: {
    references: [],
    colorPalette: "muted",
    look: ["photorealistic"],
  },
  negative: {
    text: "",
    presets: [],
  },
  advanced: {
    midjourney: {
      stylize: 100,
      weird: 0,
      chaos: 0,
      quality: 1,
      stop: 100,
      version: "6.1",
      personalize: false,
      draft: false,
      raw: false,
      // Style Controls
      styleReference: "",
      styleWeight: 100,
      styleVersion: 4,
      experimental: 0,
      // Character Controls
      characterReference: "",
      characterWeight: 100,
      omniReference: "",
      omniWeight: 100,
    },
  },
};
