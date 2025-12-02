"use client";

import React, { useState } from "react";
import { motion } from "framer-motion";
import { 
  Sparkles, 
  Copy, 
  Heart, 
  Share2, 
  Check
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { useUIStore } from "@/store";
import { cn } from "@/lib/utils";

interface PromptCard {
  id: number;
  image: string;
  title: string;
  prompt: string;
  author: string;
  likes: number;
  isLiked?: boolean;
  tags: string[];
  model: string;
}

const MOCK_PROMPTS: PromptCard[] = [
  {
    id: 1,
    image: "https://images.unsplash.com/photo-1573455494060-c5595004fb6c?q=80&w=1000&auto=format&fit=crop",
    title: "Cyberpunk Cityscape",
    prompt: "A futuristic city at night, neon lights, rain reflecting on wet pavement, cyberpunk aesthetic, highly detailed, 8k resolution --ar 16:9",
    author: "NeonDreamer",
    likes: 1234,
    tags: ["cyberpunk", "city", "night", "neon"],
    model: "FLUX Pro"
  },
  {
    id: 2,
    image: "https://images.unsplash.com/photo-1518837695005-2083093ee35b?q=80&w=1000&auto=format&fit=crop",
    title: "Ethereal Forest",
    prompt: "Mystical forest with glowing mushrooms, ethereal fog, sunlight filtering through trees, fantasy art style, magical atmosphere --v 6.0",
    author: "NatureWhisperer",
    likes: 892,
    tags: ["fantasy", "forest", "magical", "nature"],
    model: "Midjourney"
  },
  {
    id: 3,
    image: "https://images.unsplash.com/photo-1567095761054-7a02e69e5c43?q=80&w=1000&auto=format&fit=crop",
    title: "Abstract Fluid Art",
    prompt: "Swirling colors of gold and blue, liquid marble texture, abstract expressionism, high contrast, macro photography style",
    author: "ArtFlow",
    likes: 567,
    tags: ["abstract", "art", "fluid", "colorful"],
    model: "FLUX Dev"
  },
  {
    id: 4,
    image: "https://images.unsplash.com/photo-1446776811953-b23d57bd21aa?q=80&w=1000&auto=format&fit=crop",
    title: "Retro Space Station",
    prompt: "1970s sci-fi book cover art, space station orbiting a red planet, retro-futurism, grain texture, muted colors",
    author: "RetroSciFi",
    likes: 423,
    tags: ["retro", "space", "scifi", "vintage"],
    model: "FLUX Pro"
  },
  {
    id: 5,
    image: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?q=80&w=1000&auto=format&fit=crop",
    title: "Minimalist Portrait",
    prompt: "Double exposure portrait, silhouette of a woman combined with a mountain landscape, minimalist style, black and white",
    author: "MonoMaster",
    likes: 789,
    tags: ["portrait", "minimalist", "bw", "artistic"],
    model: "Gemini"
  },
  {
    id: 6,
    image: "https://images.unsplash.com/photo-1509281373149-e957c6296406?q=80&w=1000&auto=format&fit=crop",
    title: "Steampunk Gadget",
    prompt: "Intricate steampunk pocket watch, brass gears, steam rising, macro shot, depth of field, cinematic lighting",
    author: "GearHead",
    likes: 654,
    tags: ["steampunk", "macro", "vintage", "mechanical"],
    model: "FLUX Pro"
  },
  {
    id: 7,
    image: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?q=80&w=1000&auto=format&fit=crop",
    title: "Golden Hour Portrait",
    prompt: "Cinematic portrait of a man at golden hour, warm sunlight, bokeh background, shallow depth of field, professional photography",
    author: "PortraitPro",
    likes: 1456,
    tags: ["portrait", "golden hour", "cinematic", "bokeh"],
    model: "FLUX Pro"
  },
  {
    id: 8,
    image: "https://images.unsplash.com/photo-1519681393784-d120267933ba?q=80&w=1000&auto=format&fit=crop",
    title: "Starry Mountain Night",
    prompt: "Majestic snow-capped mountain under a starry sky, milky way galaxy visible, long exposure photography, epic landscape",
    author: "NightScaper",
    likes: 2341,
    tags: ["landscape", "stars", "mountain", "night"],
    model: "Midjourney"
  },
  {
    id: 9,
    image: "https://images.unsplash.com/photo-1534447677768-be436bb09401?q=80&w=1000&auto=format&fit=crop",
    title: "Japanese Zen Garden",
    prompt: "Traditional Japanese zen garden, raked sand patterns, stone arrangements, cherry blossom trees, peaceful morning light",
    author: "ZenMaster",
    likes: 876,
    tags: ["japanese", "zen", "garden", "peaceful"],
    model: "FLUX Pro"
  },
  {
    id: 10,
    image: "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?q=80&w=1000&auto=format&fit=crop",
    title: "Abstract Gradient Art",
    prompt: "Vibrant gradient abstract art, flowing colors from purple to orange, 3D depth effect, modern digital art style",
    author: "ColorWave",
    likes: 1122,
    tags: ["abstract", "gradient", "colorful", "modern"],
    model: "FLUX Dev"
  },
  {
    id: 11,
    image: "https://images.unsplash.com/photo-1485846234645-a62644f84728?q=80&w=1000&auto=format&fit=crop",
    title: "Cinematic Movie Scene",
    prompt: "Film noir style scene, dramatic shadows, vintage camera, moody lighting, 35mm film aesthetic, Hollywood golden age",
    author: "CinematicArt",
    likes: 987,
    tags: ["cinematic", "film noir", "vintage", "dramatic"],
    model: "Midjourney"
  },
  {
    id: 12,
    image: "https://images.unsplash.com/photo-1470071459604-3b5ec3a7fe05?q=80&w=1000&auto=format&fit=crop",
    title: "Misty Forest Dawn",
    prompt: "Enchanted forest at dawn, rays of light through fog, mystical atmosphere, ethereal glow, fantasy landscape photography",
    author: "MistWalker",
    likes: 1567,
    tags: ["forest", "mist", "dawn", "ethereal"],
    model: "FLUX Pro"
  },
  {
    id: 13,
    image: "https://images.unsplash.com/photo-1451187580459-43490279c0fa?q=80&w=1000&auto=format&fit=crop",
    title: "Digital Earth Globe",
    prompt: "Glowing digital Earth from space, network connections, data visualization, futuristic technology, blue neon lights",
    author: "DataViz",
    likes: 734,
    tags: ["space", "technology", "digital", "futuristic"],
    model: "FLUX Dev"
  },
  {
    id: 14,
    image: "https://images.unsplash.com/photo-1596394516093-501ba68a0ba6?q=80&w=1000&auto=format&fit=crop",
    title: "Luxury Interior Design",
    prompt: "Modern luxury living room, minimalist design, marble and gold accents, natural lighting, architectural photography",
    author: "InteriorPro",
    likes: 645,
    tags: ["interior", "luxury", "modern", "design"],
    model: "FLUX Pro"
  },
  {
    id: 15,
    image: "https://images.unsplash.com/photo-1535082623926-b39352a03fb7?q=80&w=1000&auto=format&fit=crop",
    title: "Ocean Sunset",
    prompt: "Dramatic ocean sunset, orange and purple sky, silhouette of sailing boat, golden hour reflection on water, seascape",
    author: "SeascapePro",
    likes: 1890,
    tags: ["ocean", "sunset", "seascape", "dramatic"],
    model: "Midjourney"
  },
  {
    id: 16,
    image: "https://images.unsplash.com/photo-1617791160505-6f00504e3519?q=80&w=1000&auto=format&fit=crop",
    title: "Neon Robot Portrait",
    prompt: "Futuristic robot face, glowing neon accents, chrome reflections, cyberpunk style, detailed mechanical parts, sci-fi art",
    author: "RobotArtist",
    likes: 2156,
    tags: ["robot", "neon", "cyberpunk", "scifi"],
    model: "FLUX Pro"
  },
  {
    id: 17,
    image: "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?q=80&w=1000&auto=format&fit=crop",
    title: "Alpine Lake Reflection",
    prompt: "Crystal clear alpine lake, perfect mountain reflection, early morning calm, Swiss Alps landscape, ultra detailed",
    author: "LakeView",
    likes: 1678,
    tags: ["lake", "mountains", "reflection", "nature"],
    model: "Midjourney"
  },
  {
    id: 18,
    image: "https://images.unsplash.com/photo-1614854262318-831574f15f1f?q=80&w=1000&auto=format&fit=crop",
    title: "Aurora Borealis",
    prompt: "Northern lights dancing over frozen lake, vibrant green and purple aurora, starry night sky, Iceland landscape",
    author: "AuroraPro",
    likes: 2890,
    tags: ["aurora", "night", "nature", "iceland"],
    model: "FLUX Pro"
  }
];

export default function ExplorePage() {
  const [copiedId, setCopiedId] = useState<number | null>(null);
  const [remixDialogOpen, setRemixDialogOpen] = useState(false);
  const [selectedPrompt, setSelectedPrompt] = useState<PromptCard | null>(null);
  const [prompts, setPrompts] = useState<PromptCard[]>(MOCK_PROMPTS);
  
  const { setCurrentPage } = useUIStore();

  const handleCopyPrompt = async (id: number, prompt: string) => {
    await navigator.clipboard.writeText(prompt);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleLike = (id: number) => {
    setPrompts(prev => prev.map(p => 
      p.id === id 
        ? { ...p, isLiked: !p.isLiked, likes: p.isLiked ? p.likes - 1 : p.likes + 1 }
        : p
    ));
  };

  const handleRemix = (promptCard: PromptCard) => {
    setSelectedPrompt(promptCard);
    setRemixDialogOpen(true);
  };

  const confirmRemix = () => {
    if (selectedPrompt) {
      // Navigate to builder with the prompt
      setCurrentPage('create-subject');
      setRemixDialogOpen(false);
    }
  };

  const handleShare = async (promptCard: PromptCard) => {
    const shareData = {
      title: promptCard.title,
      text: `Check out this amazing AI art: ${promptCard.prompt}`,
      url: window.location.href,
    };

    if (navigator.share) {
      await navigator.share(shareData);
    } else {
      await navigator.clipboard.writeText(`${promptCard.title}\n\n${promptCard.prompt}`);
    }
  };

  // Sort by likes (most popular first)
  const sortedPrompts = [...prompts].sort((a, b) => b.likes - a.likes);

  return (
    <div className="min-h-screen pt-8 pb-12 px-4 sm:px-6 lg:px-8" style={{ background: 'var(--color-bg-primary)', color: 'var(--auto-font-color, #fff)' }}>
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-12"
        >
          <h1 className="text-4xl md:text-6xl font-bold text-white mb-4 tracking-tight">
            Explore <span className="text-zinc-500">Inspiration</span>
          </h1>
          <p className="text-zinc-400 text-lg max-w-2xl mx-auto">
            Discover a curated collection of AI-generated masterpieces and the prompts that created them.
          </p>
        </motion.div>

        {/* Prompt Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {sortedPrompts.map((item, index) => (
            <motion.div
              key={item.id}
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: index * 0.05 }}
              className="group relative aspect-[4/5] rounded-2xl overflow-hidden bg-zinc-900 border border-zinc-800 hover:border-zinc-600 transition-all duration-500"
            >
              {/* Image Background */}
              <div 
                className="absolute inset-0 bg-cover bg-center transition-transform duration-700 group-hover:scale-110"
                style={{ backgroundImage: `url(${item.image})` }}
              />
              
              {/* Overlay */}
              <div className="absolute inset-0 bg-gradient-to-t from-black via-black/50 to-transparent opacity-60 group-hover:opacity-80 transition-opacity" />

              {/* Model Badge */}
              <div className="absolute top-4 left-4">
                <Badge className="bg-black/50 text-white border-white/20 backdrop-blur-sm">
                  {item.model}
                </Badge>
              </div>

              {/* Content */}
              <div className="absolute inset-0 p-6 flex flex-col justify-end transform translate-y-4 group-hover:translate-y-0 transition-transform duration-300">
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <h3 className="text-xl font-bold text-white">{item.title}</h3>
                    <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity delay-100">
                      <Button 
                        size="icon" 
                        variant="ghost" 
                        className={cn(
                          "h-8 w-8 rounded-full bg-white/10 hover:bg-white/20 text-white",
                          item.isLiked && "text-red-500"
                        )}
                        onClick={() => handleLike(item.id)}
                      >
                        <Heart className={cn("w-4 h-4", item.isLiked && "fill-current")} />
                      </Button>
                      <Button 
                        size="icon" 
                        variant="ghost" 
                        className="h-8 w-8 rounded-full bg-white/10 hover:bg-white/20 text-white"
                        onClick={() => handleShare(item)}
                      >
                        <Share2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                  
                  <p className="text-sm text-zinc-300 line-clamp-2 group-hover:line-clamp-none transition-all">
                    {item.prompt}
                  </p>

                  {/* Tags */}
                  <div className="flex flex-wrap gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                    {item.tags.slice(0, 3).map(tag => (
                      <Badge key={tag} variant="secondary" className="bg-white/10 text-white text-xs">
                        #{tag}
                      </Badge>
                    ))}
                  </div>

                  {/* Author & Likes */}
                  <div className="flex items-center justify-between text-sm text-zinc-400">
                    <span>by @{item.author}</span>
                    <span className="flex items-center gap-1">
                      <Heart className="w-3 h-3" />
                      {item.likes}
                    </span>
                  </div>

                  {/* Action Buttons */}
                  <div className="pt-4 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex gap-2">
                    <Button 
                      variant="premium" 
                      size="sm" 
                      className="w-full gap-2"
                      onClick={() => handleCopyPrompt(item.id, item.prompt)}
                    >
                      {copiedId === item.id ? (
                        <>
                          <Check className="w-4 h-4" />
                          Copied!
                        </>
                      ) : (
                        <>
                          <Copy className="w-4 h-4" />
                          Copy Prompt
                        </>
                      )}
                    </Button>
                    <Button 
                      variant="outline" 
                      size="sm" 
                      className="w-full gap-2 bg-black/50 border-white/20 text-white hover:bg-white/10"
                      onClick={() => handleRemix(item)}
                    >
                      <Sparkles className="w-4 h-4" />
                      Remix
                    </Button>
                  </div>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
        
        {/* Load More */}
        {sortedPrompts.length > 0 && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.3 }}
            className="mt-12 text-center"
          >
            <Button variant="outline" className="border-zinc-700 text-zinc-400 hover:text-white hover:border-zinc-500">
              Load More
            </Button>
          </motion.div>
        )}
      </div>

      {/* Remix Dialog */}
      <Dialog open={remixDialogOpen} onOpenChange={setRemixDialogOpen}>
        <DialogContent className="bg-zinc-900 border-zinc-800 text-white max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-yellow-500" />
              Remix This Prompt
            </DialogTitle>
          </DialogHeader>
          
          {selectedPrompt && (
            <div className="space-y-4">
              <div className="rounded-lg overflow-hidden aspect-video">
                <img 
                  src={selectedPrompt.image} 
                  alt={selectedPrompt.title}
                  className="w-full h-full object-cover"
                />
              </div>
              
              <div>
                <h4 className="font-semibold mb-2">{selectedPrompt.title}</h4>
                <p className="text-sm text-zinc-400">{selectedPrompt.prompt}</p>
              </div>

              <div className="flex gap-2">
                <Button 
                  variant="outline" 
                  className="flex-1 border-zinc-700"
                  onClick={() => setRemixDialogOpen(false)}
                >
                  Cancel
                </Button>
                <Button 
                  variant="premium" 
                  className="flex-1"
                  onClick={confirmRemix}
                >
                  <Sparkles className="w-4 h-4 mr-2" />
                  Open in Builder
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
