import React, { useState, useEffect, useCallback, createContext, useContext } from "react";

// ═══════════════════════════════════════════════════════════════════════════════
// PROMPT BUILDER - COMPLETE APPLICATION
// Multi-AI Local Web App with Admin Panel & User Guide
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
  {
    id: "dune_desert", name: "Dune Desert Hotel",
    config: { ...DEFAULT_CONFIG, scene: { title: "Dune Desert Hotel", category: "desert", description: "luxury desert hotel with brutalist architecture in Dune 2 style" }, environment: { weather: "clear", timeOfDay: "golden_hour", atmosphere: ["cinematic", "dystopian"] }, lighting: { type: "hard", source: ["sun"], temperature: "warm" }, style: { references: ["Dune 2 (2024)", "brutalist architecture"], colorPalette: "muted", look: ["photorealistic", "cinematic"] } },
  },
  {
    id: "cyberpunk_street", name: "Cyberpunk Street",
    config: { ...DEFAULT_CONFIG, scene: { title: "Cyberpunk Street", category: "city", description: "neon-lit cyberpunk street with holographic advertisements" }, environment: { weather: "fog", timeOfDay: "night", atmosphere: ["dystopian", "cinematic"] }, lighting: { type: "rim", source: ["neon", "street_lamps"], temperature: "cool" }, style: { references: ["Blade Runner 2049", "Ghost in the Shell"], colorPalette: "teal_orange", look: ["cinematic", "photorealistic"] } },
  },
  {
    id: "forest_fog", name: "Misty Forest",
    config: { ...DEFAULT_CONFIG, scene: { title: "Misty Forest", category: "forest", description: "ancient mystical forest with towering trees and morning mist" }, environment: { weather: "fog", timeOfDay: "sunrise", atmosphere: ["mystical"] }, lighting: { type: "soft", source: ["sun"], temperature: "cool" }, style: { references: ["Lord of the Rings", "Studio Ghibli"], colorPalette: "muted", look: ["cinematic"] } },
  },
  {
    id: "stranger_things", name: "Stranger Things City",
    config: { ...DEFAULT_CONFIG, scene: { title: "Stranger Things City", category: "city", description: "1980s American small town with mysterious atmosphere and vintage cars" }, environment: { weather: "overcast", timeOfDay: "blue_hour", atmosphere: ["tense", "mystical"] }, lighting: { type: "dramatic", source: ["street_lamps"], temperature: "cool" }, style: { references: ["Stranger Things", "1980s Americana"], colorPalette: "muted", look: ["cinematic", "analog_film"] } },
  },
  {
    id: "ultra_liberation", name: "Ultra Liberation Interior",
    config: { ...DEFAULT_CONFIG, scene: { title: "Ultra Liberation Interior", category: "interior", description: "minimalist luxury interior with dramatic lighting and sculptural furniture" }, environment: { weather: "clear", timeOfDay: "golden_hour", atmosphere: ["peaceful"] }, lighting: { type: "soft", source: ["sun", "studio"], temperature: "warm" }, style: { references: ["Ultra Liberation", "minimalist architecture"], colorPalette: "muted", look: ["photorealistic"] } },
  },
];

// AI Command Reference Data
const AI_COMMANDS = {
  midjourney: {
    name: "Midjourney",
    description: "Midjourney, yüksek kaliteli sanat eserleri ve fotogerçekçi görüntüler oluşturabilen güçlü bir AI görsel üreticidir.",
    commands: [
      { param: "--ar", name: "Aspect Ratio", description: "Görüntü en-boy oranını belirler. Kare, yatay veya dikey formatlar için kullanılır.", values: "1:1, 4:3, 3:2, 16:9, 21:9, 9:16, 2:3", default: "1:1", examples: ["--ar 16:9 (sinematik)", "--ar 9:16 (dikey/mobil)", "--ar 1:1 (kare/Instagram)"] },
      { param: "--stylize", name: "Stylize (s)", description: "Midjourney'nin kendi sanatsal yorumunu ne kadar uygulayacağını kontrol eder. Düşük değerler prompt'a daha sadık kalır, yüksek değerler daha sanatsal sonuçlar verir.", values: "0 - 1000", default: "100", examples: ["--s 0 (prompt'a sadık)", "--s 100 (dengeli)", "--s 500 (sanatsal)", "--s 1000 (çok stilize)"] },
      { param: "--weird", name: "Weird (w)", description: "Görüntüye beklenmedik, sıradışı ve deneysel öğeler ekler. Yaratıcı ve alışılmadık sonuçlar için kullanılır.", values: "0 - 3000", default: "0", examples: ["--w 0 (normal)", "--w 250 (hafif garip)", "--w 1000 (oldukça garip)", "--w 3000 (maksimum kaos)"] },
      { param: "--chaos", name: "Chaos (c)", description: "Sonuçlar arasındaki çeşitliliği kontrol eder. Yüksek değerler daha farklı ve beklenmedik varyasyonlar üretir.", values: "0 - 100", default: "0", examples: ["--c 0 (tutarlı)", "--c 25 (orta çeşitlilik)", "--c 50 (yüksek çeşitlilik)", "--c 100 (maksimum)"] },
      { param: "--quality", name: "Quality (q)", description: "Render kalitesi ve detay seviyesini belirler. Yüksek kalite daha fazla GPU süresi kullanır.", values: "0.25, 0.5, 1", default: "1", examples: ["--q 0.25 (hızlı draft)", "--q 0.5 (orta)", "--q 1 (tam kalite)"] },
      { param: "--stop", name: "Stop", description: "Görüntü oluşturma işlemini belirtilen yüzdede durdurur. Daha bulanık veya soyut sonuçlar için kullanılabilir.", values: "10 - 100", default: "100", examples: ["--stop 50 (yarım render)", "--stop 80 (hafif yumuşak)", "--stop 100 (tam)"] },
      { param: "--seed", name: "Seed", description: "Aynı seed değeri benzer sonuçlar üretir. Tutarlılık ve varyasyon kontrolü için kullanılır.", values: "0 - 4294967295", default: "Rastgele", examples: ["--seed 12345 (tekrarlanabilir sonuç)"] },
      { param: "--tile", name: "Tile", description: "Tekrarlanabilir desen görüntüleri oluşturur. Duvar kağıtları, tekstiller için ideal.", values: "Parametre yok", default: "-", examples: ["--tile (kesintisiz desen oluşturur)"] },
      { param: "--no", name: "Negative Prompt", description: "Görüntüden çıkarılmasını istediğiniz öğeleri belirtir.", values: "Metin", default: "-", examples: ["--no people, cars, text", "--no blur, watermark"] },
      { param: "--v", name: "Version", description: "Kullanılacak Midjourney model versiyonunu belirtir.", values: "5, 5.1, 5.2, 6, 6.1, 7", default: "7", examples: ["--v 6 (v6 modeli)", "--v 7 (en yeni)"] },
      { param: "--style", name: "Style", description: "Önceden tanımlanmış stil presetlerini uygular.", values: "raw, cute, scenic, expressive", default: "-", examples: ["--style raw (ham, işlenmemiş)"] },
      { param: "--cref", name: "Character Reference", description: "Karakter tutarlılığı için referans görüntü URL'si.", values: "URL", default: "-", examples: ["--cref [url] (karakter referansı)"] },
      { param: "--sref", name: "Style Reference", description: "Stil tutarlılığı için referans görüntü URL'si.", values: "URL", default: "-", examples: ["--sref [url] (stil referansı)"] },
    ]
  },
  gemini: {
    name: "Google Gemini (Imagen)",
    description: "Google'ın multimodal AI modeli. Metin tabanlı açıklayıcı prompt'larla en iyi sonuçları verir.",
    commands: [
      { param: "Açıklayıcı Dil", name: "Descriptive Language", description: "Gemini, detaylı ve açıklayıcı cümlelerle daha iyi sonuçlar üretir. Kısa keyword'ler yerine tam cümleler kullanın.", values: "Metin", default: "-", examples: ["Generate a photorealistic image of...", "Create a detailed illustration showing..."] },
      { param: "Stil Belirtme", name: "Style Specification", description: "Görüntü stilini açıkça belirtin: fotoğraf, illüstrasyon, dijital sanat, vb.", values: "Metin", default: "-", examples: ["in the style of oil painting", "as a digital art concept"] },
      { param: "Kompozisyon", name: "Composition", description: "Kamera açısı, ışık ve kompozisyon detaylarını ekleyin.", values: "Metin", default: "-", examples: ["with dramatic lighting from the left", "shot from a low angle"] },
      { param: "Ortam Detayları", name: "Environment Details", description: "Sahne ve çevre detaylarını açıkça tanımlayın.", values: "Metin", default: "-", examples: ["set in a futuristic city at night", "in a misty forest during sunrise"] },
      { param: "Kalite Anahtar Kelimeleri", name: "Quality Keywords", description: "Görüntü kalitesini artırmak için anahtar kelimeler ekleyin.", values: "Metin", default: "-", examples: ["highly detailed", "8K resolution", "professional photography"] },
    ]
  },
  kling: {
    name: "Kling AI",
    description: "Video ve hareketli içerik üretimi için optimize edilmiş AI platformu. Sinematik sahneler ve kısa videolar oluşturabilir.",
    commands: [
      { param: "Shot Type", name: "Çekim Tipi", description: "Video mu yoksa statik görüntü mü üretileceğini belirler.", values: "image, video", default: "image", examples: ["image (statik)", "video (hareketli)"] },
      { param: "Duration", name: "Video Süresi", description: "Video modunda sahnenin uzunluğunu belirler.", values: "2s, 5s, 10s", default: "5s", examples: ["2s (kısa klip)", "5s (standart)", "10s (uzun sahne)"] },
      { param: "Motion Level", name: "Hareket Yoğunluğu", description: "Sahnedeki hareket miktarını kontrol eder.", values: "low, medium, high", default: "medium", examples: ["low (sakin sahne)", "medium (dengeli)", "high (dinamik aksiyon)"] },
      { param: "Camera Motion", name: "Kamera Hareketi", description: "Kameranın sahnede nasıl hareket edeceğini belirler.", values: "static, pan, zoom, orbit, tracking", default: "static", examples: ["pan (yatay kayma)", "zoom (yakınlaşma)", "orbit (dönerek çekim)"] },
      { param: "Aspect Ratio", name: "En-Boy Oranı", description: "Video çerçeve oranını belirler.", values: "16:9, 9:16, 1:1, 4:3", default: "16:9", examples: ["16:9 (sinematik)", "9:16 (TikTok/Reels)", "1:1 (kare)"] },
      { param: "Style", name: "Görsel Stil", description: "Videonun genel görsel estetiğini belirler.", values: "cinematic, realistic, anime, artistic", default: "cinematic", examples: ["cinematic (film kalitesi)", "realistic (gerçekçi)", "anime (anime stili)"] },
    ]
  },
  nano_banana: {
    name: "Nano Banana",
    description: "Hızlı ve erişilebilir görüntü üretimi için tasarlanmış AI aracı. Basit ve etkili prompt yapısı kullanır.",
    commands: [
      { param: "Subject", name: "Ana Konu", description: "Görüntünün ana konusunu açıkça belirtin.", values: "Metin", default: "-", examples: ["a majestic lion", "a futuristic city"] },
      { param: "Style", name: "Stil", description: "İstenen görsel stili belirtin.", values: "Metin", default: "-", examples: ["digital art", "watercolor", "3D render"] },
      { param: "Mood", name: "Atmosfer", description: "Görüntünün duygusal tonunu belirleyin.", values: "Metin", default: "-", examples: ["dramatic", "peaceful", "mysterious"] },
      { param: "Quality", name: "Kalite", description: "Çıktı kalitesini etkileyen anahtar kelimeler.", values: "Metin", default: "-", examples: ["high quality", "detailed", "4K"] },
      { param: "Lighting", name: "Aydınlatma", description: "Işık koşullarını tanımlayın.", values: "Metin", default: "-", examples: ["golden hour lighting", "neon lights", "soft diffused light"] },
    ]
  },
  generic: {
    name: "Genel Prompt Yapısı",
    description: "Tüm AI görsel üreticileri için geçerli olan temel prompt yazım kuralları.",
    commands: [
      { param: "Konu", name: "Subject First", description: "Prompt'un başında ana konuyu belirtin.", values: "Metin", default: "-", examples: ["A red sports car...", "An elderly man..."] },
      { param: "Eylem/Poz", name: "Action/Pose", description: "Konunun ne yaptığını veya pozunu açıklayın.", values: "Metin", default: "-", examples: ["...driving through the desert", "...sitting on a bench"] },
      { param: "Ortam", name: "Environment", description: "Sahnenin geçtiği yeri tanımlayın.", values: "Metin", default: "-", examples: ["...in a cyberpunk city", "...in a misty forest"] },
      { param: "Aydınlatma", name: "Lighting", description: "Işık koşullarını belirtin.", values: "Metin", default: "-", examples: ["...with dramatic backlighting", "...during golden hour"] },
      { param: "Stil", name: "Style", description: "Görsel stili ve referansları ekleyin.", values: "Metin", default: "-", examples: ["...in the style of Blade Runner", "...photorealistic, cinematic"] },
      { param: "Kalite", name: "Quality Boosters", description: "Kaliteyi artıran anahtar kelimeler.", values: "Metin", default: "-", examples: ["highly detailed, 8K, professional"] },
      { param: "Negatif", name: "Negative Terms", description: "İstenmeyen öğeleri hariç tutun.", values: "Metin", default: "-", examples: ["no blur, no watermark, no text"] },
    ]
  }
};

