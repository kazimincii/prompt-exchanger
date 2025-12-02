import React, { useState, useEffect, useCallback, createContext, useContext, useRef } from "react";

// ═══════════════════════════════════════════════════════════════════════════════
// PROMPT BUILDER - COMPLETE APPLICATION WITH ADMIN PAGE BUILDER
// Multi-AI Local Web App with Visual Page Editor & Theme System
// ═══════════════════════════════════════════════════════════════════════════════

// ─────────────────────────────────────────────────────────────────────────────
// TYPES & CONSTANTS
// ─────────────────────────────────────────────────────────────────────────────

const PROVIDERS = [
  { id: "midjourney", name: "Midjourney", icon: "◆", color: "#5865F2" },
  { id: "gemini", name: "Gemini", icon: "✦", color: "#4285F4" },
  { id: "nano_banana", name: "Nano Banana", icon: "🍌", color: "#FFD700" },
  { id: "kling", name: "Kling AI", icon: "▶", color: "#FF6B6B" },
  { id: "generic", name: "Generic", icon: "○", color: "#71717a" },
];

const DEFAULT_CONFIG = {
  provider: "midjourney",
  scene: { title: "", category: "desert", description: "" },
  environment: { weather: "clear", timeOfDay: "golden_hour", atmosphere: ["cinematic"] },
  lighting: { type: "soft", source: ["sun"], temperature: "warm" },
  camera: { angle: "eye_level", lensMm: 35, aspectRatio: "16:9", composition: "rule_of_thirds" },
  subjects: { vehicles: [], people: { enabled: false, style: "", pose: "" }, extraObjects: [] },
  style: { references: [], colorPalette: "muted", look: ["photorealistic"] },
  negative: { text: "" },
  advanced: { midjourney: { stylize: 100, weird: 0, quality: 1, version: "7", chaos: 0, stop: 100 } },
};

const PRESET_TEMPLATES = [
  { id: "dune_desert", name: "Dune Desert Hotel", config: { ...DEFAULT_CONFIG, scene: { title: "Dune Desert Hotel", category: "desert", description: "luxury desert hotel with brutalist architecture in Dune 2 style" }, environment: { weather: "clear", timeOfDay: "golden_hour", atmosphere: ["cinematic", "dystopian"] }, lighting: { type: "hard", source: ["sun"], temperature: "warm" }, style: { references: ["Dune 2 (2024)", "brutalist architecture"], colorPalette: "muted", look: ["photorealistic", "cinematic"] } } },
  { id: "cyberpunk_street", name: "Cyberpunk Street", config: { ...DEFAULT_CONFIG, scene: { title: "Cyberpunk Street", category: "city", description: "neon-lit cyberpunk street with holographic advertisements" }, environment: { weather: "fog", timeOfDay: "night", atmosphere: ["dystopian", "cinematic"] }, lighting: { type: "rim", source: ["neon", "street_lamps"], temperature: "cool" }, style: { references: ["Blade Runner 2049", "Ghost in the Shell"], colorPalette: "teal_orange", look: ["cinematic", "photorealistic"] } } },
  { id: "forest_fog", name: "Misty Forest", config: { ...DEFAULT_CONFIG, scene: { title: "Misty Forest", category: "forest", description: "ancient mystical forest with towering trees and morning mist" }, environment: { weather: "fog", timeOfDay: "sunrise", atmosphere: ["mystical"] }, lighting: { type: "soft", source: ["sun"], temperature: "cool" }, style: { references: ["Lord of the Rings", "Studio Ghibli"], colorPalette: "muted", look: ["cinematic"] } } },
];

// Default Theme
const DEFAULT_THEME = {
  name: "Dark Cinematic",
  colors: {
    bgPrimary: "#09090b",
    bgSecondary: "#18181b",
    bgTertiary: "#27272a",
    accent: "#6366f1",
    accentHover: "#818cf8",
    accentGradientStart: "#6366f1",
    accentGradientEnd: "#a855f7",
    textPrimary: "#fafafa",
    textSecondary: "#a1a1aa",
    textMuted: "#71717a",
    border: "rgba(255,255,255,0.08)",
    success: "#10b981",
    danger: "#ef4444",
  },
  fonts: {
    primary: "'Inter', sans-serif",
    mono: "'JetBrains Mono', monospace",
  },
  borderRadius: {
    sm: "6px",
    md: "10px",
    lg: "16px",
    xl: "24px",
  },
  spacing: {
    xs: "4px",
    sm: "8px",
    md: "16px",
    lg: "24px",
    xl: "32px",
    xxl: "48px",
  }
};

// Theme Presets
const THEME_PRESETS = [
  { id: "dark-cinematic", name: "Dark Cinematic", theme: DEFAULT_THEME },
  { id: "dark-purple", name: "Dark Purple", theme: { ...DEFAULT_THEME, name: "Dark Purple", colors: { ...DEFAULT_THEME.colors, accent: "#8b5cf6", accentHover: "#a78bfa", accentGradientStart: "#7c3aed", accentGradientEnd: "#c084fc" } } },
  { id: "dark-emerald", name: "Dark Emerald", theme: { ...DEFAULT_THEME, name: "Dark Emerald", colors: { ...DEFAULT_THEME.colors, accent: "#10b981", accentHover: "#34d399", accentGradientStart: "#059669", accentGradientEnd: "#6ee7b7" } } },
  { id: "dark-rose", name: "Dark Rose", theme: { ...DEFAULT_THEME, name: "Dark Rose", colors: { ...DEFAULT_THEME.colors, accent: "#f43f5e", accentHover: "#fb7185", accentGradientStart: "#e11d48", accentGradientEnd: "#fda4af" } } },
  { id: "dark-amber", name: "Dark Amber", theme: { ...DEFAULT_THEME, name: "Dark Amber", colors: { ...DEFAULT_THEME.colors, accent: "#f59e0b", accentHover: "#fbbf24", accentGradientStart: "#d97706", accentGradientEnd: "#fcd34d" } } },
  { id: "light-clean", name: "Light Clean", theme: { ...DEFAULT_THEME, name: "Light Clean", colors: { ...DEFAULT_THEME.colors, bgPrimary: "#ffffff", bgSecondary: "#f4f4f5", bgTertiary: "#e4e4e7", textPrimary: "#18181b", textSecondary: "#52525b", textMuted: "#a1a1aa", border: "rgba(0,0,0,0.08)" } } },
];

// Component Library for Page Builder
const COMPONENT_LIBRARY = [
  { id: "hero", name: "Hero Section", icon: "🎯", category: "sections", defaultProps: { title: "Ana Başlık", subtitle: "Alt başlık metni buraya gelecek", showButtons: true, primaryBtn: "Başla", secondaryBtn: "Daha Fazla" } },
  { id: "features", name: "Features Grid", icon: "✨", category: "sections", defaultProps: { title: "Özellikler", columns: 4, items: [{ icon: "🚀", title: "Hızlı", desc: "Açıklama" }, { icon: "🎨", title: "Güzel", desc: "Açıklama" }, { icon: "⚡", title: "Güçlü", desc: "Açıklama" }, { icon: "🔒", title: "Güvenli", desc: "Açıklama" }] } },
  { id: "cta", name: "Call to Action", icon: "📢", category: "sections", defaultProps: { title: "Harekete Geç", description: "Açıklama metni", buttonText: "Hemen Başla" } },
  { id: "providers", name: "Providers List", icon: "🤖", category: "sections", defaultProps: { title: "Desteklenen Platformlar", showIcons: true } },
  { id: "text-block", name: "Text Block", icon: "📝", category: "content", defaultProps: { content: "Metin içeriği buraya gelecek...", align: "left" } },
  { id: "heading", name: "Heading", icon: "📰", category: "content", defaultProps: { text: "Başlık", level: "h2", align: "center" } },
  { id: "image", name: "Image", icon: "🖼️", category: "content", defaultProps: { src: "", alt: "Görsel", width: "100%" } },
  { id: "spacer", name: "Spacer", icon: "↕️", category: "layout", defaultProps: { height: 40 } },
  { id: "divider", name: "Divider", icon: "➖", category: "layout", defaultProps: { style: "solid", color: "border" } },
  { id: "columns", name: "Columns", icon: "▥", category: "layout", defaultProps: { count: 2, gap: 24 } },
  { id: "card", name: "Card", icon: "🃏", category: "content", defaultProps: { title: "Kart Başlığı", content: "Kart içeriği", showBorder: true } },
  { id: "button", name: "Button", icon: "🔘", category: "content", defaultProps: { text: "Buton", style: "primary", align: "center" } },
  { id: "stats", name: "Stats Section", icon: "📊", category: "sections", defaultProps: { items: [{ value: "100+", label: "Kullanıcı" }, { value: "50K", label: "Prompt" }, { value: "5", label: "AI" }] } },
  { id: "testimonial", name: "Testimonial", icon: "💬", category: "sections", defaultProps: { quote: "Harika bir araç!", author: "Kullanıcı", role: "Designer" } },
];

// Default Pages Structure
const DEFAULT_PAGES = {
  home: {
    id: "home",
    name: "Ana Sayfa",
    slug: "/",
    isSystem: true,
    components: [
      { id: "hero-1", type: "hero", props: { title: "Profesyonel AI Görsel", subtitle: "Prompt'larını Oluştur", showButtons: true, primaryBtn: "Builder'ı Başlat", secondaryBtn: "Kılavuzu İncele" } },
      { id: "features-1", type: "features", props: { title: "Özellikler", columns: 4, items: [{ icon: "🎬", title: "Sahne Bazlı Yapı", desc: "Bileşenleri ayrı ayrı kontrol edin" }, { icon: "🔄", title: "Çoklu Provider", desc: "Otomatik format dönüşümü" }, { icon: "💾", title: "Template Sistemi", desc: "Kaydedin ve paylaşın" }, { icon: "📖", title: "Kapsamlı Kılavuz", desc: "Detaylı açıklamalar" }] } },
      { id: "providers-1", type: "providers", props: { title: "Desteklenen Platformlar", showIcons: true } },
    ]
  },
  builder: { id: "builder", name: "Builder", slug: "/builder", isSystem: true, components: [] },
  guide: { id: "guide", name: "Kılavuz", slug: "/guide", isSystem: true, components: [] },
};

