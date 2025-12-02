import { PromptConfig } from "@/types";
import { NEGATIVE_PRESETS } from "./constants";

// ═══════════════════════════════════════════════════════════════════
// PROMPT BUILDER FUNCTION
// ═══════════════════════════════════════════════════════════════════

export interface BuildPromptResult {
  prompt: string;
  negativePrompt: string;
}

export function buildPrompt(config: PromptConfig, isShort: boolean = false): BuildPromptResult {
  const parts: string[] = [];
  const provider = config.provider;

  // Scene description
  if (config.scene.description) {
    parts.push(config.scene.description);
  }

  if (!isShort) {
    // Environment
    if (config.environment) {
      const envParts: string[] = [];
      
      if (config.environment.weather && config.environment.weather !== "clear") {
        envParts.push(`${config.environment.weather.replace("_", " ")} weather`);
      }
      
      if (config.environment.timeOfDay) {
        envParts.push(config.environment.timeOfDay.replace(/_/g, " "));
      }
      
      if (config.environment.atmosphere?.length > 0) {
        envParts.push(`${config.environment.atmosphere.join(" and ")} atmosphere`);
      }
      
      if (envParts.length > 0) {
        parts.push(envParts.join(", "));
      }
    }

    // Lighting
    if (config.lighting) {
      const lightParts: string[] = [];
      
      if (config.lighting.type) {
        lightParts.push(`${config.lighting.type} lighting`);
      }
      
      if (config.lighting.source?.length > 0) {
        lightParts.push(`lit by ${config.lighting.source.join(" and ").replace(/_/g, " ")}`);
      }
      
      if (config.lighting.temperature) {
        lightParts.push(`${config.lighting.temperature} color temperature`);
      }
      
      // Three-point lighting
      if (config.lighting.threePoint) {
        const tpParts: string[] = [];
        if (config.lighting.threePoint.key) tpParts.push("key light");
        if (config.lighting.threePoint.fill) tpParts.push("fill light");
        if (config.lighting.threePoint.back) tpParts.push("back light");
        if (tpParts.length > 0) {
          lightParts.push(`three-point lighting with ${tpParts.join(", ")}`);
        }
      }
      
      if (lightParts.length > 0) {
        parts.push(lightParts.join(", "));
      }
    }

    // Camera
    if (config.camera) {
      const camParts: string[] = [];
      
      if (config.camera.angle) {
        camParts.push(`${config.camera.angle.replace(/_/g, " ")} shot`);
      }
      
      if (config.camera.lensMm) {
        camParts.push(`${config.camera.lensMm}mm lens`);
      }
      
      if (config.camera.composition) {
        camParts.push(config.camera.composition.replace(/_/g, " "));
      }
      
      if (camParts.length > 0) {
        parts.push(camParts.join(", "));
      }
    }

    // Subjects - Vehicles
    if (config.subjects?.vehicles?.length > 0) {
      config.subjects.vehicles.forEach((v) => {
        const vParts: string[] = [];
        if (v.count && v.count > 1) vParts.push(String(v.count));
        if (v.model) vParts.push(v.model);
        else if (v.type) vParts.push(v.type.replace(/_/g, " "));
        if (v.position) vParts.push(v.position);
        if (vParts.length > 0) parts.push(vParts.join(" "));
      });
    }

    // Subjects - People
    if (config.subjects?.people?.enabled) {
      const peopleParts: string[] = [];
      if (config.subjects.people.count > 1) {
        peopleParts.push(`${config.subjects.people.count} people`);
      }
      if (config.subjects.people.style) {
        peopleParts.push(config.subjects.people.style);
      }
      if (config.subjects.people.pose) {
        peopleParts.push(config.subjects.people.pose);
      }
      if (peopleParts.length > 0) {
        parts.push(peopleParts.join(", "));
      }
    }

    // Extra objects
    if (config.subjects?.extraObjects?.length > 0) {
      parts.push(config.subjects.extraObjects.join(", "));
    }
  }

  // Style
  if (config.style) {
    const styleParts: string[] = [];
    
    if (config.style.references?.length > 0) {
      styleParts.push(`in the style of ${config.style.references.join(", ")}`);
    }
    
    if (config.style.colorPalette) {
      styleParts.push(`${config.style.colorPalette.replace(/_/g, " ")} color palette`);
    }
    
    if (config.style.look?.length > 0) {
      styleParts.push(config.style.look.join(", "));
    }
    
    if (styleParts.length > 0) {
      parts.push(styleParts.join(", "));
    }
  }

  let prompt = parts.filter(Boolean).join(", ");
  let negativePrompt = "";

  // Negative prompt
  const negativeTerms: string[] = [];
  
  if (config.negative?.presets?.length > 0) {
    config.negative.presets.forEach((preset) => {
      const found = NEGATIVE_PRESETS.find((p) => p.value === preset);
      if (found) negativeTerms.push(found.terms);
    });
  }
  
  if (config.negative?.text) {
    negativeTerms.push(config.negative.text);
  }
  
  if (negativeTerms.length > 0) {
    negativePrompt = negativeTerms.join(", ");
    if (provider === "midjourney") {
      // Midjourney --no parametresi virgülsüz, boşlukla ayrılmış kelimeler kabul eder
      // Uzun ifadeleri kısa anahtar kelimelere dönüştür
      const noTerms = negativePrompt
        .split(/[,;]+/)
        .map(term => term.trim().split(/\s+/).slice(0, 2).join(" "))
        .filter(Boolean)
        .slice(0, 5) // Midjourney max 5-6 terim kabul eder
        .join(", ");
      if (noTerms) {
        prompt += ` --no ${noTerms}`;
      }
    }
  }

  // Provider-specific parameters
  if (provider === "midjourney") {
    const mj = config.advanced?.midjourney;
    
    if (config.camera?.aspectRatio) {
      prompt += ` --ar ${config.camera.aspectRatio}`;
    }
    
    if (mj) {
      // Style Controls
      if (mj.stylize !== undefined && mj.stylize !== 100) {
        prompt += ` --s ${mj.stylize}`;
      }
      if (mj.styleReference) {
        prompt += ` --sref ${mj.styleReference}`;
        if (mj.styleWeight !== undefined && mj.styleWeight !== 100) {
          prompt += ` --sw ${mj.styleWeight}`;
        }
        if (mj.styleVersion !== undefined && mj.styleVersion !== 4) {
          prompt += ` --sv ${mj.styleVersion}`;
        }
      }
      if (mj.experimental !== undefined && mj.experimental > 0) {
        prompt += ` --exp ${mj.experimental}`;
      }
      
      // Character Controls
      if (mj.characterReference) {
        prompt += ` --cref ${mj.characterReference}`;
        if (mj.characterWeight !== undefined && mj.characterWeight !== 100) {
          prompt += ` --cw ${mj.characterWeight}`;
        }
      }
      if (mj.omniReference) {
        prompt += ` --oref ${mj.omniReference}`;
        if (mj.omniWeight !== undefined && mj.omniWeight !== 100) {
          prompt += ` --ow ${mj.omniWeight}`;
        }
      }
      
      // Other parameters
      if (mj.weird !== undefined && mj.weird > 0) {
        prompt += ` --weird ${mj.weird}`;
      }
      if (mj.chaos !== undefined && mj.chaos > 0) {
        prompt += ` --chaos ${mj.chaos}`;
      }
      if (mj.quality !== undefined && mj.quality !== 1) {
        prompt += ` --q ${mj.quality}`;
      }
      if (mj.stop !== undefined && mj.stop !== 100) {
        prompt += ` --stop ${mj.stop}`;
      }
      if (mj.seed !== undefined) {
        prompt += ` --seed ${mj.seed}`;
      }
      
      // V7 specific parameters
      if (mj.personalize) {
        if (mj.personalizeCode) {
          prompt += ` --p ${mj.personalizeCode}`;
        } else {
          prompt += ` --p`;
        }
      }
      if (mj.draft) {
        prompt += ` --draft`;
      }
      if (mj.raw) {
        prompt += ` --style raw`;
      }
      
      if (mj.version) {
        // Midjourney versiyonları: 5, 5.1, 5.2, 6, 6.1, 7, niji 5, niji 6
        if (mj.version.startsWith("niji")) {
          prompt += ` --${mj.version}`;
        } else {
          prompt += ` --v ${mj.version}`;
        }
      }
    }
  } else if (provider === "gemini") {
    prompt = `Generate a hyper-realistic image of ${prompt}`;
  } else if (provider === "kling") {
    prompt = `Create a cinematic video scene: ${prompt}`;
  } else if (provider === "leonardo") {
    prompt = `${prompt}, highly detailed, professional quality, 8K resolution`;
  }

  return { prompt, negativePrompt };
}

