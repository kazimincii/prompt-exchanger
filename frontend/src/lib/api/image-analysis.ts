/**
 * Image Analysis API Client
 * 
 * Provides client-side interface for image analysis with AbortController support.
 * 
 * @module api/image-analysis
 */

import { AdvancedAnalysis, AnalyzedImage, PromptBlueprintStep } from "@/types";
import { VARIATION_TEMPLATES } from "@/lib/prompt-builder";
import type { AnalysisMetadata, AnalysisMethod } from "@/lib/image-analysis";

// ═══════════════════════════════════════════════════════════════════
// TYPES
// ═══════════════════════════════════════════════════════════════════

export interface AnalyzeImageOptions {
  seed?: number;
  noCache?: boolean;
  allowData?: boolean;
  signal?: AbortSignal;
}

export interface AnalysisApiResponse {
  success: boolean;
  data?: {
    id: string;
    originalUrl: string;
    thumbnail: string;
    timestamp: string;
    analysis: {
      scene: string;
      subjects: string[];
      lighting: string;
      mood: string;
      colors: string[];
      composition: string;
      style: string;
    };
    extractedPrompt: string;
    negativePrompt?: string;
    model: AnalysisMethod;
    inferenceMs: number;
    metadata: AnalysisMetadata;
  };
  error?: string;
}

// ═══════════════════════════════════════════════════════════════════
// ERROR MAPPING
// ═══════════════════════════════════════════════════════════════════

export interface AnalysisError {
  code: number;
  message: string;
  userMessage: string;
}

/**
 * Maps HTTP status codes to user-friendly error messages.
 */
export function mapErrorToUserMessage(status: number, message?: string): AnalysisError {
  switch (status) {
    case 400:
      return {
        code: 400,
        message: message || 'Validation error',
        userMessage: 'Geçersiz giriş. Lütfen URL\'yi kontrol edin.'
      };
    case 408:
      return {
        code: 408,
        message: message || 'Request timeout',
        userMessage: 'Analiz zaman aşımına uğradı. Lütfen tekrar deneyin.'
      };
    case 413:
      return {
        code: 413,
        message: message || 'Payload too large',
        userMessage: 'Görsel boyutu çok büyük (max 10MB).'
      };
    case 429:
      return {
        code: 429,
        message: message || 'Rate limit exceeded',
        userMessage: 'Çok fazla istek. Lütfen biraz bekleyin.'
      };
    case 500:
    default:
      return {
        code: status || 500,
        message: message || 'Server error',
        userMessage: 'Analiz başarısız oldu. Lütfen tekrar deneyin.'
      };
  }
}


// ═══════════════════════════════════════════════════════════════════
// MAIN ANALYSIS FUNCTION
// ═══════════════════════════════════════════════════════════════════

/**
 * Analyzes an image using the API with AbortController support.
 * 
 * @param imageUrl - The image URL or base64 data URL
 * @param options - Analysis options including signal for cancellation
 * @returns Analyzed image with metadata
 * 
 * @example
 * // Basic usage
 * const result = await analyzeImage('https://example.com/image.jpg');
 * 
 * @example
 * // With cancellation
 * const controller = new AbortController();
 * const result = await analyzeImage('https://example.com/image.jpg', {
 *   signal: controller.signal
 * });
 * // To cancel: controller.abort();
 */
