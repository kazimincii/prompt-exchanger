"use client";

import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Wand2, Layers } from "lucide-react";
import { BuilderPanels } from "@/components/builder/panels";
import { PromptPreview, TemplatesSidebar } from "@/components/builder/prompt-preview";
import { PromptVariations } from "@/components/builder/prompt-variations";
import { ImageAnalyzer } from "@/components/image-analyzer";
import { AssetBrowser } from "@/components/asset-browser";
import { AIChat } from "@/components/ai-chat";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useUIStore } from "@/store";
import { Sidebar, TopBar, ContentTabs } from "@/components/layout";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { cn } from "@/lib/utils";
import ExplorePage from "@/app/explore/page";

export default function HomePage() {
  const { currentPage, assetBrowserOpen, setAssetBrowserOpen } = useUIStore();
  const [assetBrowserType, setAssetBrowserType] = useState<"hdri" | "material">("hdri");
  const [rightPanelTab, setRightPanelTab] = useState<"preview" | "variations">("preview");

  const openAssetBrowser = (type: "hdri" | "material") => {
    setAssetBrowserType(type);
    setAssetBrowserOpen(true);
  };

  const isCreateMode = currentPage.startsWith("create-");
  const getActiveSection = () => {
    switch (currentPage) {
      case "create-subject": return "scene";
      case "create-environment": return "environment";
      case "create-lighting": return "lighting";
      case "create-camera": return "camera";
      case "create-style": return "style";
      case "create-negative": return "negative";
      case "create-advanced": return "advanced";
      default: return undefined;
    }
  };

  return (
    <div className="h-screen flex flex-col font-sans text-foreground selection:bg-white/20 overflow-hidden">
      {/* Top Navigation */}
      <div className="relative z-[100] border-b border-white/5 bg-[#0a0a0a]/80 backdrop-blur-2xl">
        <TopBar />
        {/* Content Tabs */}
        <div className="mt-4 px-6 pb-4 relative z-[80]">
          <ContentTabs />
        </div>
      </div>

      <div className="flex flex-1 overflow-hidden relative gap-10">
        {/* Sidebar */}
        <Sidebar />

        {/* Main Content */}
        <main className="flex-1 flex flex-col relative overflow-hidden">

          {/* Content Area */}
          <div className="flex-1 overflow-hidden relative z-20">
            <AnimatePresence mode="wait">
            {/* Builder Tab */}
            {isCreateMode && (
              <motion.div
                key="builder"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.3, ease: "easeOut" }}
                className="h-full flex gap-10"
              >
                {/* Left Panel - Builder Options */}
                <div className="flex-1 flex flex-col relative overflow-hidden">
                  <div className="flex-1 overflow-hidden p-6 relative">
                    <div className="h-full flex flex-col items-center justify-center text-center relative z-10">
                      <div className="w-full flex-1 flex flex-col items-center">
                        <BuilderPanels activeSection={getActiveSection()} />
                      </div>
                    </div>
                  </div>
                  
                  {/* Progress Bar */}
                  <div className="w-full z-20 pb-6 pt-2 px-6">
                    <ProgressBar />
                  </div>
                </div>

                {/* Right Panel - Preview & Variations */}
                <div className="w-full max-w-md lg:max-w-[420px] border-l border-white/5 flex flex-col overflow-hidden relative z-10">
                  {/* Tab Switcher */}
                  <div className="flex items-center gap-1 p-3 border-b border-white/5 relative z-10">
                    <button
                      onClick={() => setRightPanelTab("preview")}
                      className={cn(
                        "flex-1 flex items-center justify-center gap-2 py-2.5 rounded-lg text-sm font-medium transition-all",
                        rightPanelTab === "preview"
                          ? "bg-white text-black shadow-lg shadow-white/10"
                          : "text-zinc-500 hover:text-zinc-300 hover:bg-white/5"
                      )}
                    >
                      <Wand2 className="w-4 h-4" />
                      Preview
                    </button>
                    <button
                      onClick={() => setRightPanelTab("variations")}
                      className={cn(
                        "flex-1 flex items-center justify-center gap-2 py-2.5 rounded-lg text-sm font-medium transition-all",
                        rightPanelTab === "variations"
                          ? "bg-white text-black shadow-lg shadow-white/10"
                          : "text-zinc-500 hover:text-zinc-300 hover:bg-white/5"
                      )}
                    >
                      <Layers className="w-4 h-4" />
                      Variations
                    </button>
                  </div>
                  
                  {/* Tab Content */}
                  <div className="flex-1 overflow-hidden p-5 relative z-10">
                    <AnimatePresence mode="wait">
                      {rightPanelTab === "preview" ? (
                        <motion.div
                          key="preview"
                          initial={{ opacity: 0, x: -10 }}
                          animate={{ opacity: 1, x: 0 }}
                          exit={{ opacity: 0, x: 10 }}
                          transition={{ duration: 0.2 }}
                          className="h-full"
                        >
                          <PromptPreview />
                        </motion.div>
                      ) : (
                        <motion.div
                          key="variations"
                          initial={{ opacity: 0, x: 10 }}
                          animate={{ opacity: 1, x: 0 }}
                          exit={{ opacity: 0, x: -10 }}
                          transition={{ duration: 0.2 }}
                          className="h-full"
                        >
                          <PromptVariations />
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                </div>
              </motion.div>
            )}

            {/* Analyzer Tab */}
            {currentPage === "analyzer" && (
              <motion.div
                key="analyzer"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="h-full overflow-hidden p-6"
              >
                <div className="h-full flex flex-col items-center justify-center text-center">
                  <div className="w-full max-w-4xl">
                    <ImageAnalyzer />
                  </div>
                </div>
              </motion.div>
            )}

            {/* Assets Tab */}
            {currentPage === "assets" && (
              <motion.div
                key="assets"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="h-full overflow-hidden p-6"
              >
                <div className="h-full flex flex-col items-center justify-center text-center">
                  <div className="w-full max-w-6xl grid md:grid-cols-2 gap-6">
                  {/* HDRI Card */}
                  <Card 
                    className="bg-[#121212] border-white/5 hover:border-white/20 transition-all cursor-pointer group hover:shadow-2xl hover:shadow-white/5"
                    onClick={() => openAssetBrowser("hdri")}
                  >
                    <CardContent className="p-8">
                      <div className="flex items-center gap-6 mb-6">
                        <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-amber-500/20 to-orange-600/20 flex items-center justify-center border border-amber-500/20">
                          <span className="text-3xl">🌅</span>
                        </div>
                        <div>
                          <h3 className="text-2xl font-bold text-white mb-1">HDRI Environments</h3>
                          <p className="text-zinc-500">High dynamic range lighting for realistic renders</p>
                        </div>
                      </div>
                      <div className="grid grid-cols-3 gap-3 mb-6">
                        {["🏙️", "🌲", "🏜️"].map((icon, i) => (
                          <div key={i} className="aspect-video rounded-xl bg-white/5 flex items-center justify-center text-2xl border border-white/5 group-hover:border-white/10 transition-colors">
                            {icon}
                          </div>
                        ))}
                      </div>
                      <div className="flex items-center justify-between pt-4 border-t border-white/5">
                        <span className="text-sm text-zinc-500">1000+ Assets</span>
                        <Badge className="bg-white/10 text-white hover:bg-white/20 border-none">
                          Free Access
                        </Badge>
                      </div>
                    </CardContent>
                  </Card>

                  {/* Materials Card */}
                  <Card 
                    className="bg-[#121212] border-white/5 hover:border-white/20 transition-all cursor-pointer group hover:shadow-2xl hover:shadow-white/5"
                    onClick={() => openAssetBrowser("material")}
                  >
                    <CardContent className="p-8">
                      <div className="flex items-center gap-6 mb-6">
                        <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-blue-500/20 to-cyan-600/20 flex items-center justify-center border border-blue-500/20">
                          <span className="text-3xl">🧱</span>
                        </div>
                        <div>
                          <h3 className="text-2xl font-bold text-white mb-1">PBR Materials</h3>
                          <p className="text-zinc-500">Physically based rendering textures</p>
                        </div>
                      </div>
                      <div className="grid grid-cols-3 gap-3 mb-6">
                        {["🪨", "🪵", "🧱"].map((icon, i) => (
                          <div key={i} className="aspect-square rounded-xl bg-white/5 flex items-center justify-center text-2xl border border-white/5 group-hover:border-white/10 transition-colors">
                            {icon}
                          </div>
                        ))}
                      </div>
                      <div className="flex items-center justify-between pt-4 border-t border-white/5">
                        <span className="text-sm text-zinc-500">500+ Materials</span>
                        <Badge className="bg-white/10 text-white hover:bg-white/20 border-none">
                          Free Access
                        </Badge>
                      </div>
                    </CardContent>
                  </Card>
                  </div>
                </div>
              </motion.div>
            )}

            {/* Templates Tab */}
            {currentPage === "templates" && (
              <motion.div
                key="templates"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="h-full overflow-hidden p-6"
              >
                <div className="h-full flex flex-col items-center justify-center text-center">
                  <div className="w-full max-w-2xl">
                    <TemplatesSidebar />
                  </div>
                </div>
              </motion.div>
            )}

            {/* Explore Tab */}
            {currentPage === "explore" && (
              <motion.div
                key="explore"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="h-full overflow-hidden"
              >
                <ExplorePage />
              </motion.div>
            )}

            {/* Chat Tab (Moved from TopBar) */}
            {currentPage === "chat" && (
              <motion.div
                key="chat"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="h-full overflow-hidden relative"
              >
                <AIChat isOpen={true} onClose={() => {}} variant="embedded" />
              </motion.div>
            )}
            </AnimatePresence>
          </div>

        </main>
      </div>

      {/* Asset Browser Modal */}
      <AssetBrowser
        isOpen={assetBrowserOpen}
        onClose={() => setAssetBrowserOpen(false)}
        type={assetBrowserType}
        onSelect={(asset) => {
          console.log("Selected asset:", asset);
          setAssetBrowserOpen(false);
        }}
      />
    </div>
  );
}