// ─────────────────────────────────────────────────────────────────────────────
// CONTEXT & STATE MANAGEMENT
// ─────────────────────────────────────────────────────────────────────────────

const AppContext = createContext(null);

function useApp() {
  const context = useContext(AppContext);
  if (!context) throw new Error("useApp must be used within AppProvider");
  return context;
}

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
      if (config.environment.weather && config.environment.weather !== "clear") {
        envParts.push(`${config.environment.weather.replace("_", " ")} weather`);
      }
      if (config.environment.timeOfDay) envParts.push(config.environment.timeOfDay.replace(/_/g, " "));
      if (config.environment.atmosphere?.length > 0) {
        envParts.push(`${config.environment.atmosphere.join(" and ")} atmosphere`);
      }
      if (envParts.length > 0) parts.push(envParts.join(", "));
    }

    if (config.lighting) {
      const lightParts = [];
      if (config.lighting.type) lightParts.push(`${config.lighting.type} lighting`);
      if (config.lighting.source?.length > 0) {
        lightParts.push(`lit by ${config.lighting.source.join(" and ").replace(/_/g, " ")}`);
      }
      if (config.lighting.temperature) lightParts.push(`${config.lighting.temperature} color temperature`);
      if (lightParts.length > 0) parts.push(lightParts.join(", "));
    }

    if (config.camera) {
      const camParts = [];
      if (config.camera.angle) camParts.push(`${config.camera.angle.replace(/_/g, " ")} shot`);
      if (config.camera.lensMm) camParts.push(`${config.camera.lensMm}mm lens`);
      if (config.camera.composition) camParts.push(config.camera.composition.replace(/_/g, " "));
      if (camParts.length > 0) parts.push(camParts.join(", "));
    }

    if (config.subjects?.vehicles?.length > 0) {
      config.subjects.vehicles.forEach((v) => {
        const vParts = [];
        if (v.count && v.count > 1) vParts.push(v.count);
        if (v.model) vParts.push(v.model);
        else if (v.type) vParts.push(v.type.replace(/_/g, " "));
        if (v.position) vParts.push(v.position);
        if (vParts.length > 0) parts.push(vParts.join(" "));
      });
    }

    if (config.subjects?.people?.enabled) {
      const peopleParts = [];
      if (config.subjects.people.style) peopleParts.push(config.subjects.people.style);
      if (config.subjects.people.pose) peopleParts.push(config.subjects.people.pose);
      if (peopleParts.length > 0) parts.push(peopleParts.join(", "));
    }

    if (config.subjects?.extraObjects?.length > 0) {
      parts.push(config.subjects.extraObjects.join(", "));
    }
  }

  if (config.style) {
    const styleParts = [];
    if (config.style.references?.length > 0) {
      styleParts.push(`in the style of ${config.style.references.join(", ")}`);
    }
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
    if (mj.quality !== undefined && mj.quality !== 1) prompt += ` --quality ${mj.quality}`;
    if (mj.stop !== undefined && mj.stop !== 100) prompt += ` --stop ${mj.stop}`;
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
  Copy: () => <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>,
  Save: () => <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z"/><polyline points="17 21 17 13 7 13 7 21"/><polyline points="7 3 7 8 15 8"/></svg>,
  Trash: () => <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>,
  Plus: () => <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>,
  Home: () => <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></svg>,
  Wand: () => <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M15 4V2"/><path d="M15 16v-2"/><path d="M8 9h2"/><path d="M20 9h2"/><path d="M17.8 11.8L19 13"/><path d="M15 9h0"/><path d="M17.8 6.2L19 5"/><path d="M3 21l9-9"/><path d="M12.2 6.2L11 5"/></svg>,
  Book: () => <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/></svg>,
  Settings: () => <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg>,
  Download: () => <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>,
  Upload: () => <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/></svg>,
  Info: () => <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="10"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/></svg>,
  Check: () => <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="20 6 9 17 4 12"/></svg>,
  Menu: () => <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="18" x2="21" y2="18"/></svg>,
  X: () => <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>,
  ArrowLeft: () => <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="19" y1="12" x2="5" y2="12"/><polyline points="12 19 5 12 12 5"/></svg>,
};

// ─────────────────────────────────────────────────────────────────────────────
// COMMON COMPONENTS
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

function TextInput({ label, value, onChange, placeholder, multiline = false }) {
  return (
    <div className="field">
      {label && <label>{label}</label>}
      {multiline ? (
        <textarea value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} rows={3} />
      ) : (
        <input type="text" value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} />
      )}
    </div>
  );
}

