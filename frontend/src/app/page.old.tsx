"use client";

import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Link from "next/link";
import { 
  Wand2, 
  Image as ImageIcon, 
  Layers, 
  Menu,
  Sparkles,
  Moon,
  HelpCircle,
  Bell,
  Pen,
  LayoutGrid,
  Palette,
  MessageSquare,
  CheckSquare,
  ChevronDown,
  Settings,
  Bot
} from "lucide-react";
import { cn } from "@/lib/utils";
import { BuilderPanels } from "@/components/builder/panels";
import { PromptPreview, TemplatesSidebar } from "@/components/builder/prompt-preview";
import { ImageAnalyzer } from "@/components/image-analyzer";
import { AssetBrowser } from "@/components/asset-browser";
import { AIChat } from "@/components/ai-chat";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { PROVIDERS } from "@/lib/constants";
import { usePromptConfigStore } from "@/store";

// ═══════════════════════════════════════════════════════════════════
// MIDJOURNEY-STYLE NAVIGATION
// ═══════════════════════════════════════════════════════════════════

const MAIN_NAV = [
  { id: "explore", label: "Explore", icon: Sparkles, isHighlighted: true },
  { id: "builder", label: "Create", icon: Pen },
  { id: "analyzer", label: "Edit", icon: ImageIcon },
  { id: "assets", label: "Organize", icon: LayoutGrid },
];

const AESTHETICS_NAV = [
  { id: "templates", label: "Personalize", icon: Palette },
  { id: "moodboards", label: "Moodboards", icon: Layers },
  { id: "style-creator", label: "Style Creator", icon: Wand2, badge: "Beta" },
];

const COMMUNITY_NAV = [
  { id: "chat", label: "Chat", icon: MessageSquare },
  { id: "tasks", label: "Tasks", icon: CheckSquare },
];

const BOTTOM_NAV = [
  { id: "help", label: "Help", icon: HelpCircle },
  { id: "updates", label: "Updates", icon: Bell },
  { id: "dark-mode", label: "Dark Mode", icon: Moon },
];

// ═══════════════════════════════════════════════════════════════════
// MIDJOURNEY-STYLE SIDEBAR
// ═══════════════════════════════════════════════════════════════════

interface NavItemType {
  id: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  isHighlighted?: boolean;
  badge?: string;
}