// AI Commands Reference
const AI_COMMANDS = {
  midjourney: {
    name: "Midjourney",
    description: "Midjourney, yüksek kaliteli sanat eserleri ve fotogerçekçi görüntüler oluşturabilen güçlü bir AI görsel üreticidir.",
    commands: [
      { param: "--ar", name: "Aspect Ratio", description: "Görüntü en-boy oranını belirler.", values: "1:1, 4:3, 3:2, 16:9, 21:9, 9:16", default: "1:1", examples: ["--ar 16:9", "--ar 9:16"] },
      { param: "--stylize", name: "Stylize (s)", description: "Midjourney'nin sanatsal yorumunu kontrol eder.", values: "0 - 1000", default: "100", examples: ["--s 0", "--s 500", "--s 1000"] },
      { param: "--weird", name: "Weird (w)", description: "Beklenmedik ve deneysel öğeler ekler.", values: "0 - 3000", default: "0", examples: ["--w 250", "--w 1000"] },
      { param: "--chaos", name: "Chaos (c)", description: "Sonuçlar arasındaki çeşitliliği kontrol eder.", values: "0 - 100", default: "0", examples: ["--c 25", "--c 50"] },
      { param: "--quality", name: "Quality (q)", description: "Render kalitesi ve detay seviyesi.", values: "0.25, 0.5, 1", default: "1", examples: ["--q 0.5", "--q 1"] },
      { param: "--v", name: "Version", description: "Midjourney model versiyonu.", values: "5, 5.2, 6, 6.1, 7", default: "7", examples: ["--v 6", "--v 7"] },
    ]
  },
  gemini: {
    name: "Google Gemini",
    description: "Google'ın multimodal AI modeli.",
    commands: [
      { param: "Açıklayıcı Dil", name: "Descriptive Language", description: "Detaylı cümlelerle daha iyi sonuçlar.", values: "Metin", default: "-", examples: ["Generate a photorealistic image of..."] },
      { param: "Stil Belirtme", name: "Style Specification", description: "Görüntü stilini açıkça belirtin.", values: "Metin", default: "-", examples: ["in the style of oil painting"] },
    ]
  },
  kling: {
    name: "Kling AI",
    description: "Video ve hareketli içerik üretimi için optimize edilmiş AI.",
    commands: [
      { param: "Shot Type", name: "Çekim Tipi", description: "Video veya statik görüntü.", values: "image, video", default: "image", examples: ["image", "video"] },
      { param: "Duration", name: "Video Süresi", description: "Sahnenin uzunluğu.", values: "2s, 5s, 10s", default: "5s", examples: ["5s", "10s"] },
    ]
  },
};

// ─────────────────────────────────────────────────────────────────────────────
// CONTEXT
// ─────────────────────────────────────────────────────────────────────────────

const ThemeContext = createContext(null);
const useTheme = () => useContext(ThemeContext);

// ─────────────────────────────────────────────────────────────────────────────
// PROMPT BUILDER FUNCTION
// ─────────────────────────────────────────────────────────────────────────────

function buildPrompt(config, isShort = false) {
  const parts = [];
  const provider = config.provider;

  if (config.scene.description) parts.push(config.scene.description);

  if (!isShort) {
    if (config.environment) {
      const envParts = [];
      if (config.environment.weather && config.environment.weather !== "clear") envParts.push(`${config.environment.weather.replace("_", " ")} weather`);
      if (config.environment.timeOfDay) envParts.push(config.environment.timeOfDay.replace(/_/g, " "));
      if (config.environment.atmosphere?.length > 0) envParts.push(`${config.environment.atmosphere.join(" and ")} atmosphere`);
      if (envParts.length > 0) parts.push(envParts.join(", "));
    }

    if (config.lighting) {
      const lightParts = [];
      if (config.lighting.type) lightParts.push(`${config.lighting.type} lighting`);
      if (config.lighting.source?.length > 0) lightParts.push(`lit by ${config.lighting.source.join(" and ").replace(/_/g, " ")}`);
      if (config.lighting.temperature) lightParts.push(`${config.lighting.temperature} color temperature`);
      if (lightParts.length > 0) parts.push(lightParts.join(", "));
    }

    if (config.camera) {
      const camParts = [];
      if (config.camera.angle) camParts.push(`${config.camera.angle.replace(/_/g, " ")} shot`);
      if (config.camera.lensMm) camParts.push(`${config.camera.lensMm}mm lens`);
      if (camParts.length > 0) parts.push(camParts.join(", "));
    }

    if (config.subjects?.vehicles?.length > 0) {
      config.subjects.vehicles.forEach((v) => {
        const vParts = [];
        if (v.model) vParts.push(v.model);
        else if (v.type) vParts.push(v.type.replace(/_/g, " "));
        if (v.position) vParts.push(v.position);
        if (vParts.length > 0) parts.push(vParts.join(" "));
      });
    }

    if (config.subjects?.extraObjects?.length > 0) parts.push(config.subjects.extraObjects.join(", "));
  }

  if (config.style) {
    const styleParts = [];
    if (config.style.references?.length > 0) styleParts.push(`in the style of ${config.style.references.join(", ")}`);
    if (config.style.colorPalette) styleParts.push(`${config.style.colorPalette.replace(/_/g, " ")} color palette`);
    if (config.style.look?.length > 0) styleParts.push(config.style.look.join(", "));
    if (styleParts.length > 0) parts.push(styleParts.join(", "));
  }

  let prompt = parts.filter(Boolean).join(", ");

  if (config.negative?.text) {
    if (provider === "midjourney") prompt += ` --no ${config.negative.text}`;
    else prompt += `. Exclude: ${config.negative.text}`;
  }

  if (provider === "midjourney") {
    const mj = config.advanced?.midjourney || {};
    if (config.camera?.aspectRatio) prompt += ` --ar ${config.camera.aspectRatio}`;
    if (mj.stylize !== undefined && mj.stylize !== 100) prompt += ` --stylize ${mj.stylize}`;
    if (mj.weird !== undefined && mj.weird > 0) prompt += ` --weird ${mj.weird}`;
    if (mj.chaos !== undefined && mj.chaos > 0) prompt += ` --chaos ${mj.chaos}`;
    if (mj.version) prompt += ` --v ${mj.version}`;
  } else if (provider === "gemini") {
    prompt = `Generate a hyper-realistic image of ${prompt}`;
  } else if (provider === "kling") {
    prompt = `Create a cinematic video scene: ${prompt}`;
  }

  return prompt;
}

// ─────────────────────────────────────────────────────────────────────────────
// ICONS
// ─────────────────────────────────────────────────────────────────────────────

const Icons = {
  ChevronDown: () => <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="6 9 12 15 18 9"/></svg>,
  ChevronRight: () => <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="9 18 15 12 9 6"/></svg>,
  ChevronUp: () => <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="18 15 12 9 6 15"/></svg>,
  Copy: () => <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>,
  Save: () => <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z"/><polyline points="17 21 17 13 7 13 7 21"/><polyline points="7 3 7 8 15 8"/></svg>,
  Trash: () => <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>,
  Plus: () => <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>,
  Home: () => <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></svg>,
  Wand: () => <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M15 4V2"/><path d="M15 16v-2"/><path d="M8 9h2"/><path d="M20 9h2"/><path d="M17.8 11.8L19 13"/><path d="M15 9h0"/><path d="M17.8 6.2L19 5"/><path d="M3 21l9-9"/><path d="M12.2 6.2L11 5"/></svg>,
  Book: () => <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/></svg>,
  Settings: () => <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg>,
  Palette: () => <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="13.5" cy="6.5" r="0.5" fill="currentColor"/><circle cx="17.5" cy="10.5" r="0.5" fill="currentColor"/><circle cx="8.5" cy="7.5" r="0.5" fill="currentColor"/><circle cx="6.5" cy="12.5" r="0.5" fill="currentColor"/><path d="M12 2C6.5 2 2 6.5 2 12s4.5 10 10 10c.926 0 1.648-.746 1.648-1.688 0-.437-.18-.835-.437-1.125-.29-.289-.438-.652-.438-1.125a1.64 1.64 0 0 1 1.668-1.668h1.996c3.051 0 5.555-2.503 5.555-5.555C21.965 6.012 17.461 2 12 2z"/></svg>,
  Layout: () => <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="3" y="3" width="18" height="18" rx="2" ry="2"/><line x1="3" y1="9" x2="21" y2="9"/><line x1="9" y1="21" x2="9" y2="9"/></svg>,
  Layers: () => <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polygon points="12 2 2 7 12 12 22 7 12 2"/><polyline points="2 17 12 22 22 17"/><polyline points="2 12 12 17 22 12"/></svg>,
  Eye: () => <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>,
  EyeOff: () => <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"/><line x1="1" y1="1" x2="23" y2="23"/></svg>,
  Move: () => <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="5 9 2 12 5 15"/><polyline points="9 5 12 2 15 5"/><polyline points="15 19 12 22 9 19"/><polyline points="19 9 22 12 19 15"/><line x1="2" y1="12" x2="22" y2="12"/><line x1="12" y1="2" x2="12" y2="22"/></svg>,
  Edit: () => <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>,
  Check: () => <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="20 6 9 17 4 12"/></svg>,
  X: () => <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>,
  Menu: () => <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="18" x2="21" y2="18"/></svg>,
  Grid: () => <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/></svg>,
  File: () => <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M13 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9z"/><polyline points="13 2 13 9 20 9"/></svg>,
  Undo: () => <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="1 4 1 10 7 10"/><path d="M3.51 15a9 9 0 1 0 2.13-9.36L1 10"/></svg>,
  Redo: () => <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="23 4 23 10 17 10"/><path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10"/></svg>,
  Desktop: () => <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="2" y="3" width="20" height="14" rx="2" ry="2"/><line x1="8" y1="21" x2="16" y2="21"/><line x1="12" y1="17" x2="12" y2="21"/></svg>,
  Tablet: () => <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="4" y="2" width="16" height="20" rx="2" ry="2"/><line x1="12" y1="18" x2="12.01" y2="18"/></svg>,
  Phone: () => <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="5" y="2" width="14" height="20" rx="2" ry="2"/><line x1="12" y1="18" x2="12.01" y2="18"/></svg>,
};

// ─────────────────────────────────────────────────────────────────────────────
// COMMON UI COMPONENTS
// ─────────────────────────────────────────────────────────────────────────────

function AccordionPanel({ title, icon, isOpen, onToggle, children }) {
  return (
    <div className="accordion-panel">
      <button className="accordion-header" onClick={onToggle}>
        <span className="accordion-icon">{icon}</span>
        <span className="accordion-title">{title}</span>
        <span className="accordion-chevron">{isOpen ? <Icons.ChevronDown /> : <Icons.ChevronRight />}</span>
      </button>
      {isOpen && <div className="accordion-content">{children}</div>}
    </div>
  );
}

function Select({ label, value, onChange, options }) {
  return (
    <div className="field">
      {label && <label>{label}</label>}
      <select value={value} onChange={(e) => onChange(e.target.value)}>
        {options.map((opt) => <option key={opt.value} value={opt.value}>{opt.label}</option>)}
      </select>
    </div>
  );
}

function TextInput({ label, value, onChange, placeholder, multiline = false, type = "text" }) {
  return (
    <div className="field">
      {label && <label>{label}</label>}
      {multiline ? (
        <textarea value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} rows={3} />
      ) : (
        <input type={type} value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} />
      )}
    </div>
  );
}

function ColorInput({ label, value, onChange }) {
  return (
    <div className="field color-field">
      {label && <label>{label}</label>}
      <div className="color-input-wrapper">
        <input type="color" value={value} onChange={(e) => onChange(e.target.value)} />
        <input type="text" value={value} onChange={(e) => onChange(e.target.value)} />
      </div>
    </div>
  );
}

function Slider({ label, value, onChange, min, max, step = 1, unit = "" }) {
  return (
    <div className="field slider-field">
      <label>{label}: <span className="slider-value">{value}{unit}</span></label>
      <input type="range" min={min} max={max} step={step} value={value} onChange={(e) => onChange(Number(e.target.value))} />
    </div>
  );
}