export async function analyzeImage(
  imageUrl: string,
  options: AnalyzeImageOptions = {}
): Promise<AnalyzedImage> {
  const { seed, noCache, allowData, signal } = options;
  
  try {
    const response = await fetch("/api/image-analysis", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        url: imageUrl,
        image: imageUrl, // Legacy support
        seed,
        noCache,
        allowData: allowData ?? imageUrl.startsWith('data:')
      }),
      signal
    });
    
    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      const error = mapErrorToUserMessage(response.status, errorData.error);
      throw new AnalysisApiError(error.code, error.message, error.userMessage);
    }
    
    const json: AnalysisApiResponse = await response.json();
    
    if (!json.success || !json.data) {
      throw new AnalysisApiError(500, json.error || 'Unknown error', 'Analiz başarısız oldu.');
    }
    
    // Transform to AnalyzedImage format
    const result: AnalyzedImage = {
      id: json.data.id,
      originalUrl: json.data.originalUrl,
      thumbnail: json.data.thumbnail,
      timestamp: json.data.timestamp,
      analysis: json.data.analysis,
      extractedPrompt: json.data.extractedPrompt,
      variations: VARIATION_TEMPLATES.map((v) => ({
        id: v.id,
        label: v.label,
        description: v.description,
        promptModifier: v.id,
        previewIcon: v.icon,
      }))
    };
    
    // Store metadata in a way accessible to UI (via closure or separate return)
    (result as any)._analysisMetadata = json.data.metadata;
    
    // Enrich with advanced insights if in browser
    if (typeof window !== 'undefined') {
      return await enrichWithAdvancedInsights(result);
    }
    
    return result;
    
  } catch (error) {
    // Handle abort
    if (error instanceof Error && error.name === 'AbortError') {
      throw new AnalysisApiError(0, 'Request cancelled', 'İstek iptal edildi.');
    }
    
    // Re-throw AnalysisApiError
    if (error instanceof AnalysisApiError) {
      throw error;
    }
    
    // Wrap other errors
    const message = error instanceof Error ? error.message : 'Unknown error';
    throw new AnalysisApiError(500, message, 'Analiz başarısız oldu.');
  }
}

/**
 * Custom error class for analysis API errors.
 */
export class AnalysisApiError extends Error {
  constructor(
    public code: number,
    message: string,
    public userMessage: string
  ) {
    super(message);
    this.name = 'AnalysisApiError';
  }
}


// ═══════════════════════════════════════════════════════════════════
// ADVANCED INSIGHTS (Client-side enrichment)
// ═══════════════════════════════════════════════════════════════════

interface PixelStats {
  brightness: number;
  saturation: number;
  contrast: number;
  warmRatio: number;
  coolRatio: number;
  detail: number;
}

async function loadImageElement(imageUrl: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = imageUrl;
  });
}

async function analyzePixelStats(imageUrl: string): Promise<PixelStats> {
  if (typeof window === "undefined") {
    return { brightness: 55, saturation: 55, contrast: 50, warmRatio: 0.5, coolRatio: 0.5, detail: 0.5 };
  }

  try {
    const img = await loadImageElement(imageUrl);
    const canvas = document.createElement("canvas");
    const ctx = canvas.getContext("2d");
    if (!ctx) {
      return { brightness: 55, saturation: 55, contrast: 50, warmRatio: 0.5, coolRatio: 0.5, detail: 0.5 };
    }

    const width = 256;
    const height = Math.floor((img.height / img.width) * 256);
    canvas.width = width;
    canvas.height = height;
    ctx.drawImage(img, 0, 0, width, height);
    const { data } = ctx.getImageData(0, 0, width, height);

    let totalBrightness = 0;
    let totalSaturation = 0;
    let warm = 0;
    let cool = 0;
    const brightnessValues: number[] = [];

    for (let i = 0; i < data.length; i += 4) {
      const r = data[i];
      const g = data[i + 1];
      const b = data[i + 2];
      const max = Math.max(r, g, b);
      const min = Math.min(r, g, b);
      const brightness = 0.299 * r + 0.587 * g + 0.114 * b;
      const saturation = max === 0 ? 0 : ((max - min) / max) * 100;

      totalBrightness += brightness;
      totalSaturation += saturation;
      brightnessValues.push(brightness);
      warm += r * 0.6 + g * 0.4;
      cool += b * 0.7 + g * 0.3;
    }

    const pixelCount = data.length / 4;
    const avgBrightness = totalBrightness / pixelCount;
    const avgSaturation = totalSaturation / pixelCount;
    const variance = brightnessValues.reduce((sum, value) => sum + (value - avgBrightness) ** 2, 0) / brightnessValues.length;
    const contrast = Math.sqrt(variance);
    const detail = brightnessValues.filter((val) => Math.abs(val - avgBrightness) > 40).length / brightnessValues.length;

    return {
      brightness: Math.min(100, Math.max(0, (avgBrightness / 255) * 100)),
      saturation: Math.min(100, Math.max(0, avgSaturation)),
      contrast: Math.min(100, Math.max(5, (contrast / 255) * 150)),
      warmRatio: warm / (warm + cool || 1),
      coolRatio: cool / (warm + cool || 1),
      detail,
    };
  } catch {
    return { brightness: 55, saturation: 55, contrast: 50, warmRatio: 0.5, coolRatio: 0.5, detail: 0.5 };
  }
}