function MidjourneySidebar({ 
  activeTab, 
  setActiveTab,
  isOpen,
  setIsOpen 
}: { 
  activeTab: string;
  setActiveTab: (tab: string) => void;
  isOpen: boolean;
  setIsOpen: (open: boolean) => void;
}) {
  const NavItem = ({ item, isActive }: { item: NavItemType; isActive: boolean }) => {
    const Icon = item.icon;
    return (
      <button
        onClick={() => {
          setActiveTab(item.id);
          setIsOpen(false);
        }}
        className={cn(
          "w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-[13px] font-medium transition-all duration-200",
          isActive
            ? "bg-[#E54D2E] text-white"
            : "text-zinc-400 hover:bg-zinc-800/50 hover:text-zinc-200"
        )}
      >
        <Icon className="w-[18px] h-[18px]" />
        <span>{item.label}</span>
        {item.badge && (
          <span className="ml-auto text-[10px] font-semibold text-emerald-400">
            {item.badge}
          </span>
        )}
      </button>
    );
  };

  return (
    <>
      {/* Mobile overlay */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40 lg:hidden"
            onClick={() => setIsOpen(false)}
          />
        )}
      </AnimatePresence>

      {/* Sidebar */}
      <motion.aside
        initial={false}
        animate={{ x: isOpen ? 0 : "-100%" }}
        transition={{ type: "spring", damping: 25, stiffness: 200 }}
        className={cn(
          "fixed lg:relative inset-y-0 left-0 z-50",
          "w-[200px] bg-[#1a1a1c] border-r border-zinc-800/50",
          "flex flex-col",
          "lg:translate-x-0 lg:z-auto"
        )}
      >
        {/* Logo */}
        <div className="p-4 pb-6">
          <div className="flex items-center gap-2">
            <span className="text-white font-semibold text-base tracking-tight">PromptBuilder</span>
          </div>
        </div>

        {/* Main Navigation */}
        <nav className="flex-1 px-2 space-y-1 overflow-y-auto">
          {MAIN_NAV.map((item) => (
            <NavItem key={item.id} item={item} isActive={activeTab === item.id} />
          ))}
          
          {/* Aesthetics Section */}
          <div className="pt-6 pb-2">
            <span className="px-3 text-[10px] font-semibold text-zinc-500 uppercase tracking-wider">
              Aesthetics
            </span>
          </div>
          {AESTHETICS_NAV.map((item) => (
            <NavItem key={item.id} item={item} isActive={activeTab === item.id} />
          ))}
          
          {/* Community Section */}
          <div className="pt-6 pb-2">
            <span className="px-3 text-[10px] font-semibold text-zinc-500 uppercase tracking-wider">
              Community
            </span>
          </div>
          {COMMUNITY_NAV.map((item) => (
            <NavItem key={item.id} item={item} isActive={activeTab === item.id} />
          ))}
        </nav>

        {/* Bottom Navigation */}
        <div className="p-2 border-t border-zinc-800/50 space-y-1">
          {BOTTOM_NAV.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                className="w-full flex items-center gap-3 px-3 py-2 rounded-lg text-[13px] font-medium text-zinc-500 hover:bg-zinc-800/50 hover:text-zinc-300 transition-all"
              >
                <Icon className="w-[18px] h-[18px]" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>

        {/* User Profile */}
        <div className="p-3 border-t border-zinc-800/50">
          <Link
            href="/login"
            className="flex items-center gap-2 px-2 py-2 rounded-lg hover:bg-zinc-800/50 transition-all"
          >
            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-white text-xs font-semibold">
              U
            </div>
            <span className="text-sm text-zinc-300 font-medium">User</span>
            <span className="ml-auto text-zinc-600">•••</span>
          </Link>
        </div>
      </motion.aside>
    </>
  );
}

// ═══════════════════════════════════════════════════════════════════
// TOP BAR (Midjourney Style)
// ═══════════════════════════════════════════════════════════════════

function TopBar({ onMenuClick }: { onMenuClick: () => void }) {
  const { config, updateConfig } = usePromptConfigStore();
  
  return (
    <header className="h-14 bg-[#1a1a1c] border-b border-zinc-800/50 flex items-center px-4 gap-4">
      {/* Mobile Menu Button */}
      <button
        onClick={onMenuClick}
        className="lg:hidden p-2 rounded-lg hover:bg-zinc-800/50 text-zinc-400"
      >
        <Menu className="w-5 h-5" />
      </button>
      
      {/* Main Input */}
      <div className="flex-1 max-w-2xl mx-auto">
        <div className="relative">
          <div className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-500">
            <Wand2 className="w-4 h-4" />
          </div>
          <input
            type="text"
            placeholder="What will you imagine?"
            className="w-full bg-[#28282c] border border-zinc-700/50 rounded-lg py-2.5 pl-10 pr-12 text-sm text-white placeholder-zinc-500 focus:outline-none focus:border-zinc-600 focus:ring-1 focus:ring-zinc-600"
          />
          <button className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-500 hover:text-zinc-300">
            <Settings className="w-5 h-5" />
          </button>
        </div>
      </div>
      
      {/* Right Actions */}
      <div className="flex items-center gap-2">
        
        {/* Provider Selector */}
        <button className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-zinc-800/50 text-zinc-300 text-sm font-medium hover:bg-zinc-700/50 transition-all">
          <span>{PROVIDERS.find(p => p.id === config.provider)?.icon}</span>
          <ChevronDown className="w-3.5 h-3.5 text-zinc-500" />
        </button>
        
        {/* Quick Action */}
        <button className="p-2 rounded-lg bg-zinc-800/50 text-zinc-400 hover:text-zinc-200 hover:bg-zinc-700/50 transition-all">
          <Sparkles className="w-4 h-4" />
        </button>
        
        {/* Search */}
        <div className="hidden md:flex items-center gap-2 px-3 py-1.5 rounded-lg bg-zinc-800/30 text-zinc-500 text-sm cursor-pointer hover:bg-zinc-800/50 transition-all">
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
          <span>Search Images</span>
        </div>
      </div>
    </header>
  );
}

