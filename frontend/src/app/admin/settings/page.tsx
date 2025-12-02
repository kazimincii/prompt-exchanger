"use client";

import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { 
  Save, 
  RefreshCw, 
  Key, 
  Globe, 
  Palette, 
  Shield, 
  Bell,
  Database,
  Zap,
  Check,
  AlertCircle
} from "lucide-react";
import { Button, Input, Card, Select, Toggle } from "@/components/ui";
import { apiClient } from "@/lib/api-client";
import { cn } from "@/lib/utils";

interface Settings {
  // General
  siteName: string;
  siteDescription: string;
  language: string;
  
  // Midjourney Defaults
  midjourneyDefaults: {
    stylize: number;
    weird: number;
    aspectRatio: string;
    version: string;
  };
  
  // API Keys (masked)
  apiKeys: {
    openai: string;
    gemini: string;
    anthropic: string;
    stability: string;
    replicate: string;
  };
  
  // Features
  features: {
    aiSuggestions: boolean;
    imageAnalysis: boolean;
    communityFeatures: boolean;
    marketplace: boolean;
  };
  
  // Notifications
  notifications: {
    emailNotifications: boolean;
    pushNotifications: boolean;
    weeklyDigest: boolean;
  };
}

const DEFAULT_SETTINGS: Settings = {
  siteName: "Prompt Builder Pro",
  siteDescription: "AI Image Prompt Generator",
  language: "tr",
  midjourneyDefaults: {
    stylize: 100,
    weird: 0,
    aspectRatio: "16:9",
    version: "6.1",
  },
  apiKeys: {
    openai: "",
    gemini: "",
    anthropic: "",
    stability: "",
    replicate: "",
  },
  features: {
    aiSuggestions: true,
    imageAnalysis: true,
    communityFeatures: true,
    marketplace: false,
  },
  notifications: {
    emailNotifications: true,
    pushNotifications: false,
    weeklyDigest: true,
  },
};

const LANGUAGE_OPTIONS = [
  { value: "tr", label: "Türkçe" },
  { value: "en", label: "English" },
  { value: "de", label: "Deutsch" },
  { value: "fr", label: "Français" },
  { value: "es", label: "Español" },
];

const ASPECT_RATIO_OPTIONS = [
  { value: "1:1", label: "1:1 (Kare)" },
  { value: "16:9", label: "16:9 (Geniş)" },
  { value: "9:16", label: "9:16 (Dikey)" },
  { value: "4:3", label: "4:3 (Standart)" },
  { value: "3:2", label: "3:2 (Fotoğraf)" },
  { value: "21:9", label: "21:9 (Ultra Geniş)" },
];

const VERSION_OPTIONS = [
  { value: "7", label: "v7 (En Yeni)" },
  { value: "6.1", label: "v6.1" },
  { value: "6", label: "v6" },
  { value: "5.2", label: "v5.2" },
  { value: "niji 6", label: "Niji 6" },
];