function Slider({ label, value, onChange, min, max, step = 1 }) {
  return (
    <div className="field slider-field">
      <label>{label}: <span className="slider-value">{value}</span></label>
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

// ─────────────────────────────────────────────────────────────────────────────
// NAVIGATION
// ─────────────────────────────────────────────────────────────────────────────

function Navigation({ currentPage, setCurrentPage }) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navItems = [
    { id: "home", label: "Ana Sayfa", icon: <Icons.Home /> },
    { id: "builder", label: "Builder", icon: <Icons.Wand /> },
    { id: "guide", label: "Kılavuz", icon: <Icons.Book /> },
    { id: "admin", label: "Admin", icon: <Icons.Settings /> },
  ];

  return (
    <nav className="nav">
      <div className="nav-brand" onClick={() => setCurrentPage("home")}>
        <div className="nav-logo">P</div>
        <span className="nav-title">Prompt Builder</span>
      </div>

      <div className={`nav-links ${mobileMenuOpen ? "open" : ""}`}>
        {navItems.map((item) => (
          <button
            key={item.id}
            className={`nav-link ${currentPage === item.id ? "active" : ""}`}
            onClick={() => { setCurrentPage(item.id); setMobileMenuOpen(false); }}
          >
            {item.icon}
            <span>{item.label}</span>
          </button>
        ))}
      </div>

      <button className="nav-mobile-toggle" onClick={() => setMobileMenuOpen(!mobileMenuOpen)}>
        {mobileMenuOpen ? <Icons.X /> : <Icons.Menu />}
      </button>
    </nav>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// LANDING PAGE
// ─────────────────────────────────────────────────────────────────────────────

function LandingPage({ setCurrentPage }) {
  return (
    <div className="landing-page">
      <div className="landing-hero">
        <div className="landing-badge">✨ Multi-AI Prompt Builder</div>
        <h1 className="landing-title">
          Profesyonel AI Görsel<br />
          <span className="gradient-text">Prompt'larını Oluştur</span>
        </h1>
        <p className="landing-subtitle">
          Midjourney, Gemini, Kling AI ve daha fazlası için sahne tabanlı, menü destekli prompt oluşturma aracı.
          Her detayı kontrol et, mükemmel sonuçlar elde et.
        </p>
        <div className="landing-buttons">
          <button className="btn-primary" onClick={() => setCurrentPage("builder")}>
            <Icons.Wand /> Builder'ı Başlat
          </button>
          <button className="btn-secondary" onClick={() => setCurrentPage("guide")}>
            <Icons.Book /> Kılavuzu İncele
          </button>
        </div>
      </div>

      <div className="landing-features">
        <div className="feature-card">
          <div className="feature-icon">🎬</div>
          <h3>Sahne Bazlı Yapı</h3>
          <p>Sahne, çevre, ışık, kamera ve stil bileşenlerini ayrı ayrı kontrol edin.</p>
        </div>
        <div className="feature-card">
          <div className="feature-icon">🔄</div>
          <h3>Çoklu Provider</h3>
          <p>Midjourney, Gemini, Kling AI için otomatik format dönüşümü.</p>
        </div>
        <div className="feature-card">
          <div className="feature-icon">💾</div>
          <h3>Template Sistemi</h3>
          <p>Sahnelerinizi kaydedin, yeniden kullanın ve paylaşın.</p>
        </div>
        <div className="feature-card">
          <div className="feature-icon">📖</div>
          <h3>Kapsamlı Kılavuz</h3>
          <p>Her AI parametresinin detaylı açıklaması ve değer aralıkları.</p>
        </div>
      </div>

      <div className="landing-providers">
        <p className="providers-label">Desteklenen Platformlar</p>
        <div className="providers-list">
          {PROVIDERS.map((p) => (
            <div key={p.id} className="provider-badge-landing">
              <span>{p.icon}</span>
              <span>{p.name}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// GUIDE PAGE
// ─────────────────────────────────────────────────────────────────────────────

function GuidePage() {
  const [selectedProvider, setSelectedProvider] = useState("midjourney");
  const providerData = AI_COMMANDS[selectedProvider];

  return (
    <div className="guide-page">
      <div className="guide-header">
        <h1>AI Prompt Kılavuzu</h1>
        <p>Her platformun komutlarını, parametrelerini ve değer aralıklarını öğrenin.</p>
      </div>

      <div className="guide-tabs">
        {Object.keys(AI_COMMANDS).map((key) => (
          <button
            key={key}
            className={`guide-tab ${selectedProvider === key ? "active" : ""}`}
            onClick={() => setSelectedProvider(key)}
          >
            <span className="tab-icon">{PROVIDERS.find(p => p.id === key)?.icon || "○"}</span>
            <span>{AI_COMMANDS[key].name}</span>
          </button>
        ))}
      </div>

      <div className="guide-content">
        <div className="guide-intro">
          <h2>{providerData.name}</h2>
          <p>{providerData.description}</p>
        </div>

        <div className="commands-grid">
          {providerData.commands.map((cmd, index) => (
            <div key={index} className="command-card">
              <div className="command-header">
                <code className="command-param">{cmd.param}</code>
                <span className="command-name">{cmd.name}</span>
              </div>
              <p className="command-description">{cmd.description}</p>
              
              <div className="command-details">
                <div className="command-row">
                  <span className="command-label">Değer Aralığı:</span>
                  <span className="command-value">{cmd.values}</span>
                </div>
                <div className="command-row">
                  <span className="command-label">Varsayılan:</span>
                  <span className="command-value">{cmd.default}</span>
                </div>
              </div>

              {cmd.examples && cmd.examples.length > 0 && (
                <div className="command-examples">
                  <span className="command-label">Örnekler:</span>
                  <div className="examples-list">
                    {cmd.examples.map((ex, i) => (
                      <code key={i} className="example-code">{ex}</code>
                    ))}
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      <div className="guide-tips">
        <h3>💡 Genel İpuçları</h3>
        <div className="tips-grid">
          <div className="tip-card">
            <h4>Spesifik Olun</h4>
            <p>Ne kadar detaylı olursanız, sonuçlar o kadar istediğiniz gibi olur. "Güzel bir ev" yerine "Minimalist beyaz villa, cam duvarlar, havuz, gün batımı ışığı" yazın.</p>
          </div>
          <div className="tip-card">
            <h4>Stil Referansları Kullanın</h4>
            <p>Film, oyun veya sanatçı referansları eklemek sonuçları dramatik şekilde iyileştirir. "Blade Runner tarzı", "Wes Anderson estetiği" gibi.</p>
          </div>
          <div className="tip-card">
            <h4>Negatif Prompt'ları Unutmayın</h4>
            <p>İstemediğiniz öğeleri belirtmek, istediğiniz sonuca ulaşmak kadar önemlidir. "blur, distortion, low quality" gibi.</p>
          </div>
          <div className="tip-card">
            <h4>Parametrelerle Deney Yapın</h4>
            <p>Stylize, weird gibi parametreler sonucu dramatik şekilde değiştirebilir. Farklı değerlerle denemeler yapın.</p>
          </div>
        </div>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// BUILDER PAGE
// ─────────────────────────────────────────────────────────────────────────────

function BuilderPage() {
  const [config, setConfig] = useState(DEFAULT_CONFIG);
  const [openPanels, setOpenPanels] = useState(["scene", "environment", "lighting"]);
  const [templates, setTemplates] = useState([]);
  const [newTemplateName, setNewTemplateName] = useState("");
  const [copied, setCopied] = useState(false);
  const [promptVersion, setPromptVersion] = useState("long");

  useEffect(() => {
    try {
      const saved = localStorage.getItem("promptBuilderTemplates");
      if (saved) setTemplates(JSON.parse(saved));
    } catch (e) {}
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem("promptBuilderTemplates", JSON.stringify(templates));
    } catch (e) {}
  }, [templates]);

  const togglePanel = (panel) => {
    setOpenPanels((prev) => prev.includes(panel) ? prev.filter((p) => p !== panel) : [...prev, panel]);
  };

  const updateConfig = useCallback((path, value) => {
    setConfig((prev) => {
      const newConfig = JSON.parse(JSON.stringify(prev));
      const keys = path.split(".");
      let current = newConfig;
      for (let i = 0; i < keys.length - 1; i++) current = current[keys[i]];
      current[keys[keys.length - 1]] = value;
      return newConfig;
    });
  }, []);

  const saveTemplate = () => {
    if (!newTemplateName.trim()) return;
    setTemplates((prev) => [...prev, { id: `custom_${Date.now()}`, name: newTemplateName, config: JSON.parse(JSON.stringify(config)) }]);
    setNewTemplateName("");
  };

  const loadTemplate = (template) => setConfig({ ...template.config, provider: config.provider });
  const deleteTemplate = (id) => setTemplates((prev) => prev.filter((t) => t.id !== id));

  const copyPrompt = async () => {
    const prompt = buildPrompt(config, promptVersion === "short");
    try {
      await navigator.clipboard.writeText(prompt);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (e) {}
  };

  const exportConfig = () => {
    const dataStr = JSON.stringify(config, null, 2);
    const dataUri = "data:application/json;charset=utf-8," + encodeURIComponent(dataStr);
    const link = document.createElement("a");
    link.setAttribute("href", dataUri);
    link.setAttribute("download", "prompt-config.json");
    link.click();
  };

  const importConfig = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const imported = JSON.parse(event.target?.result);
        setConfig({ ...DEFAULT_CONFIG, ...imported });
      } catch (err) {}
    };
    reader.readAsText(file);
  };

  const addVehicle = () => updateConfig("subjects.vehicles", [...config.subjects.vehicles, { type: "classic_car", model: "", count: 1, position: "" }]);
  const removeVehicle = (index) => updateConfig("subjects.vehicles", config.subjects.vehicles.filter((_, i) => i !== index));
  const updateVehicle = (index, field, value) => {
    const newVehicles = [...config.subjects.vehicles];
    newVehicles[index] = { ...newVehicles[index], [field]: value };
    updateConfig("subjects.vehicles", newVehicles);
  };

  const addTag = (path, value, current) => {
    if (value && !current.includes(value)) updateConfig(path, [...current, value]);
  };
  const removeTag = (path, value, current) => updateConfig(path, current.filter((v) => v !== value));

  const prompt = buildPrompt(config, promptVersion === "short");
  const selectedProvider = PROVIDERS.find((p) => p.id === config.provider);

  return (
    <div className="builder-page">
      {/* LEFT SIDEBAR */}
      <aside className="builder-sidebar-left">
        <div className="section-title">AI Provider</div>
        <div className="provider-selector">
          {PROVIDERS.map((provider) => (
            <button key={provider.id} className={`provider-btn ${config.provider === provider.id ? "active" : ""}`} onClick={() => updateConfig("provider", provider.id)}>
              <span className="icon">{provider.icon}</span>
              <span>{provider.name}</span>
            </button>
          ))}
        </div>

        <div className="section-title" style={{ marginTop: 20 }}>Hızlı Presetler</div>
        <div className="template-list">
          {PRESET_TEMPLATES.map((template) => (
            <div key={template.id} className="template-item" onClick={() => loadTemplate(template)}>
              <span className="name">{template.name}</span>
            </div>
          ))}
        </div>

        {templates.length > 0 && (
          <>
            <div className="section-title" style={{ marginTop: 16 }}>Şablonlarım</div>
            <div className="template-list">
              {templates.map((template) => (
                <div key={template.id} className="template-item">
                  <span className="name" onClick={() => loadTemplate(template)}>{template.name}</span>
                  <button className="delete-btn" onClick={(e) => { e.stopPropagation(); deleteTemplate(template.id); }}><Icons.Trash /></button>
                </div>
              ))}
            </div>
          </>
        )}

        <div className="save-template">
          <input type="text" placeholder="Şablon adı..." value={newTemplateName} onChange={(e) => setNewTemplateName(e.target.value)} onKeyDown={(e) => e.key === "Enter" && saveTemplate()} />
          <button onClick={saveTemplate}><Icons.Save /></button>
        </div>

        <div className="import-export">
          <button className="ie-btn" onClick={exportConfig}><Icons.Download /> Export</button>
          <label className="ie-btn">
            <Icons.Upload /> Import
            <input type="file" accept=".json" onChange={importConfig} style={{ display: "none" }} />
          </label>
        </div>
      </aside>

      {/* MAIN CONTENT */}
      <main className="builder-main">
        <div className="panels-grid">
          {/* Scene Panel */}
          <AccordionPanel title="Scene / Concept" icon="🎬" isOpen={openPanels.includes("scene")} onToggle={() => togglePanel("scene")}>
            <TextInput label="Sahne Başlığı" value={config.scene.title} onChange={(v) => updateConfig("scene.title", v)} placeholder="örn: Dune Desert Hotel" />
            <Select label="Kategori" value={config.scene.category} onChange={(v) => updateConfig("scene.category", v)} options={[
              { value: "desert", label: "Çöl" }, { value: "city", label: "Şehir" }, { value: "forest", label: "Orman" },
              { value: "interior", label: "İç Mekan" }, { value: "exterior", label: "Dış Mekan" }, { value: "space", label: "Uzay" },
              { value: "ocean", label: "Okyanus" }, { value: "mountain", label: "Dağ" }, { value: "other", label: "Diğer" },
            ]} />
            <TextInput label="Açıklama" value={config.scene.description} onChange={(v) => updateConfig("scene.description", v)} placeholder="Sahnenizi detaylı açıklayın..." multiline />
          </AccordionPanel>

          {/* Environment Panel */}
          <AccordionPanel title="Environment" icon="🌍" isOpen={openPanels.includes("environment")} onToggle={() => togglePanel("environment")}>
            <div className="field-row">
              <Select label="Hava Durumu" value={config.environment.weather} onChange={(v) => updateConfig("environment.weather", v)} options={[
                { value: "clear", label: "Açık" }, { value: "overcast", label: "Bulutlu" }, { value: "storm", label: "Fırtına" },
                { value: "fog", label: "Sisli" }, { value: "sandstorm", label: "Kum Fırtınası" }, { value: "rain", label: "Yağmur" }, { value: "snow", label: "Kar" },
              ]} />
              <Select label="Günün Saati" value={config.environment.timeOfDay} onChange={(v) => updateConfig("environment.timeOfDay", v)} options={[
                { value: "sunrise", label: "Gün Doğumu" }, { value: "golden_hour", label: "Altın Saat" }, { value: "noon", label: "Öğle" },
                { value: "blue_hour", label: "Mavi Saat" }, { value: "sunset", label: "Gün Batımı" }, { value: "night", label: "Gece" },
              ]} />
            </div>
            <MultiSelect label="Atmosfer" values={config.environment.atmosphere} onChange={(v) => updateConfig("environment.atmosphere", v)} options={[
              { value: "cinematic", label: "Sinematik" }, { value: "dystopian", label: "Distopik" }, { value: "utopian", label: "Ütopik" },
              { value: "mystical", label: "Mistik" }, { value: "romantic", label: "Romantik" }, { value: "dramatic", label: "Dramatik" },
              { value: "peaceful", label: "Huzurlu" }, { value: "tense", label: "Gergin" },
            ]} />
          </AccordionPanel>

          {/* Lighting Panel */}
          <AccordionPanel title="Lighting" icon="💡" isOpen={openPanels.includes("lighting")} onToggle={() => togglePanel("lighting")}>
            <div className="field-row">
              <Select label="Işık Tipi" value={config.lighting.type} onChange={(v) => updateConfig("lighting.type", v)} options={[
                { value: "soft", label: "Yumuşak" }, { value: "hard", label: "Sert" }, { value: "backlit", label: "Arka Aydınlatma" },
                { value: "rim", label: "Kenar Işığı" }, { value: "ambient", label: "Ortam" }, { value: "dramatic", label: "Dramatik" },
              ]} />
              <Select label="Sıcaklık" value={config.lighting.temperature} onChange={(v) => updateConfig("lighting.temperature", v)} options={[
                { value: "warm", label: "Sıcak" }, { value: "neutral", label: "Nötr" }, { value: "cool", label: "Soğuk" },
              ]} />
            </div>
            <MultiSelect label="Işık Kaynağı" values={config.lighting.source} onChange={(v) => updateConfig("lighting.source", v)} options={[
              { value: "sun", label: "Güneş" }, { value: "moon", label: "Ay" }, { value: "neon", label: "Neon" },
              { value: "street_lamps", label: "Sokak Lambası" }, { value: "candles", label: "Mum" }, { value: "fire", label: "Ateş" }, { value: "studio", label: "Stüdyo" },
            ]} />
          </AccordionPanel>

          {/* Camera Panel */}
          <AccordionPanel title="Camera & Composition" icon="📷" isOpen={openPanels.includes("camera")} onToggle={() => togglePanel("camera")}>
            <div className="field-row">
              <Select label="Kamera Açısı" value={config.camera.angle} onChange={(v) => updateConfig("camera.angle", v)} options={[
                { value: "eye_level", label: "Göz Hizası" }, { value: "low_angle", label: "Alçak Açı" }, { value: "high_angle", label: "Yüksek Açı" },
                { value: "bird_view", label: "Kuş Bakışı" }, { value: "worms_eye", label: "Solucan Bakışı" }, { value: "dutch_angle", label: "Hollanda Açısı" },
              ]} />
              <Select label="Lens (mm)" value={config.camera.lensMm} onChange={(v) => updateConfig("camera.lensMm", Number(v))} options={[
                { value: 14, label: "14mm (Ultra Geniş)" }, { value: 24, label: "24mm (Geniş)" }, { value: 28, label: "28mm" },
                { value: 35, label: "35mm (Standart)" }, { value: 50, label: "50mm (Normal)" }, { value: 85, label: "85mm (Portre)" },
                { value: 135, label: "135mm (Tele)" }, { value: 200, label: "200mm (Uzun Tele)" },
              ]} />
            </div>
            <div className="field-row">
              <Select label="En-Boy Oranı" value={config.camera.aspectRatio} onChange={(v) => updateConfig("camera.aspectRatio", v)} options={[
                { value: "1:1", label: "1:1 (Kare)" }, { value: "4:3", label: "4:3" }, { value: "3:2", label: "3:2" },
                { value: "16:9", label: "16:9 (Geniş Ekran)" }, { value: "21:9", label: "21:9 (Sinematik)" }, { value: "9:16", label: "9:16 (Dikey)" }, { value: "2:3", label: "2:3 (Portre)" },
              ]} />
              <Select label="Kompozisyon" value={config.camera.composition} onChange={(v) => updateConfig("camera.composition", v)} options={[
                { value: "rule_of_thirds", label: "Üçler Kuralı" }, { value: "golden_ratio", label: "Altın Oran" },
                { value: "centered", label: "Merkezli" }, { value: "symmetrical", label: "Simetrik" }, { value: "leading_lines", label: "Yönlendirici Çizgiler" },
              ]} />
            </div>
          </AccordionPanel>

          {/* Subjects Panel */}
          <AccordionPanel title="Subjects & Objects" icon="🚗" isOpen={openPanels.includes("subjects")} onToggle={() => togglePanel("subjects")}>
            <div className="field">
              <label>Araçlar</label>
              {config.subjects.vehicles.map((vehicle, index) => (
                <div key={index} className="vehicle-card">
                  <div className="vehicle-header">
                    <span>Araç {index + 1}</span>
                    <button onClick={() => removeVehicle(index)}><Icons.Trash /></button>
                  </div>
                  <div className="field-row">
                    <Select value={vehicle.type} onChange={(v) => updateVehicle(index, "type", v)} options={[
                      { value: "classic_car", label: "Klasik Araba" }, { value: "supercar", label: "Süper Araba" }, { value: "suv", label: "SUV" },
                      { value: "motorcycle", label: "Motosiklet" }, { value: "truck", label: "Kamyon" }, { value: "bicycle", label: "Bisiklet" },
                      { value: "horse", label: "At" }, { value: "spaceship", label: "Uzay Gemisi" },
                    ]} />
                    <TextInput value={vehicle.model} onChange={(v) => updateVehicle(index, "model", v)} placeholder="Model (opsiyonel)" />
                  </div>
                  <TextInput value={vehicle.position} onChange={(v) => updateVehicle(index, "position", v)} placeholder="Pozisyon (örn: otelin önünde)" />
                </div>
              ))}
              <button className="add-btn" onClick={addVehicle}><Icons.Plus /> Araç Ekle</button>
            </div>
            <Toggle label="İnsan Ekle" checked={config.subjects.people.enabled} onChange={(v) => updateConfig("subjects.people.enabled", v)} />
            {config.subjects.people.enabled && (
              <div className="field-row">
                <Select label="İnsan Stili" value={config.subjects.people.style} onChange={(v) => updateConfig("subjects.people.style", v)} options={[
                  { value: "", label: "Seçin..." }, { value: "fashion model", label: "Moda Modeli" }, { value: "explorer", label: "Kaşif" },
                  { value: "worker", label: "İşçi" }, { value: "crowd", label: "Kalabalık" }, { value: "silhouette", label: "Siluet" },
                ]} />
                <Select label="Poz / Kadraj" value={config.subjects.people.pose} onChange={(v) => updateConfig("subjects.people.pose", v)} options={[
                  { value: "", label: "Seçin..." }, { value: "close-up portrait", label: "Yakın Çekim" }, { value: "full-body shot", label: "Tam Boy" },
                  { value: "tiny in distance", label: "Uzakta Küçük" }, { value: "from behind", label: "Arkadan" }, { value: "walking", label: "Yürüyen" },
                ]} />
              </div>
            )}
            <div className="field">
              <label>Ekstra Objeler</label>
              <div className="tags-container">
                {config.subjects.extraObjects.map((obj) => (
                  <span key={obj} className="tag">{obj}<button onClick={() => removeTag("subjects.extraObjects", obj, config.subjects.extraObjects)}>×</button></span>
                ))}
              </div>
              <div className="tag-input">
                <input type="text" placeholder="Obje ekle..." onKeyDown={(e) => { if (e.key === "Enter" && e.target.value) { addTag("subjects.extraObjects", e.target.value, config.subjects.extraObjects); e.target.value = ""; } }} />
              </div>
            </div>
          </AccordionPanel>

          {/* Style Panel */}
          <AccordionPanel title="Style & References" icon="🎨" isOpen={openPanels.includes("style")} onToggle={() => togglePanel("style")}>
            <div className="field">
              <label>Stil Referansları</label>
              <div className="tags-container">
                {config.style.references.map((ref) => (
                  <span key={ref} className="tag">{ref}<button onClick={() => removeTag("style.references", ref, config.style.references)}>×</button></span>
                ))}
              </div>
              <div className="tag-input">
                <input type="text" placeholder="Referans ekle..." onKeyDown={(e) => { if (e.key === "Enter" && e.target.value) { addTag("style.references", e.target.value, config.style.references); e.target.value = ""; } }} />
              </div>
            </div>
            <Select label="Renk Paleti" value={config.style.colorPalette} onChange={(v) => updateConfig("style.colorPalette", v)} options={[
              { value: "muted", label: "Muted (Soluk)" }, { value: "pastel", label: "Pastel" }, { value: "vibrant", label: "Canlı" },
              { value: "high_contrast", label: "Yüksek Kontrast" }, { value: "monochrome", label: "Monokrom" }, { value: "teal_orange", label: "Teal & Orange" },
              { value: "warm_tones", label: "Sıcak Tonlar" }, { value: "cool_tones", label: "Soğuk Tonlar" },
            ]} />
            <MultiSelect label="Görünüm / Estetik" values={config.style.look} onChange={(v) => updateConfig("style.look", v)} options={[
              { value: "photorealistic", label: "Fotogerçekçi" }, { value: "cinematic", label: "Sinematik" }, { value: "analog_film", label: "Analog Film" },
              { value: "hyperrealistic", label: "Hipergerçekçi" }, { value: "stylized", label: "Stilize" }, { value: "minimalist", label: "Minimalist" },
              { value: "dramatic", label: "Dramatik" }, { value: "dreamy", label: "Rüya Gibi" },
            ]} />
          </AccordionPanel>

          {/* Negative Panel */}
          <AccordionPanel title="Negative Prompt" icon="🚫" isOpen={openPanels.includes("negative")} onToggle={() => togglePanel("negative")}>
            <TextInput label="Hariç Tutulacaklar" value={config.negative.text} onChange={(v) => updateConfig("negative.text", v)} placeholder="örn: low quality, blur, watermark..." multiline />
            <div className="chip-container">
              {["low quality", "distortions", "watermark", "text", "blur", "noise", "ugly", "deformed"].map((preset) => (
                <button key={preset} className={`chip ${config.negative.text.includes(preset) ? "active" : ""}`} onClick={() => {
                  const current = config.negative.text;
                  if (current.includes(preset)) updateConfig("negative.text", current.replace(preset, "").replace(/,\s*,/g, ",").replace(/^,\s*|,\s*$/g, "").trim());
                  else updateConfig("negative.text", current ? `${current}, ${preset}` : preset);
                }}>{preset}</button>
              ))}
            </div>
          </AccordionPanel>

          {/* Advanced Panel - Midjourney */}
          {config.provider === "midjourney" && (
            <AccordionPanel title="Midjourney Parametreleri" icon="⚙️" isOpen={openPanels.includes("advanced")} onToggle={() => togglePanel("advanced")}>
              <Slider label="Stylize" value={config.advanced.midjourney.stylize} onChange={(v) => updateConfig("advanced.midjourney.stylize", v)} min={0} max={1000} step={10} />
              <Slider label="Weird" value={config.advanced.midjourney.weird} onChange={(v) => updateConfig("advanced.midjourney.weird", v)} min={0} max={3000} step={50} />
              <Slider label="Chaos" value={config.advanced.midjourney.chaos} onChange={(v) => updateConfig("advanced.midjourney.chaos", v)} min={0} max={100} step={5} />
              <Slider label="Stop" value={config.advanced.midjourney.stop} onChange={(v) => updateConfig("advanced.midjourney.stop", v)} min={10} max={100} step={5} />
              <div className="field-row">
                <Select label="Quality" value={config.advanced.midjourney.quality} onChange={(v) => updateConfig("advanced.midjourney.quality", Number(v))} options={[
                  { value: 0.25, label: "0.25 (Draft)" }, { value: 0.5, label: "0.5 (Low)" }, { value: 1, label: "1 (Standard)" },
                ]} />
                <Select label="Version" value={config.advanced.midjourney.version} onChange={(v) => updateConfig("advanced.midjourney.version", v)} options={[
                  { value: "7", label: "v7 (En Yeni)" }, { value: "6.1", label: "v6.1" }, { value: "6", label: "v6" }, { value: "5.2", label: "v5.2" },
                ]} />
              </div>
            </AccordionPanel>
          )}
        </div>
      </main>

      {/* RIGHT SIDEBAR */}
      <aside className="builder-sidebar-right">
        <div className="preview-header">
          <h2>Prompt Önizleme</h2>
          <div className="version-toggle">
            <button className={promptVersion === "short" ? "active" : ""} onClick={() => setPromptVersion("short")}>Kısa</button>
            <button className={promptVersion === "long" ? "active" : ""} onClick={() => setPromptVersion("long")}>Tam</button>
          </div>
        </div>

        <div className="provider-badge">
          <span className="icon">{selectedProvider?.icon}</span>
          <span>{selectedProvider?.name}</span>
        </div>

        <div className="prompt-preview">
          <div className="prompt-box">{prompt || "Sahnenizi yapılandırarak prompt oluşturun..."}</div>
          <div className="prompt-stats">
            <span>📝 {prompt.length} karakter</span>
            <span>📊 ~{Math.ceil(prompt.split(/\s+/).length)} kelime</span>
          </div>
        </div>

        {config.provider === "midjourney" && (
          <div className="mj-params">
            <div className="mj-params-title">Midjourney Parametreleri</div>
            <div className="mj-params-grid">
              <div className="mj-param"><span className="label">--ar</span><span className="value">{config.camera.aspectRatio}</span></div>
              <div className="mj-param"><span className="label">--stylize</span><span className="value">{config.advanced.midjourney.stylize}</span></div>
              <div className="mj-param"><span className="label">--weird</span><span className="value">{config.advanced.midjourney.weird}</span></div>
              <div className="mj-param"><span className="label">--chaos</span><span className="value">{config.advanced.midjourney.chaos}</span></div>
              <div className="mj-param"><span className="label">--stop</span><span className="value">{config.advanced.midjourney.stop}</span></div>
              <div className="mj-param"><span className="label">--v</span><span className="value">{config.advanced.midjourney.version}</span></div>
            </div>
          </div>
        )}

        <button className={`copy-btn ${copied ? "copied" : ""}`} onClick={copyPrompt}>
          {copied ? <><Icons.Check /> Kopyalandı!</> : <><Icons.Copy /> Prompt'u Kopyala</>}
        </button>
      </aside>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// ADMIN PAGE
// ─────────────────────────────────────────────────────────────────────────────

function AdminPage() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [activeTab, setActiveTab] = useState("dashboard");

  if (!isLoggedIn) {
    return (
      <div className="admin-login">
        <div className="login-card">
          <h2>Admin Girişi</h2>
          <p>Yönetim paneline erişmek için giriş yapın.</p>
          <div className="field">
            <label>Kullanıcı Adı</label>
            <input type="text" placeholder="admin" />
          </div>
          <div className="field">
            <label>Şifre</label>
            <input type="password" placeholder="••••••••" />
          </div>
          <button className="btn-primary" onClick={() => setIsLoggedIn(true)}>Giriş Yap</button>
        </div>
      </div>
    );
  }

  const tabs = [
    { id: "dashboard", label: "Dashboard", icon: <Icons.Home /> },
    { id: "templates", label: "Şablonlar", icon: <Icons.Wand /> },
    { id: "settings", label: "Ayarlar", icon: <Icons.Settings /> },
  ];

  return (
    <div className="admin-page">
      <aside className="admin-sidebar">
        <div className="admin-title">
          <Icons.Settings />
          <span>Admin Panel</span>
        </div>
        <nav className="admin-nav">
          {tabs.map((tab) => (
            <button key={tab.id} className={`admin-nav-item ${activeTab === tab.id ? "active" : ""}`} onClick={() => setActiveTab(tab.id)}>
              {tab.icon}
              <span>{tab.label}</span>
            </button>
          ))}
        </nav>
        <button className="admin-logout" onClick={() => setIsLoggedIn(false)}>Çıkış Yap</button>
      </aside>

      <main className="admin-content">
        {activeTab === "dashboard" && (
          <div className="admin-dashboard">
            <h1>Dashboard</h1>
            <div className="stats-grid">
              <div className="stat-card">
                <div className="stat-value">5</div>
                <div className="stat-label">Hazır Preset</div>
              </div>
              <div className="stat-card">
                <div className="stat-value">5</div>
                <div className="stat-label">AI Provider</div>
              </div>
              <div className="stat-card">
                <div className="stat-value">8</div>
                <div className="stat-label">Sahne Paneli</div>
              </div>
              <div className="stat-card">
                <div className="stat-value">14</div>
                <div className="stat-label">MJ Parametresi</div>
              </div>
            </div>
          </div>
        )}

        {activeTab === "templates" && (
          <div className="admin-templates">
            <h1>Şablon Yönetimi</h1>
            <p>Hazır preset şablonları buradan yönetebilirsiniz.</p>
            <div className="admin-table">
              <table>
                <thead>
                  <tr><th>ID</th><th>İsim</th><th>Kategori</th><th>İşlemler</th></tr>
                </thead>
                <tbody>
                  {PRESET_TEMPLATES.map((t) => (
                    <tr key={t.id}>
                      <td><code>{t.id}</code></td>
                      <td>{t.name}</td>
                      <td>{t.config.scene.category}</td>
                      <td><button className="btn-small">Düzenle</button></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {activeTab === "settings" && (
          <div className="admin-settings">
            <h1>Sistem Ayarları</h1>
            <div className="settings-section">
              <h3>Provider Ayarları</h3>
              {PROVIDERS.map((p) => (
                <div key={p.id} className="setting-item">
                  <span>{p.icon} {p.name}</span>
                  <Toggle label="Aktif" checked={true} onChange={() => {}} />
                </div>
              ))}
            </div>
            <div className="settings-section">
              <h3>Genel Ayarlar</h3>
              <div className="setting-item">
                <span>Varsayılan Provider</span>
                <Select value="midjourney" onChange={() => {}} options={PROVIDERS.map(p => ({ value: p.id, label: p.name }))} />
              </div>
              <div className="setting-item">
                <span>Otomatik Kaydetme</span>
                <Toggle label="" checked={true} onChange={() => {}} />
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// MAIN APP
// ─────────────────────────────────────────────────────────────────────────────

export default function App() {
  const [currentPage, setCurrentPage] = useState("home");

  return (
    <div className="app-container">
      <style>{styles}</style>
      <Navigation currentPage={currentPage} setCurrentPage={setCurrentPage} />
      <div className="page-content">
        {currentPage === "home" && <LandingPage setCurrentPage={setCurrentPage} />}
        {currentPage === "builder" && <BuilderPage />}
        {currentPage === "guide" && <GuidePage />}
        {currentPage === "admin" && <AdminPage />}
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// STYLES
// ─────────────────────────────────────────────────────────────────────────────

const styles = `
@import url('https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400;500;600&family=Inter:wght@400;500;600;700;800&display=swap');

* { box-sizing: border-box; margin: 0; padding: 0; }

:root {
  --bg-primary: #09090b;
  --bg-secondary: #18181b;
  --bg-tertiary: #27272a;
  --border: rgba(255,255,255,0.08);
  --text-primary: #fafafa;
  --text-secondary: #a1a1aa;
  --text-muted: #71717a;
  --accent: #6366f1;
  --accent-hover: #818cf8;
  --success: #10b981;
  --danger: #ef4444;
}

.app-container {
  min-height: 100vh;
  background: var(--bg-primary);
  color: var(--text-primary);
  font-family: 'Inter', sans-serif;
}

/* Navigation */
.nav {
  position: sticky;
  top: 0;
  z-index: 100;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 12px 24px;
  background: rgba(9,9,11,0.95);
  backdrop-filter: blur(10px);
  border-bottom: 1px solid var(--border);
}

.nav-brand {
  display: flex;
  align-items: center;
  gap: 10px;
  cursor: pointer;
}

.nav-logo {
  width: 36px;
  height: 36px;
  background: linear-gradient(135deg, #6366f1, #a855f7);
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: 700;
  font-size: 16px;
}

.nav-title {
  font-weight: 700;
  font-size: 18px;
}

.nav-links {
  display: flex;
  gap: 8px;
}

.nav-link {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 8px 16px;
  background: transparent;
  border: none;
  border-radius: 8px;
  color: var(--text-secondary);
  font-family: inherit;
  font-size: 14px;
  cursor: pointer;
  transition: all 0.2s;
}

.nav-link:hover { background: var(--bg-tertiary); color: var(--text-primary); }
.nav-link.active { background: rgba(99,102,241,0.15); color: var(--accent-hover); }

.nav-mobile-toggle {
  display: none;
  background: none;
  border: none;
  color: var(--text-primary);
  cursor: pointer;
}

@media (max-width: 768px) {
  .nav-links { display: none; position: absolute; top: 100%; left: 0; right: 0; flex-direction: column; background: var(--bg-primary); border-bottom: 1px solid var(--border); padding: 12px; }
  .nav-links.open { display: flex; }
  .nav-mobile-toggle { display: block; }
}

/* Page Content */
.page-content { min-height: calc(100vh - 60px); }

/* Landing Page */
.landing-page { padding: 60px 24px; max-width: 1200px; margin: 0 auto; }

.landing-hero { text-align: center; margin-bottom: 80px; }

.landing-badge {
  display: inline-block;
  padding: 8px 16px;
  background: rgba(99,102,241,0.15);
  border: 1px solid rgba(99,102,241,0.3);
  border-radius: 100px;
  font-size: 14px;
  color: var(--accent-hover);
  margin-bottom: 24px;
}

.landing-title { font-size: clamp(32px, 6vw, 56px); font-weight: 800; line-height: 1.1; margin-bottom: 24px; }
.gradient-text { background: linear-gradient(135deg, #6366f1, #a855f7, #ec4899); -webkit-background-clip: text; -webkit-text-fill-color: transparent; }

.landing-subtitle { font-size: 18px; color: var(--text-secondary); max-width: 600px; margin: 0 auto 40px; line-height: 1.6; }

.landing-buttons { display: flex; gap: 16px; justify-content: center; flex-wrap: wrap; }

.btn-primary, .btn-secondary {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 14px 28px;
  border-radius: 12px;
  font-family: inherit;
  font-size: 16px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s;
}

.btn-primary { background: linear-gradient(135deg, #6366f1, #8b5cf6); border: none; color: white; }
.btn-primary:hover { transform: translateY(-2px); box-shadow: 0 8px 25px rgba(99,102,241,0.4); }

.btn-secondary { background: transparent; border: 1px solid var(--border); color: var(--text-primary); }
.btn-secondary:hover { background: var(--bg-tertiary); border-color: var(--text-muted); }

.landing-features { display: grid; grid-template-columns: repeat(auto-fit, minmax(250px, 1fr)); gap: 24px; margin-bottom: 60px; }

.feature-card {
  padding: 28px;
  background: var(--bg-secondary);
  border: 1px solid var(--border);
  border-radius: 16px;
  text-align: center;
}

.feature-icon { font-size: 40px; margin-bottom: 16px; }
.feature-card h3 { font-size: 18px; margin-bottom: 8px; }
.feature-card p { font-size: 14px; color: var(--text-secondary); line-height: 1.5; }

.landing-providers { text-align: center; }
.providers-label { font-size: 14px; color: var(--text-muted); margin-bottom: 16px; }
.providers-list { display: flex; gap: 12px; justify-content: center; flex-wrap: wrap; }
.provider-badge-landing { display: flex; align-items: center; gap: 8px; padding: 10px 16px; background: var(--bg-secondary); border: 1px solid var(--border); border-radius: 8px; font-size: 14px; }

/* Guide Page */
.guide-page { padding: 40px 24px; max-width: 1200px; margin: 0 auto; }

.guide-header { text-align: center; margin-bottom: 40px; }
.guide-header h1 { font-size: 32px; margin-bottom: 12px; }
.guide-header p { color: var(--text-secondary); }

.guide-tabs { display: flex; gap: 8px; margin-bottom: 32px; overflow-x: auto; padding-bottom: 8px; }

.guide-tab {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 12px 20px;
  background: var(--bg-secondary);
  border: 1px solid var(--border);
  border-radius: 10px;
  color: var(--text-secondary);
  font-family: inherit;
  font-size: 14px;
  cursor: pointer;
  white-space: nowrap;
  transition: all 0.2s;
}

.guide-tab:hover { border-color: var(--text-muted); }
.guide-tab.active { background: rgba(99,102,241,0.15); border-color: var(--accent); color: var(--accent-hover); }
.tab-icon { font-size: 16px; }

.guide-content { margin-bottom: 60px; }
.guide-intro { margin-bottom: 32px; }
.guide-intro h2 { font-size: 24px; margin-bottom: 12px; }
.guide-intro p { color: var(--text-secondary); line-height: 1.6; }

.commands-grid { display: grid; gap: 20px; }

.command-card {
  padding: 24px;
  background: var(--bg-secondary);
  border: 1px solid var(--border);
  border-radius: 12px;
}

.command-header { display: flex; align-items: center; gap: 12px; margin-bottom: 12px; }
.command-param { padding: 6px 12px; background: rgba(99,102,241,0.2); border-radius: 6px; font-family: 'JetBrains Mono', monospace; font-size: 14px; color: var(--accent-hover); }
.command-name { font-weight: 600; font-size: 16px; }
.command-description { color: var(--text-secondary); line-height: 1.6; margin-bottom: 16px; }

.command-details { display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 12px; margin-bottom: 16px; }
.command-row { display: flex; gap: 8px; font-size: 14px; }
.command-label { color: var(--text-muted); }
.command-value { color: var(--text-primary); font-family: 'JetBrains Mono', monospace; }

.command-examples { margin-top: 12px; }
.examples-list { display: flex; flex-wrap: wrap; gap: 8px; margin-top: 8px; }
.example-code { padding: 6px 12px; background: var(--bg-tertiary); border-radius: 6px; font-family: 'JetBrains Mono', monospace; font-size: 12px; color: var(--text-secondary); }

.guide-tips { margin-top: 48px; }
.guide-tips h3 { font-size: 20px; margin-bottom: 20px; }
.tips-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(250px, 1fr)); gap: 20px; }
.tip-card { padding: 20px; background: var(--bg-secondary); border: 1px solid var(--border); border-radius: 12px; }
.tip-card h4 { font-size: 16px; margin-bottom: 8px; color: var(--accent-hover); }
.tip-card p { font-size: 14px; color: var(--text-secondary); line-height: 1.5; }

/* Builder Page */
.builder-page { display: grid; grid-template-columns: 260px 1fr 340px; height: calc(100vh - 60px); }

@media (max-width: 1100px) { .builder-page { grid-template-columns: 1fr; } }

.builder-sidebar-left, .builder-sidebar-right {
  padding: 20px;
  background: var(--bg-secondary);
  border-right: 1px solid var(--border);
  overflow-y: auto;
}

.builder-sidebar-right { border-right: none; border-left: 1px solid var(--border); }

.builder-main { padding: 20px 24px; overflow-y: auto; background: var(--bg-primary); }

.section-title { font-size: 11px; font-weight: 600; text-transform: uppercase; letter-spacing: 1.5px; color: var(--text-muted); margin-bottom: 12px; }

.provider-selector { display: flex; flex-direction: column; gap: 6px; }

.provider-btn {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 10px 12px;
  background: rgba(255,255,255,0.02);
  border: 1px solid var(--border);
  border-radius: 8px;
  color: var(--text-secondary);
  font-family: inherit;
  font-size: 13px;
  cursor: pointer;
  transition: all 0.2s;
}

.provider-btn:hover { background: rgba(255,255,255,0.05); }
.provider-btn.active { background: rgba(99,102,241,0.15); border-color: rgba(99,102,241,0.4); color: var(--text-primary); }

.template-list { display: flex; flex-direction: column; gap: 4px; }

.template-item {
  display: flex;
  align-items: center;
  padding: 10px 12px;
  background: rgba(255,255,255,0.02);
  border: 1px solid var(--border);
  border-radius: 6px;
  cursor: pointer;
  transition: all 0.2s;
}

.template-item:hover { background: rgba(255,255,255,0.05); }
.template-item .name { flex: 1; font-size: 13px; color: var(--text-secondary); }
.template-item .delete-btn { opacity: 0; background: none; border: none; color: var(--danger); cursor: pointer; transition: opacity 0.2s; }
.template-item:hover .delete-btn { opacity: 1; }

.save-template { display: flex; gap: 6px; margin-top: 12px; }
.save-template input { flex: 1; padding: 10px 12px; background: rgba(255,255,255,0.03); border: 1px solid var(--border); border-radius: 6px; color: var(--text-primary); font-family: inherit; font-size: 13px; }
.save-template input::placeholder { color: var(--text-muted); }
.save-template input:focus { outline: none; border-color: var(--accent); }
.save-template button { padding: 10px 14px; background: linear-gradient(135deg, #6366f1, #8b5cf6); border: none; border-radius: 6px; color: white; cursor: pointer; }

.import-export { display: flex; gap: 8px; margin-top: 16px; }
.ie-btn { display: flex; align-items: center; gap: 6px; flex: 1; padding: 10px; background: var(--bg-tertiary); border: 1px solid var(--border); border-radius: 6px; color: var(--text-secondary); font-family: inherit; font-size: 12px; cursor: pointer; justify-content: center; }
.ie-btn:hover { background: rgba(255,255,255,0.08); }

/* Panels */
.panels-grid { display: flex; flex-direction: column; gap: 10px; }

.accordion-panel { background: var(--bg-secondary); border: 1px solid var(--border); border-radius: 10px; overflow: hidden; }

.accordion-header {
  width: 100%;
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 14px 16px;
  background: none;
  border: none;
  color: var(--text-primary);
  font-family: inherit;
  font-size: 14px;
  font-weight: 600;
  text-align: left;
  cursor: pointer;
  transition: background 0.2s;
}

.accordion-header:hover { background: rgba(255,255,255,0.03); }
.accordion-icon { width: 28px; height: 28px; background: rgba(99,102,241,0.2); border-radius: 6px; display: flex; align-items: center; justify-content: center; font-size: 12px; }
.accordion-title { flex: 1; }
.accordion-chevron { color: var(--text-muted); }
.accordion-content { padding: 0 16px 16px; display: grid; gap: 14px; }

/* Form Fields */
.field { display: flex; flex-direction: column; gap: 6px; }
.field label { font-size: 11px; font-weight: 500; color: var(--text-secondary); text-transform: uppercase; letter-spacing: 0.5px; }
.field select, .field input[type="text"], .field textarea { padding: 10px 12px; background: rgba(0,0,0,0.3); border: 1px solid var(--border); border-radius: 6px; color: var(--text-primary); font-family: inherit; font-size: 13px; transition: all 0.2s; }
.field select:focus, .field input[type="text"]:focus, .field textarea:focus { outline: none; border-color: var(--accent); }
.field textarea { resize: vertical; min-height: 70px; }
.field-row { display: grid; grid-template-columns: repeat(auto-fit, minmax(130px, 1fr)); gap: 10px; }

.chip-container { display: flex; flex-wrap: wrap; gap: 6px; }
.chip { padding: 6px 12px; background: rgba(255,255,255,0.04); border: 1px solid var(--border); border-radius: 16px; color: var(--text-secondary); font-family: inherit; font-size: 12px; cursor: pointer; transition: all 0.2s; }
.chip:hover { background: rgba(255,255,255,0.08); }
.chip.active { background: rgba(99,102,241,0.25); border-color: rgba(99,102,241,0.5); color: var(--text-primary); }

.slider-field input[type="range"] { width: 100%; height: 6px; background: rgba(255,255,255,0.1); border-radius: 3px; -webkit-appearance: none; cursor: pointer; }
.slider-field input[type="range"]::-webkit-slider-thumb { -webkit-appearance: none; width: 16px; height: 16px; background: linear-gradient(135deg, #6366f1, #8b5cf6); border-radius: 50%; cursor: pointer; }
.slider-value { color: var(--accent); font-weight: 600; }

.toggle-field { flex-direction: row; align-items: center; }
.toggle-label { display: flex; align-items: center; gap: 10px; cursor: pointer; text-transform: none; }
.toggle-label input { display: none; }
.toggle-switch { width: 40px; height: 22px; background: rgba(255,255,255,0.1); border-radius: 11px; position: relative; transition: all 0.3s; }
.toggle-switch::after { content: ''; position: absolute; width: 16px; height: 16px; background: var(--text-muted); border-radius: 50%; top: 3px; left: 3px; transition: all 0.3s; }
.toggle-label input:checked + .toggle-switch { background: linear-gradient(135deg, #6366f1, #8b5cf6); }
.toggle-label input:checked + .toggle-switch::after { background: white; left: 21px; }

.vehicle-card { background: rgba(0,0,0,0.2); border: 1px solid var(--border); border-radius: 8px; padding: 12px; display: flex; flex-direction: column; gap: 10px; }
.vehicle-header { display: flex; justify-content: space-between; align-items: center; }
.vehicle-header span { font-size: 12px; font-weight: 600; color: var(--text-secondary); }
.vehicle-header button { background: none; border: none; color: var(--danger); cursor: pointer; }

.add-btn { display: flex; align-items: center; justify-content: center; gap: 6px; padding: 10px; background: rgba(99,102,241,0.1); border: 1px dashed rgba(99,102,241,0.3); border-radius: 8px; color: var(--accent); font-family: inherit; font-size: 12px; cursor: pointer; }
.add-btn:hover { background: rgba(99,102,241,0.15); border-color: rgba(99,102,241,0.5); }

.tags-container { display: flex; flex-wrap: wrap; gap: 6px; }
.tag { display: flex; align-items: center; gap: 4px; padding: 4px 10px; background: rgba(99,102,241,0.15); border: 1px solid rgba(99,102,241,0.3); border-radius: 4px; font-size: 12px; color: var(--accent-hover); }
.tag button { background: none; border: none; color: var(--accent-hover); cursor: pointer; font-size: 14px; opacity: 0.7; }
.tag button:hover { opacity: 1; }
.tag-input { display: flex; gap: 6px; }
.tag-input input { flex: 1; }

/* Preview */
.preview-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 16px; }
.preview-header h2 { font-size: 15px; font-weight: 600; }
.version-toggle { display: flex; background: rgba(255,255,255,0.05); border-radius: 6px; padding: 2px; }
.version-toggle button { padding: 5px 10px; background: none; border: none; border-radius: 4px; color: var(--text-muted); font-family: inherit; font-size: 11px; cursor: pointer; }
.version-toggle button.active { background: rgba(99,102,241,0.2); color: var(--accent-hover); }

.provider-badge { display: inline-flex; align-items: center; gap: 6px; padding: 6px 12px; background: rgba(99,102,241,0.15); border: 1px solid rgba(99,102,241,0.3); border-radius: 6px; font-size: 12px; color: var(--accent-hover); margin-bottom: 16px; }

.prompt-preview { flex: 1; display: flex; flex-direction: column; gap: 10px; margin-bottom: 16px; }
.prompt-box { flex: 1; min-height: 180px; padding: 14px; background: rgba(0,0,0,0.4); border: 1px solid var(--border); border-radius: 10px; font-family: 'JetBrains Mono', monospace; font-size: 12px; line-height: 1.7; color: var(--text-secondary); overflow-y: auto; word-wrap: break-word; }
.prompt-stats { display: flex; gap: 14px; font-size: 11px; color: var(--text-muted); }

.mj-params { display: flex; flex-direction: column; gap: 8px; padding: 12px; background: rgba(255,255,255,0.02); border: 1px solid var(--border); border-radius: 8px; margin-bottom: 16px; }
.mj-params-title { font-size: 10px; font-weight: 600; text-transform: uppercase; letter-spacing: 1px; color: var(--text-muted); }
.mj-params-grid { display: grid; grid-template-columns: repeat(2, 1fr); gap: 6px; }
.mj-param { display: flex; justify-content: space-between; font-size: 11px; }
.mj-param .label { color: var(--text-muted); }
.mj-param .value { color: var(--accent-hover); font-family: 'JetBrains Mono', monospace; }

.copy-btn { display: flex; align-items: center; justify-content: center; gap: 8px; padding: 12px 18px; background: linear-gradient(135deg, #6366f1, #8b5cf6); border: none; border-radius: 10px; color: white; font-family: inherit; font-size: 14px; font-weight: 600; cursor: pointer; transition: all 0.2s; }
.copy-btn:hover { transform: translateY(-2px); box-shadow: 0 8px 25px rgba(99,102,241,0.35); }
.copy-btn.copied { background: linear-gradient(135deg, #10b981, #059669); }

/* Admin Page */
.admin-login { display: flex; align-items: center; justify-content: center; min-height: calc(100vh - 60px); padding: 24px; }
.login-card { width: 100%; max-width: 400px; padding: 40px; background: var(--bg-secondary); border: 1px solid var(--border); border-radius: 16px; }
.login-card h2 { margin-bottom: 8px; }
.login-card p { color: var(--text-secondary); margin-bottom: 24px; }
.login-card .field { margin-bottom: 16px; }
.login-card .btn-primary { width: 100%; justify-content: center; }

.admin-page { display: grid; grid-template-columns: 240px 1fr; min-height: calc(100vh - 60px); }

@media (max-width: 768px) { .admin-page { grid-template-columns: 1fr; } .admin-sidebar { display: none; } }

.admin-sidebar { padding: 24px; background: var(--bg-secondary); border-right: 1px solid var(--border); display: flex; flex-direction: column; }

.admin-title { display: flex; align-items: center; gap: 10px; font-size: 16px; font-weight: 600; margin-bottom: 32px; }

.admin-nav { display: flex; flex-direction: column; gap: 4px; flex: 1; }

.admin-nav-item { display: flex; align-items: center; gap: 10px; padding: 12px 14px; background: none; border: none; border-radius: 8px; color: var(--text-secondary); font-family: inherit; font-size: 14px; cursor: pointer; text-align: left; }
.admin-nav-item:hover { background: rgba(255,255,255,0.05); }
.admin-nav-item.active { background: rgba(99,102,241,0.15); color: var(--accent-hover); }

.admin-logout { padding: 12px; background: rgba(239,68,68,0.1); border: 1px solid rgba(239,68,68,0.3); border-radius: 8px; color: var(--danger); font-family: inherit; font-size: 14px; cursor: pointer; }
.admin-logout:hover { background: rgba(239,68,68,0.2); }

.admin-content { padding: 32px; overflow-y: auto; }
.admin-content h1 { font-size: 28px; margin-bottom: 8px; }
.admin-content p { color: var(--text-secondary); margin-bottom: 24px; }

.stats-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(180px, 1fr)); gap: 20px; }
.stat-card { padding: 24px; background: var(--bg-secondary); border: 1px solid var(--border); border-radius: 12px; text-align: center; }
.stat-value { font-size: 36px; font-weight: 700; color: var(--accent-hover); }
.stat-label { font-size: 14px; color: var(--text-secondary); margin-top: 4px; }

.admin-table { overflow-x: auto; }
.admin-table table { width: 100%; border-collapse: collapse; }
.admin-table th, .admin-table td { padding: 12px 16px; text-align: left; border-bottom: 1px solid var(--border); }
.admin-table th { font-size: 12px; font-weight: 600; text-transform: uppercase; color: var(--text-muted); }
.admin-table td { font-size: 14px; }
.admin-table code { padding: 4px 8px; background: var(--bg-tertiary); border-radius: 4px; font-size: 12px; }
.btn-small { padding: 6px 12px; background: rgba(99,102,241,0.2); border: none; border-radius: 6px; color: var(--accent-hover); font-size: 12px; cursor: pointer; }

.settings-section { margin-bottom: 32px; }
.settings-section h3 { font-size: 16px; margin-bottom: 16px; padding-bottom: 8px; border-bottom: 1px solid var(--border); }
.setting-item { display: flex; align-items: center; justify-content: space-between; padding: 12px 0; border-bottom: 1px solid var(--border); }
.setting-item span { font-size: 14px; }
.setting-item .field { margin: 0; min-width: 150px; }
`;
