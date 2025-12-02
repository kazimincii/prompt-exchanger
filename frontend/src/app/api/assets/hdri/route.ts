import { NextResponse } from "next/server";

// ═══════════════════════════════════════════════════════════════════
// HDRI API ROUTE - Bypasses CORS by fetching from server-side
// ═══════════════════════════════════════════════════════════════════

const POLY_HAVEN_API = "https://api.polyhaven.com";

interface PolyHavenAsset {
  name: string;
  categories: string[];
  tags: string[];
  download_count: number;
  date_published: string;
}

interface HDRIAsset {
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

function detectTimeOfDay(tags: string[]): string | undefined {
  const tagStr = tags.join(" ").toLowerCase();
  if (tagStr.includes("sunset") || tagStr.includes("evening")) return "sunset";
  if (tagStr.includes("sunrise") || tagStr.includes("morning")) return "sunrise";
  if (tagStr.includes("night") || tagStr.includes("dark")) return "night";
  if (tagStr.includes("noon") || tagStr.includes("midday")) return "noon";
  return "golden_hour";
}

function detectWeather(tags: string[]): string | undefined {
  const tagStr = tags.join(" ").toLowerCase();
  if (tagStr.includes("cloudy") || tagStr.includes("overcast")) return "overcast";
  if (tagStr.includes("storm") || tagStr.includes("thunder")) return "storm";
  if (tagStr.includes("fog") || tagStr.includes("mist")) return "fog";
  if (tagStr.includes("rain")) return "rain";
  if (tagStr.includes("snow")) return "snow";
  return "clear";
}

async function fetchPolyHavenHDRIs(): Promise<HDRIAsset[]> {
  try {
    const response = await fetch(`${POLY_HAVEN_API}/assets?t=hdris`, {
      next: { revalidate: 3600 }, // Cache for 1 hour
    });
    
    if (!response.ok) throw new Error("Poly Haven API error");
    
    const data: Record<string, PolyHavenAsset> = await response.json();
    
    return Object.entries(data).slice(0, 50).map(([id, asset]) => ({
      id: `polyhaven_${id}`,
      name: asset.name || id.replace(/_/g, " "),
      thumbnail: `https://cdn.polyhaven.com/asset_img/thumbs/${id}.png?width=256`,
      downloadUrl: `https://dl.polyhaven.org/file/ph-assets/HDRIs/hdr/1k/${id}_1k.hdr`,
      resolution: "1K",
      category: asset.categories?.[0] || "outdoor",
      tags: asset.tags || [],
      source: "polyhaven" as const,
      timeOfDay: detectTimeOfDay(asset.tags || []),
      weather: detectWeather(asset.tags || []),
    }));
  } catch (error) {
    console.error("Poly Haven HDRI fetch error:", error);
    return [];
  }
}

async function fetchAmbientCGHDRIs(): Promise<HDRIAsset[]> {
  try {
    const response = await fetch(
      "https://ambientcg.com/api/v2/full_json?type=HDRI&limit=50&include=previewImage,downloadFolders",
      { next: { revalidate: 3600 } }
    );
    
    if (!response.ok) throw new Error("AmbientCG API error");
    
    const data = await response.json();
    
    if (!data.foundAssets) return [];
    
    return data.foundAssets.map((asset: {
      assetId: string;
      displayName?: string;
      category?: string;
      tags?: string[];
      previewImage?: { uri?: string };
      downloadFolders?: { default?: { downloadFiletypeCategories?: { zip?: { downloads?: { downloadLink?: string }[] } } } };
    }) => ({
      id: `ambientcg_${asset.assetId}`,
      name: asset.displayName || asset.assetId,
      thumbnail: asset.previewImage?.uri || "/placeholder-hdri.jpg",
      downloadUrl: asset.downloadFolders?.default?.downloadFiletypeCategories?.zip?.downloads?.[0]?.downloadLink || "",
      resolution: "1K",
      category: asset.category || "outdoor",
      tags: asset.tags || [],
      source: "ambientcg" as const,
    }));
  } catch (error) {
    console.error("AmbientCG HDRI fetch error:", error);
    return [];
  }
}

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

export async function GET() {
  try {
    const [polyHavenHDRIs, ambientCGHDRIs] = await Promise.all([
      fetchPolyHavenHDRIs(),
      fetchAmbientCGHDRIs(),
    ]);
    
    let allHDRIs = [...polyHavenHDRIs, ...ambientCGHDRIs];
    
    // If no results from APIs, use mock data
    if (allHDRIs.length === 0) {
      allHDRIs = getMockHDRIs();
    }
    
    return NextResponse.json({
      success: true,
      data: allHDRIs,
      count: allHDRIs.length,
      sources: {
        polyhaven: polyHavenHDRIs.length,
        ambientcg: ambientCGHDRIs.length,
        mock: allHDRIs.length === getMockHDRIs().length,
      },
    });
  } catch (error) {
    console.error("HDRI API error:", error);
    return NextResponse.json({
      success: true,
      data: getMockHDRIs(),
      count: getMockHDRIs().length,
      sources: { mock: true },
      error: "Failed to fetch from external APIs, using fallback data",
    });
  }
}