// ═══════════════════════════════════════════════════════════════════
// PROMPT PARSER (For Image Analysis)
// ═══════════════════════════════════════════════════════════════════

export function parseImageAnalysis(analysisText: string): Partial<PromptConfig> {
  // This would be enhanced with actual AI analysis
  // For now, returns a basic structure
  return {
    scene: {
      title: "",
      category: "other",
      description: analysisText,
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
  };
}

// ═══════════════════════════════════════════════════════════════════
// VARIATION GENERATOR
// ═══════════════════════════════════════════════════════════════════

export interface VariationTemplate {
  id: string;
  label: string;
  icon: string;
  description: string;
  modifier: (prompt: string) => string;
}

export const VARIATION_TEMPLATES: VariationTemplate[] = [
  {
    id: "time_sunrise",
    label: "Gün Doğumu",
    icon: "🌅",
    description: "Sahneyi gün doğumu ışığına çevir",
    modifier: (prompt) => prompt.replace(/golden hour|sunset|night|noon|blue hour/gi, "sunrise, early morning light"),
  },
  {
    id: "time_night",
    label: "Gece",
    icon: "🌙",
    description: "Sahneyi gece atmosferine çevir",
    modifier: (prompt) => prompt.replace(/golden hour|sunset|sunrise|noon|blue hour/gi, "night time, moonlight, city lights"),
  },
  {
    id: "weather_rain",
    label: "Yağmur Ekle",
    icon: "🌧️",
    description: "Yağmurlu hava koşulları ekle",
    modifier: (prompt) => `${prompt}, rainy weather, wet surfaces, rain drops, reflections on wet ground`,
  },
  {
    id: "weather_fog",
    label: "Sis Ekle",
    icon: "🌫️",
    description: "Sisli atmosfer ekle",
    modifier: (prompt) => `${prompt}, foggy atmosphere, mist, atmospheric haze, mysterious mood`,
  },
  {
    id: "style_cinematic",
    label: "Sinematik",
    icon: "🎬",
    description: "Sinematik görünüm ekle",
    modifier: (prompt) => `${prompt}, cinematic lighting, film grain, anamorphic lens flare, movie still`,
  },
  {
    id: "style_anime",
    label: "Anime Stili",
    icon: "🎌",
    description: "Anime stiline dönüştür",
    modifier: (prompt) => prompt.replace(/photorealistic|realistic|photography/gi, "anime style, Studio Ghibli inspired, cel shaded"),
  },
  {
    id: "angle_aerial",
    label: "Havadan Görünüm",
    icon: "🦅",
    description: "Kuşbakışı perspektif",
    modifier: (prompt) => prompt.replace(/eye level|low angle|high angle/gi, "aerial view, bird's eye perspective, drone shot"),
  },
  {
    id: "mood_dark",
    label: "Karanlık Mod",
    icon: "🖤",
    description: "Karanlık ve dramatik atmosfer",
    modifier: (prompt) => `${prompt}, dark mood, dramatic shadows, high contrast, moody atmosphere`,
  },
  {
    id: "color_vibrant",
    label: "Canlı Renkler",
    icon: "🌈",
    description: "Renkleri canlılaştır",
    modifier: (prompt) => `${prompt}, vibrant colors, saturated, colorful, vivid tones`,
  },
  {
    id: "detail_close",
    label: "Yakın Çekim",
    icon: "🔍",
    description: "Detaylara yakınlaş",
    modifier: (prompt) => `${prompt}, close-up shot, macro details, intricate details, sharp focus`,
  },
];