export default function AdminSettingsPage() {
  const [settings, setSettings] = useState<Settings>(DEFAULT_SETTINGS);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [activeTab, setActiveTab] = useState<"general" | "midjourney" | "api" | "features" | "notifications">("general");

  useEffect(() => {
    fetchSettings();
  }, []);

  const fetchSettings = async () => {
    try {
      setLoading(true);
      const { data } = await apiClient.get("/settings");
      setSettings({ ...DEFAULT_SETTINGS, ...data });
    } catch (error) {
      console.error("Failed to fetch settings:", error);
      // Use default settings
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    try {
      setSaving(true);
      await apiClient.put("/settings", settings);
      setSaved(true);
      setTimeout(() => setSaved(false), 3000);
    } catch (error) {
      console.error("Failed to save settings:", error);
      alert("Ayarlar kaydedilirken bir hata oluştu!");
    } finally {
      setSaving(false);
    }
  };

  const updateSetting = <T extends keyof Settings>(
    section: T,
    key: keyof Settings[T],
    value: Settings[T][keyof Settings[T]]
  ) => {
    setSettings((prev) => ({
      ...prev,
      [section]: {
        ...(prev[section] as object),
        [key]: value,
      },
    }));
  };

  const tabs = [
    { id: "general", label: "Genel", icon: Globe },
    { id: "midjourney", label: "Midjourney", icon: Palette },
    { id: "api", label: "API Anahtarları", icon: Key },
    { id: "features", label: "Özellikler", icon: Zap },
    { id: "notifications", label: "Bildirimler", icon: Bell },
  ];

  if (loading) {
    return (
      <div className="min-h-screen bg-[#0a0a0c] flex items-center justify-center">
        <RefreshCw className="w-8 h-8 text-indigo-500 animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0a0a0c] p-8">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-white">Ayarlar</h1>
            <p className="text-zinc-400 mt-1">Sistem ayarlarını yapılandır</p>
          </div>
          <Button onClick={handleSave} disabled={saving} className="gap-2">
            {saving ? (
              <RefreshCw className="w-4 h-4 animate-spin" />
            ) : saved ? (
              <Check className="w-4 h-4" />
            ) : (
              <Save className="w-4 h-4" />
            )}
            {saved ? "Kaydedildi" : "Kaydet"}
          </Button>
        </div>

        {/* Tabs */}
        <div className="flex gap-2 mb-6 overflow-x-auto pb-2">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as typeof activeTab)}
              className={cn(
                "flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all whitespace-nowrap",
                activeTab === tab.id
                  ? "bg-indigo-500 text-white"
                  : "bg-zinc-800/50 text-zinc-400 hover:text-white hover:bg-zinc-800"
              )}
            >
              <tab.icon className="w-4 h-4" />
              {tab.label}
            </button>
          ))}
        </div>

        {/* Content */}
        <Card className="p-6">
          {/* General Settings */}
          {activeTab === "general" && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="space-y-6"
            >
              <h2 className="text-lg font-semibold text-white mb-4">Genel Ayarlar</h2>
              
              <Input
                label="Site Adı"
                value={settings.siteName}
                onChange={(e) =>
                  setSettings((prev) => ({ ...prev, siteName: e.target.value }))
                }
              />
              
              <Input
                label="Site Açıklaması"
                value={settings.siteDescription}
                onChange={(e) =>
                  setSettings((prev) => ({ ...prev, siteDescription: e.target.value }))
                }
              />
              
              <Select
                label="Dil"
                value={settings.language}
                onChange={(val) =>
                  setSettings((prev) => ({ ...prev, language: val }))
                }
                options={LANGUAGE_OPTIONS}
              />
            </motion.div>
          )}

          {/* Midjourney Defaults */}
          {activeTab === "midjourney" && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="space-y-6"
            >
              <h2 className="text-lg font-semibold text-white mb-4">Midjourney Varsayılanları</h2>
              
              <div className="space-y-2">
                <label className="text-sm font-medium text-zinc-300">
                  Stylize: {settings.midjourneyDefaults.stylize}
                </label>
                <input
                  type="range"
                  min={0}
                  max={1000}
                  value={settings.midjourneyDefaults.stylize}
                  onChange={(e) =>
                    updateSetting("midjourneyDefaults", "stylize", parseInt(e.target.value))
                  }
                  className="w-full accent-indigo-500"
                />
              </div>
              
              <div className="space-y-2">
                <label className="text-sm font-medium text-zinc-300">
                  Weird: {settings.midjourneyDefaults.weird}
                </label>
                <input
                  type="range"
                  min={0}
                  max={3000}
                  value={settings.midjourneyDefaults.weird}
                  onChange={(e) =>
                    updateSetting("midjourneyDefaults", "weird", parseInt(e.target.value))
                  }
                  className="w-full accent-indigo-500"
                />
              </div>
              
              <Select
                label="Varsayılan En-Boy Oranı"
                value={settings.midjourneyDefaults.aspectRatio}
                onChange={(val) =>
                  updateSetting("midjourneyDefaults", "aspectRatio", val)
                }
                options={ASPECT_RATIO_OPTIONS}
              />
              
              <Select
                label="Varsayılan Versiyon"
                value={settings.midjourneyDefaults.version}
                onChange={(val) =>
                  updateSetting("midjourneyDefaults", "version", val)
                }
                options={VERSION_OPTIONS}
              />
            </motion.div>
          )}

          {/* API Keys */}
          {activeTab === "api" && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="space-y-6"
            >
              <div className="flex items-center gap-2 mb-4">
                <Shield className="w-5 h-5 text-amber-500" />
                <h2 className="text-lg font-semibold text-white">API Anahtarları</h2>
              </div>
              
              <div className="bg-amber-500/10 border border-amber-500/20 rounded-lg p-4 mb-6">
                <div className="flex gap-2">
                  <AlertCircle className="w-5 h-5 text-amber-400 flex-shrink-0" />
                  <p className="text-sm text-amber-200">
                    API anahtarları güvenli bir şekilde saklanır ve maskelenir. Sadece yeni anahtar girişinde görüntülenir.
                  </p>
                </div>
              </div>
              
              <Input
                label="OpenAI API Key"
                type="password"
                value={settings.apiKeys.openai}
                onChange={(e) =>
                  updateSetting("apiKeys", "openai", e.target.value)
                }
                placeholder="sk-..."
              />
              
              <Input
                label="Gemini API Key"
                type="password"
                value={settings.apiKeys.gemini}
                onChange={(e) =>
                  updateSetting("apiKeys", "gemini", e.target.value)
                }
                placeholder="AI..."
              />
              
              <Input
                label="Anthropic API Key"
                type="password"
                value={settings.apiKeys.anthropic}
                onChange={(e) =>
                  updateSetting("apiKeys", "anthropic", e.target.value)
                }
                placeholder="sk-ant-..."
              />
              
              <Input
                label="Stability AI API Key"
                type="password"
                value={settings.apiKeys.stability}
                onChange={(e) =>
                  updateSetting("apiKeys", "stability", e.target.value)
                }
                placeholder="sk-..."
              />
              
              <Input
                label="Replicate API Key"
                type="password"
                value={settings.apiKeys.replicate}
                onChange={(e) =>
                  updateSetting("apiKeys", "replicate", e.target.value)
                }
                placeholder="r8_..."
              />
            </motion.div>
          )}

          {/* Features */}
          {activeTab === "features" && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="space-y-6"
            >
              <h2 className="text-lg font-semibold text-white mb-4">Özellik Ayarları</h2>
              
              <Toggle
                label="AI Önerileri"
                description="Prompt yazarken AI destekli öneriler göster"
                checked={settings.features.aiSuggestions}
                onChange={(val) =>
                  updateSetting("features", "aiSuggestions", val)
                }
              />
              
              <Toggle
                label="Görsel Analizi"
                description="Yüklenen görselleri analiz edip prompt çıkar"
                checked={settings.features.imageAnalysis}
                onChange={(val) =>
                  updateSetting("features", "imageAnalysis", val)
                }
              />
              
              <Toggle
                label="Topluluk Özellikleri"
                description="Kullanıcıların prompt paylaşmasına izin ver"
                checked={settings.features.communityFeatures}
                onChange={(val) =>
                  updateSetting("features", "communityFeatures", val)
                }
              />
              
              <Toggle
                label="Marketplace"
                description="Premium template satışına izin ver"
                checked={settings.features.marketplace}
                onChange={(val) =>
                  updateSetting("features", "marketplace", val)
                }
              />
            </motion.div>
          )}

          {/* Notifications */}
          {activeTab === "notifications" && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="space-y-6"
            >
              <h2 className="text-lg font-semibold text-white mb-4">Bildirim Ayarları</h2>
              
              <Toggle
                label="E-posta Bildirimleri"
                description="Önemli güncellemeler için e-posta al"
                checked={settings.notifications.emailNotifications}
                onChange={(val) =>
                  updateSetting("notifications", "emailNotifications", val)
                }
              />
              
              <Toggle
                label="Push Bildirimleri"
                description="Tarayıcı push bildirimleri"
                checked={settings.notifications.pushNotifications}
                onChange={(val) =>
                  updateSetting("notifications", "pushNotifications", val)
                }
              />
              
              <Toggle
                label="Haftalık Özet"
                description="Haftalık aktivite özeti al"
                checked={settings.notifications.weeklyDigest}
                onChange={(val) =>
                  updateSetting("notifications", "weeklyDigest", val)
                }
              />
            </motion.div>
          )}
        </Card>
      </div>
    </div>
  );
}