function Toggle({ label, checked, onChange }) {
  return (
    <div className="field toggle-field">
      <label className="toggle-label">
        <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} />
        <span className="toggle-switch"></span>
        <span>{label}</span>
      </label>
    </div>
  );
}

function MultiSelect({ label, values, onChange, options }) {
  const toggle = (val) => {
    if (values.includes(val)) onChange(values.filter((v) => v !== val));
    else onChange([...values, val]);
  };
  return (
    <div className="field">
      {label && <label>{label}</label>}
      <div className="chip-container">
        {options.map((opt) => (
          <button key={opt.value} className={`chip ${values.includes(opt.value) ? "active" : ""}`} onClick={() => toggle(opt.value)}>{opt.label}</button>
        ))}
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// NAVIGATION
// ─────────────────────────────────────────────────────────────────────────────

function Navigation({ currentPage, setCurrentPage, theme }) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const navItems = [
    { id: "home", label: "Ana Sayfa", icon: <Icons.Home /> },
    { id: "builder", label: "Builder", icon: <Icons.Wand /> },
    { id: "guide", label: "Kılavuz", icon: <Icons.Book /> },
    { id: "admin", label: "Admin", icon: <Icons.Settings /> },
  ];

  return (
    <nav className="nav" style={{ background: theme.colors.bgSecondary, borderColor: theme.colors.border }}>
      <div className="nav-brand" onClick={() => setCurrentPage("home")}>
        <div className="nav-logo" style={{ background: `linear-gradient(135deg, ${theme.colors.accentGradientStart}, ${theme.colors.accentGradientEnd})` }}>P</div>
        <span className="nav-title" style={{ color: theme.colors.textPrimary }}>Prompt Builder</span>
      </div>
      <div className={`nav-links ${mobileMenuOpen ? "open" : ""}`} style={{ background: mobileMenuOpen ? theme.colors.bgPrimary : "transparent" }}>
        {navItems.map((item) => (
          <button key={item.id} className={`nav-link ${currentPage === item.id ? "active" : ""}`} onClick={() => { setCurrentPage(item.id); setMobileMenuOpen(false); }}
            style={{ color: currentPage === item.id ? theme.colors.accentHover : theme.colors.textSecondary, background: currentPage === item.id ? `${theme.colors.accent}20` : "transparent" }}>
            {item.icon}<span>{item.label}</span>
          </button>
        ))}
      </div>
      <button className="nav-mobile-toggle" onClick={() => setMobileMenuOpen(!mobileMenuOpen)} style={{ color: theme.colors.textPrimary }}>
        {mobileMenuOpen ? <Icons.X /> : <Icons.Menu />}
      </button>
    </nav>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// PAGE COMPONENT RENDERERS
// ─────────────────────────────────────────────────────────────────────────────

function RenderPageComponent({ component, theme, isEditing, onSelect, isSelected }) {
  const { type, props } = component;
  const wrapperStyle = isEditing ? { cursor: "pointer", outline: isSelected ? `2px solid ${theme.colors.accent}` : "2px dashed transparent", outlineOffset: "4px", transition: "outline 0.2s" } : {};

  const handleClick = (e) => {
    if (isEditing) { e.stopPropagation(); onSelect(component.id); }
  };

  switch (type) {
    case "hero":
      return (
        <div className="component-hero" style={wrapperStyle} onClick={handleClick}>
          <div className="hero-badge" style={{ background: `${theme.colors.accent}20`, borderColor: `${theme.colors.accent}50`, color: theme.colors.accentHover }}>✨ Multi-AI Prompt Builder</div>
          <h1 className="hero-title" style={{ color: theme.colors.textPrimary }}>{props.title}<br /><span style={{ background: `linear-gradient(135deg, ${theme.colors.accentGradientStart}, ${theme.colors.accentGradientEnd}, #ec4899)`, WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>{props.subtitle}</span></h1>
          {props.showButtons && (
            <div className="hero-buttons">
              <button className="btn-primary" style={{ background: `linear-gradient(135deg, ${theme.colors.accentGradientStart}, ${theme.colors.accentGradientEnd})` }}>{props.primaryBtn}</button>
              <button className="btn-secondary" style={{ borderColor: theme.colors.border, color: theme.colors.textPrimary }}>{props.secondaryBtn}</button>
            </div>
          )}
        </div>
      );

    case "features":
      return (
        <div className="component-features" style={wrapperStyle} onClick={handleClick}>
          <h2 style={{ color: theme.colors.textPrimary, textAlign: "center", marginBottom: 32 }}>{props.title}</h2>
          <div className="features-grid" style={{ gridTemplateColumns: `repeat(${props.columns}, 1fr)` }}>
            {props.items?.map((item, i) => (
              <div key={i} className="feature-card" style={{ background: theme.colors.bgSecondary, borderColor: theme.colors.border }}>
                <div className="feature-icon">{item.icon}</div>
                <h3 style={{ color: theme.colors.textPrimary }}>{item.title}</h3>
                <p style={{ color: theme.colors.textSecondary }}>{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      );

    case "cta":
      return (
        <div className="component-cta" style={{ ...wrapperStyle, background: theme.colors.bgSecondary, borderColor: theme.colors.border }} onClick={handleClick}>
          <h2 style={{ color: theme.colors.textPrimary }}>{props.title}</h2>
          <p style={{ color: theme.colors.textSecondary }}>{props.description}</p>
          <button className="btn-primary" style={{ background: `linear-gradient(135deg, ${theme.colors.accentGradientStart}, ${theme.colors.accentGradientEnd})` }}>{props.buttonText}</button>
        </div>
      );

    case "providers":
      return (
        <div className="component-providers" style={wrapperStyle} onClick={handleClick}>
          <p style={{ color: theme.colors.textMuted, textAlign: "center", marginBottom: 16 }}>{props.title}</p>
          <div className="providers-list">
            {PROVIDERS.map((p) => (
              <div key={p.id} className="provider-badge-item" style={{ background: theme.colors.bgSecondary, borderColor: theme.colors.border, color: theme.colors.textSecondary }}>
                {props.showIcons && <span>{p.icon}</span>}<span>{p.name}</span>
              </div>
            ))}
          </div>
        </div>
      );

    case "heading":
      const HeadingTag = props.level || "h2";
      return (
        <div style={{ ...wrapperStyle, textAlign: props.align }} onClick={handleClick}>
          <HeadingTag style={{ color: theme.colors.textPrimary }}>{props.text}</HeadingTag>
        </div>
      );

    case "text-block":
      return (
        <div className="component-text" style={{ ...wrapperStyle, textAlign: props.align }} onClick={handleClick}>
          <p style={{ color: theme.colors.textSecondary, lineHeight: 1.7 }}>{props.content}</p>
        </div>
      );

    case "spacer":
      return <div style={{ ...wrapperStyle, height: props.height }} onClick={handleClick} />;

    case "divider":
      return <hr style={{ ...wrapperStyle, border: "none", borderTop: `1px ${props.style} ${theme.colors.border}`, margin: "24px 0" }} onClick={handleClick} />;

    case "card":
      return (
        <div className="component-card" style={{ ...wrapperStyle, background: theme.colors.bgSecondary, borderColor: props.showBorder ? theme.colors.border : "transparent" }} onClick={handleClick}>
          <h3 style={{ color: theme.colors.textPrimary }}>{props.title}</h3>
          <p style={{ color: theme.colors.textSecondary }}>{props.content}</p>
        </div>
      );

    case "button":
      return (
        <div style={{ ...wrapperStyle, textAlign: props.align }} onClick={handleClick}>
          <button className={props.style === "primary" ? "btn-primary" : "btn-secondary"}
            style={props.style === "primary" ? { background: `linear-gradient(135deg, ${theme.colors.accentGradientStart}, ${theme.colors.accentGradientEnd})` } : { borderColor: theme.colors.border, color: theme.colors.textPrimary }}>
            {props.text}
          </button>
        </div>
      );

    case "stats":
      return (
        <div className="component-stats" style={wrapperStyle} onClick={handleClick}>
          {props.items?.map((item, i) => (
            <div key={i} className="stat-item">
              <div className="stat-value" style={{ color: theme.colors.accentHover }}>{item.value}</div>
              <div className="stat-label" style={{ color: theme.colors.textSecondary }}>{item.label}</div>
            </div>
          ))}
        </div>
      );

    case "testimonial":
      return (
        <div className="component-testimonial" style={{ ...wrapperStyle, background: theme.colors.bgSecondary, borderColor: theme.colors.border }} onClick={handleClick}>
          <p className="quote" style={{ color: theme.colors.textPrimary }}>"{props.quote}"</p>
          <div className="author">
            <strong style={{ color: theme.colors.textPrimary }}>{props.author}</strong>
            <span style={{ color: theme.colors.textMuted }}>{props.role}</span>
          </div>
        </div>
      );

    default:
      return <div style={wrapperStyle} onClick={handleClick}>Bilinmeyen bileşen: {type}</div>;
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// ADMIN PAGE BUILDER
// ─────────────────────────────────────────────────────────────────────────────

function AdminPageBuilder({ theme, setTheme, pages, setPages }) {
  const [activeTab, setActiveTab] = useState("pages");
  const [selectedPage, setSelectedPage] = useState("home");
  const [selectedComponent, setSelectedComponent] = useState(null);
  const [previewMode, setPreviewMode] = useState("desktop");
  const [showPreview, setShowPreview] = useState(false);

  const currentPage = pages[selectedPage];
  const selectedComponentData = currentPage?.components?.find(c => c.id === selectedComponent);

  const addComponent = (componentType) => {
    const compDef = COMPONENT_LIBRARY.find(c => c.id === componentType);
    if (!compDef) return;

    const newComponent = {
      id: `${componentType}-${Date.now()}`,
      type: componentType,
      props: { ...compDef.defaultProps }
    };

    setPages(prev => ({
      ...prev,
      [selectedPage]: {
        ...prev[selectedPage],
        components: [...(prev[selectedPage]?.components || []), newComponent]
      }
    }));
    setSelectedComponent(newComponent.id);
  };

  const removeComponent = (componentId) => {
    setPages(prev => ({
      ...prev,
      [selectedPage]: {
        ...prev[selectedPage],
        components: prev[selectedPage].components.filter(c => c.id !== componentId)
      }
    }));
    if (selectedComponent === componentId) setSelectedComponent(null);
  };

  const updateComponentProps = (componentId, newProps) => {
    setPages(prev => ({
      ...prev,
      [selectedPage]: {
        ...prev[selectedPage],
        components: prev[selectedPage].components.map(c =>
          c.id === componentId ? { ...c, props: { ...c.props, ...newProps } } : c
        )
      }
    }));
  };

  const moveComponent = (componentId, direction) => {
    const components = [...currentPage.components];
    const index = components.findIndex(c => c.id === componentId);
    if (index === -1) return;
    
    const newIndex = direction === "up" ? index - 1 : index + 1;
    if (newIndex < 0 || newIndex >= components.length) return;

    [components[index], components[newIndex]] = [components[newIndex], components[index]];
    setPages(prev => ({ ...prev, [selectedPage]: { ...prev[selectedPage], components } }));
  };

  const duplicateComponent = (componentId) => {
    const comp = currentPage.components.find(c => c.id === componentId);
    if (!comp) return;

    const newComponent = { ...comp, id: `${comp.type}-${Date.now()}`, props: { ...comp.props } };
    const index = currentPage.components.findIndex(c => c.id === componentId);

    setPages(prev => ({
      ...prev,
      [selectedPage]: {
        ...prev[selectedPage],
        components: [...prev[selectedPage].components.slice(0, index + 1), newComponent, ...prev[selectedPage].components.slice(index + 1)]
      }
    }));
    setSelectedComponent(newComponent.id);
  };

  return (
    <div className="page-builder">
      {/* Toolbar */}
      <div className="pb-toolbar" style={{ background: theme.colors.bgSecondary, borderColor: theme.colors.border }}>
        <div className="pb-toolbar-left">
          <select value={selectedPage} onChange={(e) => { setSelectedPage(e.target.value); setSelectedComponent(null); }}
            style={{ background: theme.colors.bgTertiary, borderColor: theme.colors.border, color: theme.colors.textPrimary }}>
            {Object.values(pages).map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
          </select>
        </div>

        <div className="pb-toolbar-center">
          <button className={`pb-device-btn ${previewMode === "desktop" ? "active" : ""}`} onClick={() => setPreviewMode("desktop")}
            style={{ color: previewMode === "desktop" ? theme.colors.accent : theme.colors.textMuted }}><Icons.Desktop /></button>
          <button className={`pb-device-btn ${previewMode === "tablet" ? "active" : ""}`} onClick={() => setPreviewMode("tablet")}
            style={{ color: previewMode === "tablet" ? theme.colors.accent : theme.colors.textMuted }}><Icons.Tablet /></button>
          <button className={`pb-device-btn ${previewMode === "phone" ? "active" : ""}`} onClick={() => setPreviewMode("phone")}
            style={{ color: previewMode === "phone" ? theme.colors.accent : theme.colors.textMuted }}><Icons.Phone /></button>
        </div>

        <div className="pb-toolbar-right">
          <button className="pb-preview-btn" onClick={() => setShowPreview(!showPreview)}
            style={{ background: showPreview ? theme.colors.accent : theme.colors.bgTertiary, color: showPreview ? "#fff" : theme.colors.textSecondary }}>
            {showPreview ? <Icons.EyeOff /> : <Icons.Eye />} {showPreview ? "Düzenle" : "Önizle"}
          </button>
          <button className="pb-save-btn" style={{ background: `linear-gradient(135deg, ${theme.colors.accentGradientStart}, ${theme.colors.accentGradientEnd})` }}>
            <Icons.Save /> Kaydet
          </button>
        </div>
      </div>

      <div className="pb-main">
        {/* Left Panel - Component Library & Pages */}
        <div className="pb-sidebar-left" style={{ background: theme.colors.bgSecondary, borderColor: theme.colors.border }}>
          <div className="pb-tabs">
            <button className={`pb-tab ${activeTab === "pages" ? "active" : ""}`} onClick={() => setActiveTab("pages")}
              style={{ color: activeTab === "pages" ? theme.colors.accent : theme.colors.textMuted, borderColor: activeTab === "pages" ? theme.colors.accent : "transparent" }}>
              <Icons.File /> Sayfalar
            </button>
            <button className={`pb-tab ${activeTab === "components" ? "active" : ""}`} onClick={() => setActiveTab("components")}
              style={{ color: activeTab === "components" ? theme.colors.accent : theme.colors.textMuted, borderColor: activeTab === "components" ? theme.colors.accent : "transparent" }}>
              <Icons.Grid /> Bileşenler
            </button>
            <button className={`pb-tab ${activeTab === "theme" ? "active" : ""}`} onClick={() => setActiveTab("theme")}
              style={{ color: activeTab === "theme" ? theme.colors.accent : theme.colors.textMuted, borderColor: activeTab === "theme" ? theme.colors.accent : "transparent" }}>
              <Icons.Palette /> Tema
            </button>
          </div>

          <div className="pb-sidebar-content">
            {activeTab === "pages" && (
              <div className="pb-pages-list">
                <h4 style={{ color: theme.colors.textMuted }}>Sayfalar</h4>
                {Object.values(pages).map(page => (
                  <div key={page.id} className={`pb-page-item ${selectedPage === page.id ? "active" : ""}`}
                    onClick={() => { setSelectedPage(page.id); setSelectedComponent(null); }}
                    style={{ background: selectedPage === page.id ? `${theme.colors.accent}20` : "transparent", borderColor: selectedPage === page.id ? theme.colors.accent : theme.colors.border }}>
                    <Icons.File />
                    <span style={{ color: theme.colors.textPrimary }}>{page.name}</span>
                    {page.isSystem && <span className="system-badge" style={{ background: theme.colors.bgTertiary, color: theme.colors.textMuted }}>Sistem</span>}
                  </div>
                ))}
              </div>
            )}

            {activeTab === "components" && (
              <div className="pb-components-library">
                {["sections", "content", "layout"].map(category => (
                  <div key={category} className="pb-component-category">
                    <h4 style={{ color: theme.colors.textMuted }}>{category === "sections" ? "Bölümler" : category === "content" ? "İçerik" : "Düzen"}</h4>
                    <div className="pb-component-grid">
                      {COMPONENT_LIBRARY.filter(c => c.category === category).map(comp => (
                        <button key={comp.id} className="pb-component-btn" onClick={() => addComponent(comp.id)}
                          style={{ background: theme.colors.bgTertiary, borderColor: theme.colors.border, color: theme.colors.textPrimary }}>
                          <span className="comp-icon">{comp.icon}</span>
                          <span className="comp-name">{comp.name}</span>
                        </button>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            )}

            {activeTab === "theme" && (
              <div className="pb-theme-editor">
                <h4 style={{ color: theme.colors.textMuted }}>Tema Presetleri</h4>
                <div className="theme-presets">
                  {THEME_PRESETS.map(preset => (
                    <button key={preset.id} className={`theme-preset-btn ${theme.name === preset.theme.name ? "active" : ""}`}
                      onClick={() => setTheme(preset.theme)}
                      style={{ background: preset.theme.colors.bgSecondary, borderColor: theme.name === preset.theme.name ? preset.theme.colors.accent : preset.theme.colors.border }}>
                      <div className="preset-colors">
                        <span style={{ background: preset.theme.colors.accent }}></span>
                        <span style={{ background: preset.theme.colors.bgPrimary }}></span>
                        <span style={{ background: preset.theme.colors.textPrimary }}></span>
                      </div>
                      <span style={{ color: preset.theme.colors.textPrimary }}>{preset.name}</span>
                    </button>
                  ))}
                </div>

                <h4 style={{ color: theme.colors.textMuted, marginTop: 24 }}>Renkler</h4>
                <ColorInput label="Ana Renk" value={theme.colors.accent} onChange={(v) => setTheme({ ...theme, colors: { ...theme.colors, accent: v, accentGradientStart: v } })} />
                <ColorInput label="Arkaplan" value={theme.colors.bgPrimary} onChange={(v) => setTheme({ ...theme, colors: { ...theme.colors, bgPrimary: v } })} />
                <ColorInput label="İkincil Arkaplan" value={theme.colors.bgSecondary} onChange={(v) => setTheme({ ...theme, colors: { ...theme.colors, bgSecondary: v } })} />
                <ColorInput label="Metin" value={theme.colors.textPrimary} onChange={(v) => setTheme({ ...theme, colors: { ...theme.colors, textPrimary: v } })} />
                <ColorInput label="İkincil Metin" value={theme.colors.textSecondary} onChange={(v) => setTheme({ ...theme, colors: { ...theme.colors, textSecondary: v } })} />

                <h4 style={{ color: theme.colors.textMuted, marginTop: 24 }}>Border Radius</h4>
                <Slider label="Küçük" value={parseInt(theme.borderRadius.sm)} onChange={(v) => setTheme({ ...theme, borderRadius: { ...theme.borderRadius, sm: `${v}px` } })} min={0} max={20} unit="px" />
                <Slider label="Orta" value={parseInt(theme.borderRadius.md)} onChange={(v) => setTheme({ ...theme, borderRadius: { ...theme.borderRadius, md: `${v}px` } })} min={0} max={30} unit="px" />
                <Slider label="Büyük" value={parseInt(theme.borderRadius.lg)} onChange={(v) => setTheme({ ...theme, borderRadius: { ...theme.borderRadius, lg: `${v}px` } })} min={0} max={40} unit="px" />
              </div>
            )}
          </div>
        </div>

        {/* Canvas */}
        <div className="pb-canvas-wrapper" style={{ background: theme.colors.bgPrimary }}>
          <div className={`pb-canvas pb-canvas-${previewMode}`} style={{ background: theme.colors.bgPrimary }}>
            {currentPage?.components?.length > 0 ? (
              currentPage.components.map((comp, index) => (
                <div key={comp.id} className={`pb-canvas-item ${selectedComponent === comp.id ? "selected" : ""}`}>
                  {!showPreview && selectedComponent === comp.id && (
                    <div className="pb-item-toolbar" style={{ background: theme.colors.accent }}>
                      <button onClick={() => moveComponent(comp.id, "up")} disabled={index === 0}><Icons.ChevronUp /></button>
                      <button onClick={() => moveComponent(comp.id, "down")} disabled={index === currentPage.components.length - 1}><Icons.ChevronDown /></button>
                      <button onClick={() => duplicateComponent(comp.id)}><Icons.Copy /></button>
                      <button onClick={() => removeComponent(comp.id)}><Icons.Trash /></button>
                    </div>
                  )}
                  <RenderPageComponent component={comp} theme={theme} isEditing={!showPreview} onSelect={setSelectedComponent} isSelected={selectedComponent === comp.id} />
                </div>
              ))
            ) : (
              <div className="pb-empty-canvas" style={{ borderColor: theme.colors.border, color: theme.colors.textMuted }}>
                <Icons.Layers />
                <p>Bu sayfa henüz boş</p>
                <span>Sol panelden bileşen ekleyerek başlayın</span>
              </div>
            )}
          </div>
        </div>

        {/* Right Panel - Component Properties */}
        <div className="pb-sidebar-right" style={{ background: theme.colors.bgSecondary, borderColor: theme.colors.border }}>
          {selectedComponentData ? (
            <>
              <div className="pb-props-header" style={{ borderColor: theme.colors.border }}>
                <h3 style={{ color: theme.colors.textPrimary }}>
                  {COMPONENT_LIBRARY.find(c => c.id === selectedComponentData.type)?.icon} {COMPONENT_LIBRARY.find(c => c.id === selectedComponentData.type)?.name}
                </h3>
              </div>
              <div className="pb-props-content">
                <ComponentPropsEditor component={selectedComponentData} onUpdate={(props) => updateComponentProps(selectedComponentData.id, props)} theme={theme} />
              </div>
            </>
          ) : (
            <div className="pb-no-selection" style={{ color: theme.colors.textMuted }}>
              <Icons.Edit />
              <p>Düzenlemek için bir bileşen seçin</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

// Component Properties Editor
function ComponentPropsEditor({ component, onUpdate, theme }) {
  const { type, props } = component;

  switch (type) {
    case "hero":
      return (
        <>
          <TextInput label="Başlık" value={props.title} onChange={(v) => onUpdate({ title: v })} />
          <TextInput label="Alt Başlık" value={props.subtitle} onChange={(v) => onUpdate({ subtitle: v })} />
          <Toggle label="Butonları Göster" checked={props.showButtons} onChange={(v) => onUpdate({ showButtons: v })} />
          {props.showButtons && (
            <>
              <TextInput label="Birincil Buton" value={props.primaryBtn} onChange={(v) => onUpdate({ primaryBtn: v })} />
              <TextInput label="İkincil Buton" value={props.secondaryBtn} onChange={(v) => onUpdate({ secondaryBtn: v })} />
            </>
          )}
        </>
      );

    case "features":
      return (
        <>
          <TextInput label="Başlık" value={props.title} onChange={(v) => onUpdate({ title: v })} />
          <Slider label="Sütun Sayısı" value={props.columns} onChange={(v) => onUpdate({ columns: v })} min={2} max={4} />
          <h4 style={{ color: theme.colors.textMuted, marginTop: 16, marginBottom: 8 }}>Özellikler</h4>
          {props.items?.map((item, i) => (
            <div key={i} className="pb-feature-item" style={{ background: theme.colors.bgTertiary, padding: 12, borderRadius: 8, marginBottom: 8 }}>
              <TextInput label={`Özellik ${i + 1} İkon`} value={item.icon} onChange={(v) => {
                const newItems = [...props.items]; newItems[i] = { ...item, icon: v }; onUpdate({ items: newItems });
              }} />
              <TextInput label="Başlık" value={item.title} onChange={(v) => {
                const newItems = [...props.items]; newItems[i] = { ...item, title: v }; onUpdate({ items: newItems });
              }} />
              <TextInput label="Açıklama" value={item.desc} onChange={(v) => {
                const newItems = [...props.items]; newItems[i] = { ...item, desc: v }; onUpdate({ items: newItems });
              }} />
            </div>
          ))}
        </>
      );

    case "cta":
      return (
        <>
          <TextInput label="Başlık" value={props.title} onChange={(v) => onUpdate({ title: v })} />
          <TextInput label="Açıklama" value={props.description} onChange={(v) => onUpdate({ description: v })} multiline />
          <TextInput label="Buton Metni" value={props.buttonText} onChange={(v) => onUpdate({ buttonText: v })} />
        </>
      );

    case "providers":
      return (
        <>
          <TextInput label="Başlık" value={props.title} onChange={(v) => onUpdate({ title: v })} />
          <Toggle label="İkonları Göster" checked={props.showIcons} onChange={(v) => onUpdate({ showIcons: v })} />
        </>
      );

    case "heading":
      return (
        <>
          <TextInput label="Metin" value={props.text} onChange={(v) => onUpdate({ text: v })} />
          <Select label="Seviye" value={props.level} onChange={(v) => onUpdate({ level: v })} options={[
            { value: "h1", label: "H1" }, { value: "h2", label: "H2" }, { value: "h3", label: "H3" }, { value: "h4", label: "H4" }
          ]} />
          <Select label="Hizalama" value={props.align} onChange={(v) => onUpdate({ align: v })} options={[
            { value: "left", label: "Sol" }, { value: "center", label: "Orta" }, { value: "right", label: "Sağ" }
          ]} />
        </>
      );

    case "text-block":
      return (
        <>
          <TextInput label="İçerik" value={props.content} onChange={(v) => onUpdate({ content: v })} multiline />
          <Select label="Hizalama" value={props.align} onChange={(v) => onUpdate({ align: v })} options={[
            { value: "left", label: "Sol" }, { value: "center", label: "Orta" }, { value: "right", label: "Sağ" }
          ]} />
        </>
      );

    case "spacer":
      return <Slider label="Yükseklik" value={props.height} onChange={(v) => onUpdate({ height: v })} min={10} max={200} unit="px" />;

    case "divider":
      return (
        <Select label="Stil" value={props.style} onChange={(v) => onUpdate({ style: v })} options={[
          { value: "solid", label: "Düz" }, { value: "dashed", label: "Kesikli" }, { value: "dotted", label: "Noktalı" }
        ]} />
      );

    case "card":
      return (
        <>
          <TextInput label="Başlık" value={props.title} onChange={(v) => onUpdate({ title: v })} />
          <TextInput label="İçerik" value={props.content} onChange={(v) => onUpdate({ content: v })} multiline />
          <Toggle label="Kenarlık Göster" checked={props.showBorder} onChange={(v) => onUpdate({ showBorder: v })} />
        </>
      );

    case "button":
      return (
        <>
          <TextInput label="Metin" value={props.text} onChange={(v) => onUpdate({ text: v })} />
          <Select label="Stil" value={props.style} onChange={(v) => onUpdate({ style: v })} options={[
            { value: "primary", label: "Birincil" }, { value: "secondary", label: "İkincil" }
          ]} />
          <Select label="Hizalama" value={props.align} onChange={(v) => onUpdate({ align: v })} options={[
            { value: "left", label: "Sol" }, { value: "center", label: "Orta" }, { value: "right", label: "Sağ" }
          ]} />
        </>
      );

    case "testimonial":
      return (
        <>
          <TextInput label="Alıntı" value={props.quote} onChange={(v) => onUpdate({ quote: v })} multiline />
          <TextInput label="Yazar" value={props.author} onChange={(v) => onUpdate({ author: v })} />
          <TextInput label="Rol" value={props.role} onChange={(v) => onUpdate({ role: v })} />
        </>
      );

    default:
      return <p style={{ color: theme.colors.textMuted }}>Bu bileşen için özellik editörü henüz mevcut değil.</p>;
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// PAGES
// ─────────────────────────────────────────────────────────────────────────────

function LandingPage({ theme, pages }) {
  const pageData = pages.home;
  return (
    <div className="landing-page" style={{ background: theme.colors.bgPrimary }}>
      {pageData?.components?.map(comp => (
        <RenderPageComponent key={comp.id} component={comp} theme={theme} isEditing={false} />
      ))}
    </div>
  );
}

function GuidePage({ theme }) {
  const [selectedProvider, setSelectedProvider] = useState("midjourney");
  const providerData = AI_COMMANDS[selectedProvider];

  return (
    <div className="guide-page" style={{ background: theme.colors.bgPrimary }}>
      <div className="guide-header">
        <h1 style={{ color: theme.colors.textPrimary }}>AI Prompt Kılavuzu</h1>
        <p style={{ color: theme.colors.textSecondary }}>Her platformun komutlarını ve değer aralıklarını öğrenin.</p>
      </div>

      <div className="guide-tabs">
        {Object.keys(AI_COMMANDS).map((key) => (
          <button key={key} className={`guide-tab ${selectedProvider === key ? "active" : ""}`} onClick={() => setSelectedProvider(key)}
            style={{ background: selectedProvider === key ? `${theme.colors.accent}20` : theme.colors.bgSecondary, borderColor: selectedProvider === key ? theme.colors.accent : theme.colors.border, color: selectedProvider === key ? theme.colors.accentHover : theme.colors.textSecondary }}>
            <span>{PROVIDERS.find(p => p.id === key)?.icon || "○"}</span>
            <span>{AI_COMMANDS[key].name}</span>
          </button>
        ))}
      </div>

      <div className="guide-content">
        <div className="guide-intro">
          <h2 style={{ color: theme.colors.textPrimary }}>{providerData.name}</h2>
          <p style={{ color: theme.colors.textSecondary }}>{providerData.description}</p>
        </div>

        <div className="commands-grid">
          {providerData.commands.map((cmd, index) => (
            <div key={index} className="command-card" style={{ background: theme.colors.bgSecondary, borderColor: theme.colors.border }}>
              <div className="command-header">
                <code className="command-param" style={{ background: `${theme.colors.accent}30`, color: theme.colors.accentHover }}>{cmd.param}</code>
                <span className="command-name" style={{ color: theme.colors.textPrimary }}>{cmd.name}</span>
              </div>
              <p className="command-description" style={{ color: theme.colors.textSecondary }}>{cmd.description}</p>
              <div className="command-details">
                <div className="command-row">
                  <span className="command-label" style={{ color: theme.colors.textMuted }}>Değer Aralığı:</span>
                  <span className="command-value" style={{ color: theme.colors.textPrimary }}>{cmd.values}</span>
                </div>
                <div className="command-row">
                  <span className="command-label" style={{ color: theme.colors.textMuted }}>Varsayılan:</span>
                  <span className="command-value" style={{ color: theme.colors.textPrimary }}>{cmd.default}</span>
                </div>
              </div>
              {cmd.examples && (
                <div className="command-examples">
                  <span className="command-label" style={{ color: theme.colors.textMuted }}>Örnekler:</span>
                  <div className="examples-list">
                    {cmd.examples.map((ex, i) => (
                      <code key={i} className="example-code" style={{ background: theme.colors.bgTertiary, color: theme.colors.textSecondary }}>{ex}</code>
                    ))}
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function BuilderPage({ theme }) {
  const [config, setConfig] = useState(DEFAULT_CONFIG);
  const [openPanels, setOpenPanels] = useState(["scene", "environment"]);
  const [templates, setTemplates] = useState([]);
  const [copied, setCopied] = useState(false);
  const [promptVersion, setPromptVersion] = useState("long");

  useEffect(() => {
    try { const saved = localStorage.getItem("promptBuilderTemplates"); if (saved) setTemplates(JSON.parse(saved)); } catch (e) {}
  }, []);

  useEffect(() => {
    try { localStorage.setItem("promptBuilderTemplates", JSON.stringify(templates)); } catch (e) {}
  }, [templates]);

  const togglePanel = (panel) => setOpenPanels((prev) => prev.includes(panel) ? prev.filter((p) => p !== panel) : [...prev, panel]);

  const updateConfig = useCallback((path, value) => {
    setConfig((prev) => {
      const newConfig = JSON.parse(JSON.stringify(prev));
      const keys = path.split("."); let current = newConfig;
      for (let i = 0; i < keys.length - 1; i++) current = current[keys[i]];
      current[keys[keys.length - 1]] = value;
      return newConfig;
    });
  }, []);

  const loadTemplate = (template) => setConfig({ ...template.config, provider: config.provider });

  const copyPrompt = async () => {
    try { await navigator.clipboard.writeText(buildPrompt(config, promptVersion === "short")); setCopied(true); setTimeout(() => setCopied(false), 2000); } catch (e) {}
  };

  const prompt = buildPrompt(config, promptVersion === "short");
  const selectedProvider = PROVIDERS.find((p) => p.id === config.provider);

  return (
    <div className="builder-page" style={{ background: theme.colors.bgPrimary }}>
      {/* Left Sidebar */}
      <aside className="builder-sidebar-left" style={{ background: theme.colors.bgSecondary, borderColor: theme.colors.border }}>
        <div className="section-title" style={{ color: theme.colors.textMuted }}>AI Provider</div>
        <div className="provider-selector">
          {PROVIDERS.map((provider) => (
            <button key={provider.id} className={`provider-btn ${config.provider === provider.id ? "active" : ""}`} onClick={() => updateConfig("provider", provider.id)}
              style={{ background: config.provider === provider.id ? `${theme.colors.accent}20` : `${theme.colors.textPrimary}05`, borderColor: config.provider === provider.id ? `${theme.colors.accent}60` : theme.colors.border, color: config.provider === provider.id ? theme.colors.textPrimary : theme.colors.textSecondary }}>
              <span>{provider.icon}</span><span>{provider.name}</span>
            </button>
          ))}
        </div>

        <div className="section-title" style={{ color: theme.colors.textMuted, marginTop: 20 }}>Hızlı Presetler</div>
        <div className="template-list">
          {PRESET_TEMPLATES.map((template) => (
            <div key={template.id} className="template-item" onClick={() => loadTemplate(template)} style={{ background: `${theme.colors.textPrimary}03`, borderColor: theme.colors.border }}>
              <span style={{ color: theme.colors.textSecondary }}>{template.name}</span>
            </div>
          ))}
        </div>
      </aside>

      {/* Main Content */}
      <main className="builder-main" style={{ background: theme.colors.bgPrimary }}>
        <div className="panels-grid">
          <AccordionPanel title="Scene / Concept" icon="🎬" isOpen={openPanels.includes("scene")} onToggle={() => togglePanel("scene")}>
            <TextInput label="Açıklama" value={config.scene.description} onChange={(v) => updateConfig("scene.description", v)} placeholder="Sahnenizi detaylı açıklayın..." multiline />
            <Select label="Kategori" value={config.scene.category} onChange={(v) => updateConfig("scene.category", v)} options={[
              { value: "desert", label: "Çöl" }, { value: "city", label: "Şehir" }, { value: "forest", label: "Orman" }, { value: "interior", label: "İç Mekan" }, { value: "exterior", label: "Dış Mekan" }
            ]} />
          </AccordionPanel>

          <AccordionPanel title="Environment" icon="🌍" isOpen={openPanels.includes("environment")} onToggle={() => togglePanel("environment")}>
            <div className="field-row">
              <Select label="Hava" value={config.environment.weather} onChange={(v) => updateConfig("environment.weather", v)} options={[
                { value: "clear", label: "Açık" }, { value: "overcast", label: "Bulutlu" }, { value: "fog", label: "Sisli" }, { value: "rain", label: "Yağmur" }
              ]} />
              <Select label="Zaman" value={config.environment.timeOfDay} onChange={(v) => updateConfig("environment.timeOfDay", v)} options={[
                { value: "sunrise", label: "Gün Doğumu" }, { value: "golden_hour", label: "Altın Saat" }, { value: "noon", label: "Öğle" }, { value: "night", label: "Gece" }
              ]} />
            </div>
            <MultiSelect label="Atmosfer" values={config.environment.atmosphere} onChange={(v) => updateConfig("environment.atmosphere", v)} options={[
              { value: "cinematic", label: "Sinematik" }, { value: "dystopian", label: "Distopik" }, { value: "mystical", label: "Mistik" }, { value: "peaceful", label: "Huzurlu" }
            ]} />
          </AccordionPanel>

          <AccordionPanel title="Lighting" icon="💡" isOpen={openPanels.includes("lighting")} onToggle={() => togglePanel("lighting")}>
            <div className="field-row">
              <Select label="Tip" value={config.lighting.type} onChange={(v) => updateConfig("lighting.type", v)} options={[
                { value: "soft", label: "Yumuşak" }, { value: "hard", label: "Sert" }, { value: "backlit", label: "Arka" }, { value: "rim", label: "Kenar" }
              ]} />
              <Select label="Sıcaklık" value={config.lighting.temperature} onChange={(v) => updateConfig("lighting.temperature", v)} options={[
                { value: "warm", label: "Sıcak" }, { value: "neutral", label: "Nötr" }, { value: "cool", label: "Soğuk" }
              ]} />
            </div>
          </AccordionPanel>

          <AccordionPanel title="Camera" icon="📷" isOpen={openPanels.includes("camera")} onToggle={() => togglePanel("camera")}>
            <div className="field-row">
              <Select label="Açı" value={config.camera.angle} onChange={(v) => updateConfig("camera.angle", v)} options={[
                { value: "eye_level", label: "Göz Hizası" }, { value: "low_angle", label: "Alçak" }, { value: "high_angle", label: "Yüksek" }, { value: "bird_view", label: "Kuş Bakışı" }
              ]} />
              <Select label="Aspect Ratio" value={config.camera.aspectRatio} onChange={(v) => updateConfig("camera.aspectRatio", v)} options={[
                { value: "1:1", label: "1:1" }, { value: "16:9", label: "16:9" }, { value: "9:16", label: "9:16" }, { value: "21:9", label: "21:9" }
              ]} />
            </div>
          </AccordionPanel>

          <AccordionPanel title="Style" icon="🎨" isOpen={openPanels.includes("style")} onToggle={() => togglePanel("style")}>
            <Select label="Renk Paleti" value={config.style.colorPalette} onChange={(v) => updateConfig("style.colorPalette", v)} options={[
              { value: "muted", label: "Soluk" }, { value: "vibrant", label: "Canlı" }, { value: "monochrome", label: "Monokrom" }, { value: "teal_orange", label: "Teal & Orange" }
            ]} />
            <MultiSelect label="Görünüm" values={config.style.look} onChange={(v) => updateConfig("style.look", v)} options={[
              { value: "photorealistic", label: "Fotogerçekçi" }, { value: "cinematic", label: "Sinematik" }, { value: "stylized", label: "Stilize" }, { value: "dreamy", label: "Rüya Gibi" }
            ]} />
          </AccordionPanel>

          {config.provider === "midjourney" && (
            <AccordionPanel title="Midjourney" icon="⚙️" isOpen={openPanels.includes("advanced")} onToggle={() => togglePanel("advanced")}>
              <Slider label="Stylize" value={config.advanced.midjourney.stylize} onChange={(v) => updateConfig("advanced.midjourney.stylize", v)} min={0} max={1000} step={10} />
              <Slider label="Weird" value={config.advanced.midjourney.weird} onChange={(v) => updateConfig("advanced.midjourney.weird", v)} min={0} max={3000} step={50} />
              <Slider label="Chaos" value={config.advanced.midjourney.chaos} onChange={(v) => updateConfig("advanced.midjourney.chaos", v)} min={0} max={100} step={5} />
            </AccordionPanel>
          )}
        </div>
      </main>

      {/* Right Sidebar */}
      <aside className="builder-sidebar-right" style={{ background: theme.colors.bgSecondary, borderColor: theme.colors.border }}>
        <div className="preview-header">
          <h2 style={{ color: theme.colors.textPrimary }}>Önizleme</h2>
          <div className="version-toggle" style={{ background: `${theme.colors.textPrimary}08` }}>
            <button className={promptVersion === "short" ? "active" : ""} onClick={() => setPromptVersion("short")} style={{ color: promptVersion === "short" ? theme.colors.accentHover : theme.colors.textMuted, background: promptVersion === "short" ? `${theme.colors.accent}30` : "transparent" }}>Kısa</button>
            <button className={promptVersion === "long" ? "active" : ""} onClick={() => setPromptVersion("long")} style={{ color: promptVersion === "long" ? theme.colors.accentHover : theme.colors.textMuted, background: promptVersion === "long" ? `${theme.colors.accent}30` : "transparent" }}>Tam</button>
          </div>
        </div>

        <div className="provider-badge" style={{ background: `${theme.colors.accent}20`, borderColor: `${theme.colors.accent}50`, color: theme.colors.accentHover }}>
          <span>{selectedProvider?.icon}</span><span>{selectedProvider?.name}</span>
        </div>

        <div className="prompt-preview">
          <div className="prompt-box" style={{ background: `${theme.colors.bgPrimary}80`, borderColor: theme.colors.border, color: theme.colors.textSecondary }}>{prompt || "Sahnenizi yapılandırın..."}</div>
          <div className="prompt-stats" style={{ color: theme.colors.textMuted }}>
            <span>📝 {prompt.length} karakter</span>
          </div>
        </div>

        <button className={`copy-btn ${copied ? "copied" : ""}`} onClick={copyPrompt}
          style={{ background: copied ? `linear-gradient(135deg, ${theme.colors.success}, #059669)` : `linear-gradient(135deg, ${theme.colors.accentGradientStart}, ${theme.colors.accentGradientEnd})` }}>
          {copied ? <><Icons.Check /> Kopyalandı!</> : <><Icons.Copy /> Kopyala</>}
        </button>
      </aside>
    </div>
  );
}

function AdminPage({ theme, setTheme, pages, setPages }) {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [view, setView] = useState("pagebuilder");

  if (!isLoggedIn) {
    return (
      <div className="admin-login" style={{ background: theme.colors.bgPrimary }}>
        <div className="login-card" style={{ background: theme.colors.bgSecondary, borderColor: theme.colors.border }}>
          <h2 style={{ color: theme.colors.textPrimary }}>Admin Girişi</h2>
          <p style={{ color: theme.colors.textSecondary }}>Yönetim paneline erişmek için giriş yapın.</p>
          <div className="field">
            <label style={{ color: theme.colors.textSecondary }}>Kullanıcı Adı</label>
            <input type="text" placeholder="admin" style={{ background: theme.colors.bgTertiary, borderColor: theme.colors.border, color: theme.colors.textPrimary }} />
          </div>
          <div className="field">
            <label style={{ color: theme.colors.textSecondary }}>Şifre</label>
            <input type="password" placeholder="••••••••" style={{ background: theme.colors.bgTertiary, borderColor: theme.colors.border, color: theme.colors.textPrimary }} />
          </div>
          <button className="btn-primary" onClick={() => setIsLoggedIn(true)} style={{ background: `linear-gradient(135deg, ${theme.colors.accentGradientStart}, ${theme.colors.accentGradientEnd})`, width: "100%", justifyContent: "center" }}>Giriş Yap</button>
        </div>
      </div>
    );
  }

  return (
    <div className="admin-page">
      <div className="admin-header" style={{ background: theme.colors.bgSecondary, borderColor: theme.colors.border }}>
        <div className="admin-header-left">
          <Icons.Settings />
          <span style={{ color: theme.colors.textPrimary }}>Admin Panel</span>
        </div>
        <div className="admin-header-tabs">
          <button className={view === "pagebuilder" ? "active" : ""} onClick={() => setView("pagebuilder")}
            style={{ color: view === "pagebuilder" ? theme.colors.accent : theme.colors.textSecondary, borderColor: view === "pagebuilder" ? theme.colors.accent : "transparent" }}>
            <Icons.Layout /> Sayfa Düzenleyici
          </button>
          <button className={view === "dashboard" ? "active" : ""} onClick={() => setView("dashboard")}
            style={{ color: view === "dashboard" ? theme.colors.accent : theme.colors.textSecondary, borderColor: view === "dashboard" ? theme.colors.accent : "transparent" }}>
            <Icons.Grid /> Dashboard
          </button>
        </div>
        <button className="admin-logout" onClick={() => setIsLoggedIn(false)} style={{ background: `${theme.colors.danger}15`, borderColor: `${theme.colors.danger}40`, color: theme.colors.danger }}>
          Çıkış
        </button>
      </div>

      {view === "pagebuilder" && <AdminPageBuilder theme={theme} setTheme={setTheme} pages={pages} setPages={setPages} />}

      {view === "dashboard" && (
        <div className="admin-dashboard" style={{ padding: 32 }}>
          <h1 style={{ color: theme.colors.textPrimary, marginBottom: 24 }}>Dashboard</h1>
          <div className="stats-grid">
            <div className="stat-card" style={{ background: theme.colors.bgSecondary, borderColor: theme.colors.border }}>
              <div className="stat-value" style={{ color: theme.colors.accentHover }}>{Object.keys(pages).length}</div>
              <div className="stat-label" style={{ color: theme.colors.textSecondary }}>Sayfa</div>
            </div>
            <div className="stat-card" style={{ background: theme.colors.bgSecondary, borderColor: theme.colors.border }}>
              <div className="stat-value" style={{ color: theme.colors.accentHover }}>{COMPONENT_LIBRARY.length}</div>
              <div className="stat-label" style={{ color: theme.colors.textSecondary }}>Bileşen</div>
            </div>
            <div className="stat-card" style={{ background: theme.colors.bgSecondary, borderColor: theme.colors.border }}>
              <div className="stat-value" style={{ color: theme.colors.accentHover }}>{THEME_PRESETS.length}</div>
              <div className="stat-label" style={{ color: theme.colors.textSecondary }}>Tema</div>
            </div>
            <div className="stat-card" style={{ background: theme.colors.bgSecondary, borderColor: theme.colors.border }}>
              <div className="stat-value" style={{ color: theme.colors.accentHover }}>{PROVIDERS.length}</div>
              <div className="stat-label" style={{ color: theme.colors.textSecondary }}>AI Provider</div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// MAIN APP
// ─────────────────────────────────────────────────────────────────────────────

export default function App() {
  const [currentPage, setCurrentPage] = useState("home");
  const [theme, setTheme] = useState(DEFAULT_THEME);
  const [pages, setPages] = useState(DEFAULT_PAGES);

  // Load saved data
  useEffect(() => {
    try {
      const savedTheme = localStorage.getItem("pb_theme");
      const savedPages = localStorage.getItem("pb_pages");
      if (savedTheme) setTheme(JSON.parse(savedTheme));
      if (savedPages) setPages(JSON.parse(savedPages));
    } catch (e) {}
  }, []);

  // Save data
  useEffect(() => {
    try {
      localStorage.setItem("pb_theme", JSON.stringify(theme));
      localStorage.setItem("pb_pages", JSON.stringify(pages));
    } catch (e) {}
  }, [theme, pages]);

  return (
    <ThemeContext.Provider value={{ theme, setTheme }}>
      <div className="app-container" style={{ background: theme.colors.bgPrimary, fontFamily: theme.fonts.primary }}>
        <style>{generateStyles(theme)}</style>
        <Navigation currentPage={currentPage} setCurrentPage={setCurrentPage} theme={theme} />
        <div className="page-content">
          {currentPage === "home" && <LandingPage theme={theme} pages={pages} />}
          {currentPage === "builder" && <BuilderPage theme={theme} />}
          {currentPage === "guide" && <GuidePage theme={theme} />}
          {currentPage === "admin" && <AdminPage theme={theme} setTheme={setTheme} pages={pages} setPages={setPages} />}
        </div>
      </div>
    </ThemeContext.Provider>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// DYNAMIC STYLES
// ─────────────────────────────────────────────────────────────────────────────

function generateStyles(theme) {
  return `
@import url('https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400;500;600&family=Inter:wght@400;500;600;700;800&display=swap');

* { box-sizing: border-box; margin: 0; padding: 0; }

.app-container { min-height: 100vh; color: ${theme.colors.textPrimary}; }

/* Navigation */
.nav { position: sticky; top: 0; z-index: 100; display: flex; align-items: center; justify-content: space-between; padding: 12px 24px; backdrop-filter: blur(10px); border-bottom: 1px solid; }
.nav-brand { display: flex; align-items: center; gap: 10px; cursor: pointer; }
.nav-logo { width: 36px; height: 36px; border-radius: 8px; display: flex; align-items: center; justify-content: center; font-weight: 700; font-size: 16px; color: white; }
.nav-title { font-weight: 700; font-size: 18px; }
.nav-links { display: flex; gap: 8px; }
.nav-link { display: flex; align-items: center; gap: 8px; padding: 8px 16px; background: transparent; border: none; border-radius: 8px; font-family: inherit; font-size: 14px; cursor: pointer; transition: all 0.2s; }
.nav-mobile-toggle { display: none; background: none; border: none; cursor: pointer; }

@media (max-width: 768px) {
  .nav-links { display: none; position: absolute; top: 100%; left: 0; right: 0; flex-direction: column; border-bottom: 1px solid ${theme.colors.border}; padding: 12px; }
  .nav-links.open { display: flex; }
  .nav-mobile-toggle { display: block; }
}

/* Page Content */
.page-content { min-height: calc(100vh - 60px); }

/* Buttons */
.btn-primary, .btn-secondary { display: flex; align-items: center; gap: 8px; padding: 14px 28px; border-radius: ${theme.borderRadius.md}; font-family: inherit; font-size: 16px; font-weight: 600; cursor: pointer; transition: all 0.2s; }
.btn-primary { border: none; color: white; }
.btn-primary:hover { transform: translateY(-2px); box-shadow: 0 8px 25px ${theme.colors.accent}40; }
.btn-secondary { background: transparent; border: 1px solid; }
.btn-secondary:hover { background: ${theme.colors.bgTertiary}; }

/* Landing Page */
.landing-page { padding: 60px 24px; max-width: 1200px; margin: 0 auto; }
.component-hero { text-align: center; margin-bottom: 80px; padding: 40px 20px; }
.hero-badge { display: inline-block; padding: 8px 16px; border: 1px solid; border-radius: 100px; font-size: 14px; margin-bottom: 24px; }
.hero-title { font-size: clamp(32px, 6vw, 56px); font-weight: 800; line-height: 1.1; margin-bottom: 40px; }
.hero-buttons { display: flex; gap: 16px; justify-content: center; flex-wrap: wrap; }

.component-features { margin-bottom: 60px; }
.features-grid { display: grid; gap: 24px; }
.feature-card { padding: 28px; border: 1px solid; border-radius: ${theme.borderRadius.lg}; text-align: center; }
.feature-icon { font-size: 40px; margin-bottom: 16px; }
.feature-card h3 { font-size: 18px; margin-bottom: 8px; }
.feature-card p { font-size: 14px; line-height: 1.5; }

.component-providers { text-align: center; margin-bottom: 60px; }
.providers-list { display: flex; gap: 12px; justify-content: center; flex-wrap: wrap; }
.provider-badge-item { display: flex; align-items: center; gap: 8px; padding: 10px 16px; border: 1px solid; border-radius: 8px; font-size: 14px; }

.component-cta { text-align: center; padding: 48px; border: 1px solid; border-radius: ${theme.borderRadius.lg}; margin-bottom: 60px; }
.component-cta h2 { margin-bottom: 12px; }
.component-cta p { margin-bottom: 24px; }

.component-card { padding: 24px; border: 1px solid; border-radius: ${theme.borderRadius.md}; }
.component-card h3 { margin-bottom: 8px; }

.component-stats { display: flex; gap: 48px; justify-content: center; padding: 40px; }
.stat-item { text-align: center; }
.stat-value { font-size: 36px; font-weight: 700; }
.stat-label { font-size: 14px; margin-top: 4px; }

.component-testimonial { padding: 32px; border: 1px solid; border-radius: ${theme.borderRadius.lg}; text-align: center; }
.component-testimonial .quote { font-size: 20px; font-style: italic; margin-bottom: 16px; }
.component-testimonial .author { display: flex; flex-direction: column; gap: 4px; }

/* Guide Page */
.guide-page { padding: 40px 24px; max-width: 1200px; margin: 0 auto; }
.guide-header { text-align: center; margin-bottom: 40px; }
.guide-header h1 { font-size: 32px; margin-bottom: 12px; }
.guide-tabs { display: flex; gap: 8px; margin-bottom: 32px; overflow-x: auto; padding-bottom: 8px; }
.guide-tab { display: flex; align-items: center; gap: 8px; padding: 12px 20px; border: 1px solid; border-radius: 10px; font-family: inherit; font-size: 14px; cursor: pointer; white-space: nowrap; transition: all 0.2s; }
.guide-content { margin-bottom: 60px; }
.guide-intro { margin-bottom: 32px; }
.guide-intro h2 { font-size: 24px; margin-bottom: 12px; }
.commands-grid { display: grid; gap: 20px; }
.command-card { padding: 24px; border: 1px solid; border-radius: ${theme.borderRadius.md}; }
.command-header { display: flex; align-items: center; gap: 12px; margin-bottom: 12px; }
.command-param { padding: 6px 12px; border-radius: 6px; font-family: ${theme.fonts.mono}; font-size: 14px; }
.command-name { font-weight: 600; font-size: 16px; }
.command-description { line-height: 1.6; margin-bottom: 16px; }
.command-details { display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 12px; margin-bottom: 16px; }
.command-row { display: flex; gap: 8px; font-size: 14px; }
.command-examples { margin-top: 12px; }
.examples-list { display: flex; flex-wrap: wrap; gap: 8px; margin-top: 8px; }
.example-code { padding: 6px 12px; border-radius: 6px; font-family: ${theme.fonts.mono}; font-size: 12px; }

/* Builder Page */
.builder-page { display: grid; grid-template-columns: 260px 1fr 340px; height: calc(100vh - 60px); }
@media (max-width: 1100px) { .builder-page { grid-template-columns: 1fr; } .builder-sidebar-left, .builder-sidebar-right { display: none; } }
.builder-sidebar-left, .builder-sidebar-right { padding: 20px; border-right: 1px solid; overflow-y: auto; }
.builder-sidebar-right { border-right: none; border-left: 1px solid; }
.builder-main { padding: 20px 24px; overflow-y: auto; }
.section-title { font-size: 11px; font-weight: 600; text-transform: uppercase; letter-spacing: 1.5px; margin-bottom: 12px; }
.provider-selector { display: flex; flex-direction: column; gap: 6px; }
.provider-btn { display: flex; align-items: center; gap: 10px; padding: 10px 12px; border: 1px solid; border-radius: 8px; font-family: inherit; font-size: 13px; cursor: pointer; transition: all 0.2s; }
.template-list { display: flex; flex-direction: column; gap: 4px; }
.template-item { padding: 10px 12px; border: 1px solid; border-radius: 6px; cursor: pointer; transition: all 0.2s; }
.template-item:hover { background: ${theme.colors.textPrimary}08; }

/* Panels & Forms */
.panels-grid { display: flex; flex-direction: column; gap: 10px; }
.accordion-panel { background: ${theme.colors.bgSecondary}; border: 1px solid ${theme.colors.border}; border-radius: ${theme.borderRadius.md}; overflow: hidden; }
.accordion-header { width: 100%; display: flex; align-items: center; gap: 10px; padding: 14px 16px; background: none; border: none; color: ${theme.colors.textPrimary}; font-family: inherit; font-size: 14px; font-weight: 600; text-align: left; cursor: pointer; }
.accordion-header:hover { background: ${theme.colors.textPrimary}05; }
.accordion-icon { width: 28px; height: 28px; background: ${theme.colors.accent}30; border-radius: 6px; display: flex; align-items: center; justify-content: center; font-size: 12px; }
.accordion-title { flex: 1; }
.accordion-chevron { color: ${theme.colors.textMuted}; }
.accordion-content { padding: 0 16px 16px; display: grid; gap: 14px; }

.field { display: flex; flex-direction: column; gap: 6px; }
.field label { font-size: 11px; font-weight: 500; color: ${theme.colors.textSecondary}; text-transform: uppercase; letter-spacing: 0.5px; }
.field select, .field input[type="text"], .field input[type="password"], .field textarea { padding: 10px 12px; background: ${theme.colors.bgPrimary}80; border: 1px solid ${theme.colors.border}; border-radius: 6px; color: ${theme.colors.textPrimary}; font-family: inherit; font-size: 13px; }
.field select:focus, .field input:focus, .field textarea:focus { outline: none; border-color: ${theme.colors.accent}; }
.field textarea { resize: vertical; min-height: 70px; }
.field-row { display: grid; grid-template-columns: repeat(auto-fit, minmax(130px, 1fr)); gap: 10px; }

.color-field .color-input-wrapper { display: flex; gap: 8px; }
.color-field input[type="color"] { width: 40px; height: 36px; padding: 2px; border: 1px solid ${theme.colors.border}; border-radius: 6px; cursor: pointer; }
.color-field input[type="text"] { flex: 1; }

.chip-container { display: flex; flex-wrap: wrap; gap: 6px; }
.chip { padding: 6px 12px; background: ${theme.colors.textPrimary}06; border: 1px solid ${theme.colors.border}; border-radius: 16px; color: ${theme.colors.textSecondary}; font-family: inherit; font-size: 12px; cursor: pointer; transition: all 0.2s; }
.chip:hover { background: ${theme.colors.textPrimary}10; }
.chip.active { background: ${theme.colors.accent}30; border-color: ${theme.colors.accent}60; color: ${theme.colors.textPrimary}; }

.slider-field input[type="range"] { width: 100%; height: 6px; background: ${theme.colors.textPrimary}15; border-radius: 3px; -webkit-appearance: none; cursor: pointer; }
.slider-field input[type="range"]::-webkit-slider-thumb { -webkit-appearance: none; width: 16px; height: 16px; background: linear-gradient(135deg, ${theme.colors.accentGradientStart}, ${theme.colors.accentGradientEnd}); border-radius: 50%; cursor: pointer; }
.slider-value { color: ${theme.colors.accent}; font-weight: 600; }

.toggle-field { flex-direction: row; align-items: center; }
.toggle-label { display: flex; align-items: center; gap: 10px; cursor: pointer; text-transform: none; }
.toggle-label input { display: none; }
.toggle-switch { width: 40px; height: 22px; background: ${theme.colors.textPrimary}15; border-radius: 11px; position: relative; transition: all 0.3s; }
.toggle-switch::after { content: ''; position: absolute; width: 16px; height: 16px; background: ${theme.colors.textMuted}; border-radius: 50%; top: 3px; left: 3px; transition: all 0.3s; }
.toggle-label input:checked + .toggle-switch { background: linear-gradient(135deg, ${theme.colors.accentGradientStart}, ${theme.colors.accentGradientEnd}); }
.toggle-label input:checked + .toggle-switch::after { background: white; left: 21px; }

/* Preview */
.preview-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 16px; }
.preview-header h2 { font-size: 15px; font-weight: 600; }
.version-toggle { display: flex; border-radius: 6px; padding: 2px; }
.version-toggle button { padding: 5px 10px; background: none; border: none; border-radius: 4px; font-family: inherit; font-size: 11px; cursor: pointer; }
.provider-badge { display: inline-flex; align-items: center; gap: 6px; padding: 6px 12px; border: 1px solid; border-radius: 6px; font-size: 12px; margin-bottom: 16px; }
.prompt-preview { flex: 1; display: flex; flex-direction: column; gap: 10px; margin-bottom: 16px; }
.prompt-box { flex: 1; min-height: 180px; padding: 14px; border: 1px solid; border-radius: ${theme.borderRadius.md}; font-family: ${theme.fonts.mono}; font-size: 12px; line-height: 1.7; overflow-y: auto; word-wrap: break-word; }
.prompt-stats { display: flex; gap: 14px; font-size: 11px; }
.copy-btn { display: flex; align-items: center; justify-content: center; gap: 8px; padding: 12px 18px; border: none; border-radius: ${theme.borderRadius.md}; color: white; font-family: inherit; font-size: 14px; font-weight: 600; cursor: pointer; transition: all 0.2s; }
.copy-btn:hover { transform: translateY(-2px); }

/* Admin */
.admin-login { display: flex; align-items: center; justify-content: center; min-height: calc(100vh - 60px); padding: 24px; }
.login-card { width: 100%; max-width: 400px; padding: 40px; border: 1px solid; border-radius: ${theme.borderRadius.lg}; }
.login-card h2 { margin-bottom: 8px; }
.login-card p { margin-bottom: 24px; }
.login-card .field { margin-bottom: 16px; }

.admin-page { display: flex; flex-direction: column; min-height: calc(100vh - 60px); }
.admin-header { display: flex; align-items: center; justify-content: space-between; padding: 12px 24px; border-bottom: 1px solid; }
.admin-header-left { display: flex; align-items: center; gap: 10px; font-weight: 600; }
.admin-header-tabs { display: flex; gap: 8px; }
.admin-header-tabs button { display: flex; align-items: center; gap: 6px; padding: 8px 16px; background: none; border: none; border-bottom: 2px solid transparent; font-family: inherit; font-size: 14px; cursor: pointer; }
.admin-logout { padding: 8px 16px; border: 1px solid; border-radius: 6px; font-family: inherit; font-size: 13px; cursor: pointer; }

.stats-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(180px, 1fr)); gap: 20px; }
.stat-card { padding: 24px; border: 1px solid; border-radius: ${theme.borderRadius.md}; text-align: center; }

/* Page Builder */
.page-builder { flex: 1; display: flex; flex-direction: column; }
.pb-toolbar { display: flex; align-items: center; justify-content: space-between; padding: 12px 16px; border-bottom: 1px solid; gap: 16px; }
.pb-toolbar-left select { padding: 8px 12px; border: 1px solid; border-radius: 6px; font-family: inherit; font-size: 13px; }
.pb-toolbar-center { display: flex; gap: 4px; }
.pb-device-btn { padding: 8px; background: none; border: none; cursor: pointer; border-radius: 6px; }
.pb-device-btn:hover { background: ${theme.colors.textPrimary}10; }
.pb-toolbar-right { display: flex; gap: 8px; }
.pb-preview-btn, .pb-save-btn { display: flex; align-items: center; gap: 6px; padding: 8px 16px; border: none; border-radius: 6px; font-family: inherit; font-size: 13px; cursor: pointer; }
.pb-save-btn { color: white; }

.pb-main { flex: 1; display: grid; grid-template-columns: 280px 1fr 300px; overflow: hidden; }
@media (max-width: 1200px) { .pb-main { grid-template-columns: 240px 1fr; } .pb-sidebar-right { display: none; } }
@media (max-width: 900px) { .pb-main { grid-template-columns: 1fr; } .pb-sidebar-left { display: none; } }

.pb-sidebar-left, .pb-sidebar-right { border-right: 1px solid; overflow-y: auto; display: flex; flex-direction: column; }
.pb-sidebar-right { border-right: none; border-left: 1px solid; }

.pb-tabs { display: flex; border-bottom: 1px solid ${theme.colors.border}; }
.pb-tab { flex: 1; display: flex; align-items: center; justify-content: center; gap: 6px; padding: 12px 8px; background: none; border: none; border-bottom: 2px solid transparent; font-family: inherit; font-size: 12px; cursor: pointer; }
.pb-sidebar-content { flex: 1; padding: 16px; overflow-y: auto; }

.pb-pages-list h4, .pb-component-category h4 { font-size: 11px; font-weight: 600; text-transform: uppercase; letter-spacing: 1px; margin-bottom: 12px; }
.pb-page-item { display: flex; align-items: center; gap: 10px; padding: 10px 12px; border: 1px solid; border-radius: 8px; cursor: pointer; margin-bottom: 6px; }
.system-badge { font-size: 10px; padding: 2px 6px; border-radius: 4px; }

.pb-component-category { margin-bottom: 20px; }
.pb-component-grid { display: grid; grid-template-columns: repeat(2, 1fr); gap: 8px; }
.pb-component-btn { display: flex; flex-direction: column; align-items: center; gap: 6px; padding: 12px 8px; border: 1px solid; border-radius: 8px; font-family: inherit; font-size: 11px; cursor: pointer; transition: all 0.2s; }
.pb-component-btn:hover { border-color: ${theme.colors.accent}; }
.pb-component-btn .comp-icon { font-size: 20px; }

.pb-theme-editor h4 { font-size: 11px; font-weight: 600; text-transform: uppercase; letter-spacing: 1px; margin-bottom: 12px; }
.theme-presets { display: grid; gap: 8px; margin-bottom: 16px; }
.theme-preset-btn { display: flex; align-items: center; gap: 12px; padding: 10px 12px; border: 2px solid; border-radius: 8px; font-family: inherit; font-size: 13px; cursor: pointer; text-align: left; }
.preset-colors { display: flex; gap: 4px; }
.preset-colors span { width: 16px; height: 16px; border-radius: 4px; }

.pb-canvas-wrapper { overflow: auto; display: flex; justify-content: center; padding: 24px; }
.pb-canvas { width: 100%; max-width: 1200px; min-height: 100%; transition: max-width 0.3s; }
.pb-canvas-tablet { max-width: 768px; }
.pb-canvas-phone { max-width: 375px; }
.pb-canvas-item { position: relative; }
.pb-canvas-item.selected { z-index: 10; }
.pb-item-toolbar { position: absolute; top: -36px; left: 50%; transform: translateX(-50%); display: flex; gap: 4px; padding: 4px; border-radius: 6px; z-index: 20; }
.pb-item-toolbar button { padding: 6px; background: white; border: none; border-radius: 4px; cursor: pointer; color: ${theme.colors.bgPrimary}; }
.pb-item-toolbar button:hover { background: ${theme.colors.textPrimary}20; }
.pb-item-toolbar button:disabled { opacity: 0.3; cursor: not-allowed; }

.pb-empty-canvas { display: flex; flex-direction: column; align-items: center; justify-content: center; min-height: 400px; border: 2px dashed; border-radius: ${theme.borderRadius.lg}; text-align: center; gap: 12px; }
.pb-empty-canvas svg { width: 48px; height: 48px; opacity: 0.5; }

.pb-props-header { padding: 16px; border-bottom: 1px solid; }
.pb-props-header h3 { display: flex; align-items: center; gap: 8px; font-size: 14px; }
.pb-props-content { padding: 16px; display: flex; flex-direction: column; gap: 12px; }
.pb-no-selection { display: flex; flex-direction: column; align-items: center; justify-content: center; height: 100%; text-align: center; gap: 12px; padding: 32px; }
.pb-no-selection svg { width: 32px; height: 32px; opacity: 0.5; }
`;
}
