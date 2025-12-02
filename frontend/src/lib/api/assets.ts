import { HDRIAsset, MaterialAsset } from "@/types";

// ═══════════════════════════════════════════════════════════════════
// ASSET API CLIENT - Fetches from Next.js API routes (no CORS issues)
// ═══════════════════════════════════════════════════════════════════

interface APIResponse<T> {
  success: boolean;
  data: T[];
  count: number;
  sources?: {
    polyhaven?: number;
    ambientcg?: number;
    mock?: boolean;
  };
  error?: string;
}

// ═══════════════════════════════════════════════════════════════════
// HDRI ASSETS
// ═══════════════════════════════════════════════════════════════════

export async function fetchAllHDRIs(): Promise<HDRIAsset[]> {
  try {
    const response = await fetch("/api/assets/hdri");
    
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    
    const result: APIResponse<HDRIAsset> = await response.json();
    
    if (result.success && result.data.length > 0) {
      return result.data;
    }
    
    return getMockHDRIs();
  } catch (error) {
    console.error("Error fetching HDRIs:", error);
    return getMockHDRIs();
  }
}

// ═══════════════════════════════════════════════════════════════════
// MATERIAL ASSETS
// ═══════════════════════════════════════════════════════════════════

export async function fetchAllMaterials(): Promise<MaterialAsset[]> {
  try {
    const response = await fetch("/api/assets/materials");
    
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    
    const result: APIResponse<MaterialAsset> = await response.json();
    
    if (result.success && result.data.length > 0) {
      return result.data;
    }
    
    return getMockMaterials();
  } catch (error) {
    console.error("Error fetching materials:", error);
    return getMockMaterials();
  }
}

// ═══════════════════════════════════════════════════════════════════
// MOCK DATA (Fallback when API is unavailable)
// ═══════════════════════════════════════════════════════════════════

function getMockHDRIs(): HDRIAsset[] {
  return [
    {
      id: "mock_golden_bay",
      name: "Golden Bay Sunset",
      thumbnail: "https://images.unsplash.com/photo-1507400492013-162706c8c05e?w=256&h=128&fit=crop",
      downloadUrl: "#",
      resolution: "4K",
      category: "outdoor",
      timeOfDay: "sunset",
      weather: "clear",
      tags: ["sunset", "beach", "golden", "warm"],
      source: "local",
    },
    {
      id: "mock_city_night",
      name: "City Night Lights",
      thumbnail: "https://images.unsplash.com/photo-1519501025264-65ba15a82390?w=256&h=128&fit=crop",
      downloadUrl: "#",
      resolution: "4K",
      category: "urban",
      timeOfDay: "night",
      weather: "clear",
      tags: ["city", "night", "neon", "urban"],
      source: "local",
    },
    {
      id: "mock_forest_fog",
      name: "Misty Forest Morning",
      thumbnail: "https://images.unsplash.com/photo-1542273917363-3b1817f69a2d?w=256&h=128&fit=crop",
      downloadUrl: "#",
      resolution: "4K",
      category: "nature",
      timeOfDay: "sunrise",
      weather: "fog",
      tags: ["forest", "fog", "morning", "mystical"],
      source: "local",
    },
    {
      id: "mock_desert_noon",
      name: "Desert High Noon",
      thumbnail: "https://images.unsplash.com/photo-1509316785289-025f5b846b35?w=256&h=128&fit=crop",
      downloadUrl: "#",
      resolution: "4K",
      category: "outdoor",
      timeOfDay: "noon",
      weather: "clear",
      tags: ["desert", "hot", "sand", "bright"],
      source: "local",
    },
    {
      id: "mock_studio_soft",
      name: "Soft Studio Light",
      thumbnail: "https://images.unsplash.com/photo-1604754742629-3e5728249d73?w=256&h=128&fit=crop",
      downloadUrl: "#",
      resolution: "4K",
      category: "indoor",
      timeOfDay: "noon",
      weather: "clear",
      tags: ["studio", "soft", "professional", "neutral"],
      source: "local",
    },
    {
      id: "mock_overcast",
      name: "Overcast Sky",
      thumbnail: "https://images.unsplash.com/photo-1534088568595-a066f410bcda?w=256&h=128&fit=crop",
      downloadUrl: "#",
      resolution: "4K",
      category: "outdoor",
      timeOfDay: "noon",
      weather: "overcast",
      tags: ["cloudy", "soft", "diffused", "grey"],
      source: "local",
    },
  ];
}

function getMockMaterials(): MaterialAsset[] {
  return [
    {
      id: "mock_concrete",
      name: "Weathered Concrete",
      thumbnail: "https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=256&h=256&fit=crop",
      downloadUrl: "#",
      resolution: "4K",
      category: "architectural",
      type: "concrete",
      maps: {},
      tags: ["concrete", "weathered", "urban", "rough"],
      source: "local",
    },
    {
      id: "mock_wood",
      name: "Oak Wood Planks",
      thumbnail: "https://images.unsplash.com/photo-1558618047-3c8c76ca7d13?w=256&h=256&fit=crop",
      downloadUrl: "#",
      resolution: "4K",
      category: "wood",
      type: "wood",
      maps: {},
      tags: ["wood", "oak", "planks", "warm"],
      source: "local",
    },
    {
      id: "mock_metal",
      name: "Brushed Steel",
      thumbnail: "https://images.unsplash.com/photo-1567538096630-e0c55bd6374c?w=256&h=256&fit=crop",
      downloadUrl: "#",
      resolution: "4K",
      category: "metal",
      type: "metal",
      maps: {},
      tags: ["metal", "steel", "brushed", "industrial"],
      source: "local",
    },
    {
      id: "mock_marble",
      name: "White Marble",
      thumbnail: "https://images.unsplash.com/photo-1618220048045-10a6dbdf83e0?w=256&h=256&fit=crop",
      downloadUrl: "#",
      resolution: "4K",
      category: "stone",
      type: "stone",
      maps: {},
      tags: ["marble", "white", "luxury", "smooth"],
      source: "local",
    },
    {
      id: "mock_brick",
      name: "Red Brick Wall",
      thumbnail: "https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=256&h=256&fit=crop",
      downloadUrl: "#",
      resolution: "4K",
      category: "architectural",
      type: "brick",
      maps: {},
      tags: ["brick", "red", "wall", "rustic"],
      source: "local",
    },
    {
      id: "mock_fabric",
      name: "Linen Fabric",
      thumbnail: "https://images.unsplash.com/photo-1528459105426-b9548367069b?w=256&h=256&fit=crop",
      downloadUrl: "#",
      resolution: "4K",
      category: "fabric",
      type: "fabric",
      maps: {},
      tags: ["fabric", "linen", "soft", "natural"],
      source: "local",
    },
  ];
}
