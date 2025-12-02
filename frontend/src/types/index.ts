// ═══════════════════════════════════════════════════════════════════
// PROMPT BUILDER - TYPE DEFINITIONS
// ═══════════════════════════════════════════════════════════════════

export type Provider = "flux" | "midjourney" | "gemini" | "kling" | "leonardo" | "generic";

export interface ProviderInfo {
  id: Provider;
  value?: Provider; // Alias for id
  name: string;
  label?: string; // Alias for name
  icon: string;
  color: string;
  description: string;
}

// Scene Configuration Types
export interface SceneConfig {
  title: string;
  category: string;
  description: string;
}

export interface EnvironmentConfig {
  weather: string;
  timeOfDay: string;
  atmosphere: string[];
  hdriId?: string;
  hdriPreview?: string;
}

export interface LightingConfig {
  type: string;
  source: string[];
  temperature: string;
  intensity: number;
  threePoint: {
    key: boolean;
    fill: boolean;
    back: boolean;
  };
}

export interface CameraConfig {
  angle: string;
  level: string;
  lensMm: number;
  aspectRatio: string;
  composition: string;
  fov: number;
}

export interface VehicleSubject {
  type: string;
  model: string;
  count: number;
  position: string;
}

export interface PeopleConfig {
  enabled: boolean;
  style: string;
  pose: string;
  count: number;
}

export interface SubjectsConfig {
  vehicles: VehicleSubject[];
  people: PeopleConfig;
  extraObjects: string[];
}

export interface StyleConfig {
  references: string[];
  colorPalette: string;
  look: string[];
  materialId?: string;
  materialPreview?: string;
}

export interface NegativeConfig {
  text: string;
  presets: string[];
}

export interface MidjourneyAdvanced {
  stylize: number;
  weird: number;
  chaos: number;
  quality: number;
  stop: number;
  version: string;
  seed?: number;
  // V7 specific parameters
  personalize?: boolean;
  personalizeCode?: string;
  draft?: boolean;
  raw?: boolean;
  // Style Controls
  styleReference?: string;
  styleWeight?: number;
  styleVersion?: number;
  experimental?: number;
  // Character Controls
  characterReference?: string;
  characterWeight?: number;
  omniReference?: string;
  omniWeight?: number;
}

export interface AdvancedConfig {
  midjourney: MidjourneyAdvanced;
}

export interface PromptConfig {
  provider: Provider;
  scene: SceneConfig;
  environment: EnvironmentConfig;
  lighting: LightingConfig;
  camera: CameraConfig;
  subjects: SubjectsConfig;
  style: StyleConfig;
  negative: NegativeConfig;
  advanced: AdvancedConfig;
}

// Template Types
export interface Template {
  id: string;
  name: string;
  description?: string;
  category?: string;
  provider?: Provider;
  tags?: string[];
  rating?: number;
  thumbnail?: string;
  config: PromptConfig;
  createdAt: string;
  updatedAt: string;
}

// Asset Types (HDRI, Materials, etc.)
export interface HDRIAsset {
  id: string;
  name: string;
  thumbnail: string;
  downloadUrl: string;
  resolution: string;
  category: string;
  timeOfDay?: string;
  weather?: string;
  tags: string[];
  source: "polyhaven" | "ambientcg" | "local";
}

export interface MaterialAsset {
  id: string;
  name: string;
  thumbnail: string;
  downloadUrl: string;
  resolution: string;
  category: string;
  type: string;
  maps: {
    albedo?: string;
    normal?: string;
    roughness?: string;
    displacement?: string;
    ao?: string;
  };
  tags: string[];
  source: "polyhaven" | "ambientcg" | "local";
}

export interface FilmReference {
  id: string;
  title: string;
  film: string;
  year: number;
  thumbnail: string;
  tags: {
    shotSize?: string;
    cameraAngle?: string;
    lighting?: string;
    mood?: string;
    composition?: string;
  };
  source: "shotdeck" | "local";
}

// Image Analysis Types
export interface AnalyzedImage {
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
  variations: VariationOption[];
  advanced?: AdvancedAnalysis;
}

export interface VariationOption {
  id: string;
  label: string;
  description: string;
  promptModifier: string;
  previewIcon: string;
}

export interface AdvancedAnalysis {
  summary: string;
  colorPalette: Array<{ hex: string; label: string }>;
  quickTags: string[];
  lightingNotes: string[];
  moodNotes: string[];
  camera: {
    focalLength: string;
    aperture: string;
    shutter: string;
    iso: string;
    lens: string;
  };
  modelSuggestions: string[];
  useCases: string[];
  styleNotes: string[];
  negativePrompt: string;
  promptBlueprint: PromptBlueprintStep[];
  metrics: {
    brightness: number;
    contrast: number;
    saturation: number;
    temperature: string;
    texture: string;
    detailLevel: string;
  };
}

export interface PromptBlueprintStep {
  title: string;
  detail: string;
  emoji?: string;
}

// Prompt Suggestion from PromptHero
export interface PromptSuggestion {
  id: string;
  prompt: string;
  thumbnail: string;
  likes: number;
  model: string;
}