// ═══════════════════════════════════════════════════════════════════
// CONTENT TABS
// ═══════════════════════════════════════════════════════════════════

function ContentTabs({ activeTab }: { activeTab: string }) {
  const tabs = [
    { id: "for-you", label: "For You" },
    { id: "random", label: "Random" },
    { id: "hot", label: "Hot" },
    { id: "top", label: "Top Day", hasDropdown: true },
    { id: "likes", label: "Likes" },
  ];
  
  const [selected, setSelected] = useState("random");
  
  if (activeTab !== "explore") return null;
  
  return (
    <div className="flex items-center justify-between px-6 py-3 border-b border-zinc-800/30">
      <div className="flex items-center gap-1">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setSelected(tab.id)}
            className={cn(
              "px-3 py-1.5 rounded-md text-sm font-medium transition-all",
              selected === tab.id
                ? "text-white"
                : "text-zinc-500 hover:text-zinc-300"
            )}
          >
            {tab.label}
            {tab.hasDropdown && <ChevronDown className="inline w-3 h-3 ml-1" />}
          </button>
        ))}
      </div>
      
      <div className="flex items-center gap-2">
        <button className="px-3 py-1.5 text-sm text-zinc-400 hover:text-zinc-200 transition-all flex items-center gap-1.5">
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
          </svg>
          Randomize
        </button>
        <button className="px-3 py-1.5 text-sm text-zinc-400 hover:text-zinc-200 transition-all flex items-center gap-1.5">
          <Palette className="w-4 h-4" />
          Styles
        </button>
        <button className="px-3 py-1.5 text-sm text-zinc-400 hover:text-zinc-200 transition-all flex items-center gap-1.5">
          <ImageIcon className="w-4 h-4" />
          Images
        </button>
        <button className="px-3 py-1.5 rounded-md text-sm font-medium bg-red-500/10 text-red-400 border border-red-500/20 flex items-center gap-1.5">
          <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
            <path d="M8 5v14l11-7z" />
          </svg>
          Videos
        </button>
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════
// MAIN PAGE COMPONENT
// ═══════════════════════════════════════════════════════════════════