function labelColor(hex: string): string {
  const clean = hex.replace("#", "").toLowerCase();
  if (clean === "ffffff") return "pure white";
  if (clean === "000000") return "rich black";
  if (clean.startsWith("ff") || clean.startsWith("ee")) return "warm highlight";
  if (clean.startsWith("00") || clean.endsWith("ff")) return "cool accent";
  if (clean.startsWith("88") || clean.startsWith("99")) return "muted midtone";
  return "signature hue";
}

const MODEL_SUGGESTIONS = [
  "Midjourney v6 (stilize yüksek sahneler)",
  "Stable Diffusion XL (ince detay kontrolü)",
  "DALLE-3 (hikaye anlatımı ve illüstrasyon)",
  "Leonardo AI (karakter odaklı üretimler)",
];

function buildBlueprintSteps(result: AnalyzedImage): PromptBlueprintStep[] {
  return [
    { title: "Sahne", detail: `Kurguyu "${result.analysis.scene}" odağında anlat.`, emoji: "🎯" },
    { title: "Stil & Kamera", detail: `Stili "${result.analysis.style}" olarak belirt.`, emoji: "📷" },
    { title: "Işık ve Atmosfer", detail: `Işık için ${result.analysis.lighting}, atmosfer için ${result.analysis.mood}.`, emoji: "💡" },
    { title: "Renk Paleti", detail: `Öne çıkan tonları: ${result.analysis.colors.slice(0, 3).join(", ")}.`, emoji: "🎨" },
    { title: "Teknik Detaylar", detail: `High detail, ultra sharp gibi teknik taplamaları ekle.`, emoji: "⚙️" },
  ];
}


