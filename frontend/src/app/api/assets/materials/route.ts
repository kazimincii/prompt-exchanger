import { NextResponse } from "next/server";

// ═══════════════════════════════════════════════════════════════════
// MATERIALS API ROUTE - Bypasses CORS by fetching from server-side
// ═══════════════════════════════════════════════════════════════════

const POLY_HAVEN_API = "https://api.polyhaven.com";

interface PolyHavenAsset {
  name: string;
  categories: string[];
  tags: string[];
  download_count: number;
  date_published: string;
}

interface MaterialAsset {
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

function detectMaterialType(categories: string[]): string {
  const catStr = categories.join(" ").toLowerCase();
  if (catStr.includes("wood")) return "wood";
  if (catStr.includes("metal")) return "metal";
  if (catStr.includes("stone") || catStr.includes("rock")) return "stone";
  if (catStr.includes("fabric") || catStr.includes("cloth")) return "fabric";
  if (catStr.includes("concrete")) return "concrete";
  if (catStr.includes("brick")) return "brick";
  if (catStr.includes("tile")) return "tile";
  return "surface";
}

async function fetchPolyHavenTextures(): Promise<MaterialAsset[]> {
  try {
    const response = await fetch(`${POLY_HAVEN_API}/assets?t=textures`, {
      next: { revalidate: 3600 },
    });
    
    if (!response.ok) throw new Error("Poly Haven API error");
    
    const data: Record<string, PolyHavenAsset> = await response.json();
    
    return Object.entries(data).slice(0, 50).map(([id, asset]) => ({
      id: `polyhaven_${id}`,
      name: asset.name || id.replace(/_/g, " "),
      thumbnail: `https://cdn.polyhaven.com/asset_img/thumbs/${id}.png?width=256`,
      downloadUrl: `https://dl.polyhaven.org/file/ph-assets/Textures/jpg/1k/${id}`,
      resolution: "1K",
      category: asset.categories?.[0] || "surface",
      type: detectMaterialType(asset.categories || []),
      maps: {
        albedo: `https://dl.polyhaven.org/file/ph-assets/Textures/jpg/1k/${id}/${id}_diff_1k.jpg`,
        normal: `https://dl.polyhaven.org/file/ph-assets/Textures/jpg/1k/${id}/${id}_nor_gl_1k.jpg`,
        roughness: `https://dl.polyhaven.org/file/ph-assets/Textures/jpg/1k/${id}/${id}_rough_1k.jpg`,
      },
      tags: asset.tags || [],
      source: "polyhaven" as const,
    }));
  } catch (error) {
    console.error("Poly Haven Textures fetch error:", error);
    return [];
  }
}

async function fetchAmbientCGMaterials(): Promise<MaterialAsset[]> {
  try {
    const response = await fetch(
      "https://ambientcg.com/api/v2/full_json?type=Material&limit=50&include=previewImage,downloadFolders",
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
      thumbnail: asset.previewImage?.uri || "/placeholder-material.jpg",
      downloadUrl: asset.downloadFolders?.default?.downloadFiletypeCategories?.zip?.downloads?.[0]?.downloadLink || "",
      resolution: "1K",
      category: asset.category || "surface",
      type: asset.category || "generic",
      maps: {},
      tags: asset.tags || [],
      source: "ambientcg" as const,
    }));
  } catch (error) {
    console.error("AmbientCG Materials fetch error:", error);
    return [];
  }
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

export async function GET() {
  try {
    const [polyHavenMaterials, ambientCGMaterials] = await Promise.all([
      fetchPolyHavenTextures(),
      fetchAmbientCGMaterials(),
    ]);
    
    let allMaterials = [...polyHavenMaterials, ...ambientCGMaterials];
    
    // If no results from APIs, use mock data
    if (allMaterials.length === 0) {
      allMaterials = getMockMaterials();
    }
    
    return NextResponse.json({
      success: true,
      data: allMaterials,
      count: allMaterials.length,
      sources: {
        polyhaven: polyHavenMaterials.length,
        ambientcg: ambientCGMaterials.length,
        mock: allMaterials.length === getMockMaterials().length,
      },
    });
  } catch (error) {
    console.error("Materials API error:", error);
    return NextResponse.json({
      success: true,
      data: getMockMaterials(),
      count: getMockMaterials().length,
      sources: { mock: true },
      error: "Failed to fetch from external APIs, using fallback data",
    });
  }
}