export default function HomePage() {
  const [activeTab, setActiveTab] = useState("builder");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [assetBrowserOpen, setAssetBrowserOpen] = useState(false);
  const [assetBrowserType, setAssetBrowserType] = useState<"hdri" | "material">("hdri");
  const [chatOpen, setChatOpen] = useState(false);

  const openAssetBrowser = (type: "hdri" | "material") => {
    setAssetBrowserType(type);
    setAssetBrowserOpen(true);
  };

  return (
    <div className="min-h-screen bg-[#121214] flex">
      {/* Sidebar */}
      <MidjourneySidebar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        isOpen={sidebarOpen}
        setIsOpen={setSidebarOpen}
      />

      {/* Main Content */}
      <main className="flex-1 flex flex-col min-h-screen">
        {/* Top Bar */}
        <TopBar 
          onMenuClick={() => setSidebarOpen(true)} 
        />
        
        {/* Content Tabs */}
        <ContentTabs activeTab={activeTab} />

        {/* Content Area */}
        <div className="flex-1 overflow-hidden">
          <AnimatePresence mode="wait">
            {/* Builder Tab */}
            {activeTab === "builder" && (
              <motion.div
                key="builder"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.2 }}
                className="h-full flex"
              >
                {/* Left Panel - Builder Options */}
                <div className="flex-1 overflow-y-auto p-6">
                  <div className="max-w-4xl">
                    <BuilderPanels />
                  </div>
                </div>

                {/* Right Panel - Preview */}
                <div className="w-[400px] border-l border-zinc-800/50 bg-[#1a1a1c]/50 p-5 overflow-y-auto">
                  <PromptPreview />
                </div>
              </motion.div>
            )}

            {/* Analyzer Tab */}
            {activeTab === "analyzer" && (
              <motion.div
                key="analyzer"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="h-full overflow-y-auto p-6"
              >
                <div className="max-w-4xl mx-auto">
                  <ImageAnalyzer />
                </div>
              </motion.div>
            )}

            {/* Assets Tab */}
            {activeTab === "assets" && (
              <motion.div
                key="assets"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="h-full overflow-y-auto p-6"
              >
                <div className="max-w-6xl mx-auto grid md:grid-cols-2 gap-6">
                  {/* HDRI Card */}
                  <Card 
                    className="bg-[#1a1a1c] border-zinc-800/50 hover:border-amber-500/30 transition-all cursor-pointer group"
                    onClick={() => openAssetBrowser("hdri")}
                  >
                    <CardContent className="p-6">
                      <div className="flex items-center gap-4 mb-4">
                        <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-amber-500 to-orange-600 flex items-center justify-center">
                          <span className="text-2xl">🌅</span>
                        </div>
                        <div>
                          <h3 className="text-lg font-semibold text-white">HDRI Ortamları</h3>
                          <p className="text-sm text-zinc-500">Poly Haven & AmbientCG</p>
                        </div>
                      </div>
                      <div className="grid grid-cols-3 gap-2 mb-4">
                        {["🏙️", "🌲", "🏜️"].map((icon, i) => (
                          <div key={i} className="aspect-video rounded-lg bg-zinc-800/50 flex items-center justify-center text-xl">
                            {icon}
                          </div>
                        ))}
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-xs text-zinc-500">1000+ HDRI</span>
                        <Badge className="bg-amber-500/10 text-amber-400 border-amber-500/20 text-[10px]">
                          ÜCRETSİZ
                        </Badge>
                      </div>
                    </CardContent>
                  </Card>

                  {/* Materials Card */}
                  <Card 
                    className="bg-[#1a1a1c] border-zinc-800/50 hover:border-blue-500/30 transition-all cursor-pointer group"
                    onClick={() => openAssetBrowser("material")}
                  >
                    <CardContent className="p-6">
                      <div className="flex items-center gap-4 mb-4">
                        <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-blue-500 to-cyan-600 flex items-center justify-center">
                          <span className="text-2xl">🧱</span>
                        </div>
                        <div>
                          <h3 className="text-lg font-semibold text-white">PBR Materyaller</h3>
                          <p className="text-sm text-zinc-500">Poly Haven & AmbientCG</p>
                        </div>
                      </div>
                      <div className="grid grid-cols-3 gap-2 mb-4">
                        {["🪨", "🪵", "🧱"].map((icon, i) => (
                          <div key={i} className="aspect-square rounded-lg bg-zinc-800/50 flex items-center justify-center text-xl">
                            {icon}
                          </div>
                        ))}
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-xs text-zinc-500">500+ Materyal</span>
                        <Badge className="bg-blue-500/10 text-blue-400 border-blue-500/20 text-[10px]">
                          ÜCRETSİZ
                        </Badge>
                      </div>
                    </CardContent>
                  </Card>
                </div>
              </motion.div>
            )}

            {/* Templates Tab */}
            {activeTab === "templates" && (
              <motion.div
                key="templates"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="h-full overflow-y-auto p-6"
              >
                <div className="max-w-2xl mx-auto">
                  <TemplatesSidebar />
                </div>
              </motion.div>
            )}

            {/* Explore Tab - Placeholder */}
            {activeTab === "explore" && (
              <motion.div
                key="explore"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="h-full overflow-y-auto p-6"
              >
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-1">
                  {Array.from({ length: 20 }).map((_, i) => (
                    <div
                      key={i}
                      className="aspect-square bg-zinc-800/50 rounded-sm overflow-hidden group cursor-pointer"
                    >
                      <div className="w-full h-full bg-gradient-to-br from-zinc-700/30 to-zinc-800/30 flex items-center justify-center text-zinc-600 group-hover:from-zinc-700/50 group-hover:to-zinc-800/50 transition-all">
                        <ImageIcon className="w-8 h-8" />
                      </div>
                    </div>
                  ))}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </main>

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

      {/* AI Chat */}
      <AIChat isOpen={chatOpen} onClose={() => setChatOpen(false)} />
    </div>
  );
}