function buildAdvancedInsights(
  result: AnalyzedImage,
  palette: string[],
  stats: PixelStats
): AdvancedAnalysis {
  const temperature = stats.warmRatio > stats.coolRatio + 0.1 ? "warm" : stats.coolRatio > stats.warmRatio + 0.1 ? "cool" : "balanced";
  const texture = stats.detail > 0.35 ? "detailed" : stats.detail < 0.15 ? "soft" : "balanced";
  const detailLevel = texture === "detailed" ? "micro-detailed texture" : texture === "soft" ? "soft gradients" : "balanced detail";

  const paletteWithLabels = palette.map((hex) => ({ hex, label: labelColor(hex) }));

  const lightingNotes = stats.brightness > 65
    ? ["Bright exposure", "Highlight-friendly scene"]
    : stats.brightness < 35
    ? ["Low-key lighting", "Needs lifted shadows"]
    : ["Balanced exposure", "Natural highlight roll-off"];

  const moodNotes = temperature === "warm"
    ? ["Inviting mood", "Cinematic warmth"]
    : temperature === "cool"
    ? ["Atmospheric cool tones", "Contemporary mood"]
    : ["Neutral ambience", "Color-balanced harmony"];

  const quickTags = [
    temperature === "warm" ? "warm tones" : "cool ambiance",
    stats.contrast > 60 ? "high contrast" : "soft contrast",
    texture,
    `${Math.round(stats.saturation)}% saturation`,
  ];

  const summary = `Görsel, ${result.analysis.scene.toLowerCase()} anlatısını ${lightingNotes[0].toLowerCase()} ile sunuyor.`;

  return {
    summary,
    colorPalette: paletteWithLabels,
    quickTags,
    lightingNotes,
    moodNotes,
    camera: {
      focalLength: stats.detail > 0.4 ? "35mm" : "50mm",
      aperture: stats.detail > 0.4 ? "f/2.8" : "f/1.8",
      shutter: stats.brightness > 60 ? "1/250s" : "1/125s",
      iso: stats.brightness > 60 ? "ISO 200" : "ISO 640",
      lens: stats.detail > 0.4 ? "wide prime lens" : "portrait prime lens",
    },
    modelSuggestions: MODEL_SUGGESTIONS,
    useCases: texture === "detailed"
      ? ["Reklam görseli", "Oyun konsept sahnesi", "Sinema posteri"]
      : ["Sosyal medya hikayesi", "Editoryal kapak", "Moodboard sunumu"],
    styleNotes: [
      result.analysis.style,
      temperature === "warm" ? "Filmlerde kullanılan sıcak ton gradasyonu" : "Editorial soğuk ton stili",
      texture === "detailed" ? "Ultra sharp detay işleme" : "Soft diffusion yaklaşımı",
    ],
    negativePrompt: texture === "detailed"
      ? "low detail, muddy texture, washed colors, cropped face, distorted anatomy"
      : "flat lighting, noisy shadows, dull colors, outline artifacts",
    promptBlueprint: buildBlueprintSteps(result),
    metrics: {
      brightness: Math.round(stats.brightness),
      contrast: Math.round(stats.contrast),
      saturation: Math.round(stats.saturation),
      temperature: temperature === "warm" ? "Sıcak" : temperature === "cool" ? "Soğuk" : "Dengeli",
      texture: texture === "detailed" ? "Zengin detay" : texture === "soft" ? "Yumuşak doku" : "Dengeli doku",
      detailLevel,
    },
  };
}

async function extractDominantColors(imageUrl: string, numColors: number = 5): Promise<string[]> {
  if (typeof window === "undefined") return [];
  
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => {
      const canvas = document.createElement("canvas");
      const ctx = canvas.getContext("2d");
      if (!ctx) { resolve([]); return; }
      
      canvas.width = 100;
      canvas.height = 100;
      ctx.drawImage(img, 0, 0, 100, 100);
      
      const imageData = ctx.getImageData(0, 0, 100, 100).data;
      const colorCounts: Map<string, number> = new Map();
      
      for (let i = 0; i < imageData.length; i += 4) {
        const r = Math.round(imageData[i] / 51) * 51;
        const g = Math.round(imageData[i + 1] / 51) * 51;
        const b = Math.round(imageData[i + 2] / 51) * 51;
        const hex = `#${r.toString(16).padStart(2, '0')}${g.toString(16).padStart(2, '0')}${b.toString(16).padStart(2, '0')}`;
        colorCounts.set(hex, (colorCounts.get(hex) || 0) + 1);
      }
      
      const sortedColors = Array.from(colorCounts.entries())
        .sort((a, b) => b[1] - a[1])
        .slice(0, numColors)
        .map(([color]) => color);
      
      resolve(sortedColors);
    };
    img.onerror = () => resolve([]);
    img.src = imageUrl;
  });
}

async function enrichWithAdvancedInsights(result: AnalyzedImage): Promise<AnalyzedImage> {
  if (typeof window === "undefined") return result;

  try {
    const [palette, stats] = await Promise.all([
      extractDominantColors(result.originalUrl, 6),
      analyzePixelStats(result.originalUrl),
    ]);
    const advanced = buildAdvancedInsights(result, palette, stats);
    return { ...result, advanced };
  } catch {
    return result;
  }
}

// ═══════════════════════════════════════════════════════════════════
// EXPORTS
// ═══════════════════════════════════════════════════════════════════

export { extractDominantColors, analyzePixelStats };
