import React, { useState, useEffect, useCallback } from "react";

// ═══════════════════════════════════════════════════════════════════
// PROMPT BUILDER MVP - Multi-AI Local Web App
// ═══════════════════════════════════════════════════════════════════

const PROVIDERS = [
  { id: "midjourney", name: "Midjourney", icon: "◆" },
  { id: "gemini", name: "Gemini", icon: "✦" },
  { id: "nano_banana", name: "Nano Banana", icon: "🍌" },
  { id: "kling", name: "Kling AI", icon: "▶" },
  { id: "generic", name: "Generic", icon: "○" },
];

const DEFAULT_CONFIG = {
  provider: "midjourney",
  scene: {
    title: "",
    category: "desert",
    description: "",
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
  },
  camera: {
    angle: "eye_level",
    lensMm: 35,
    aspectRatio: "16:9",
    composition: "rule_of_thirds",
  },
  subjects: {
    vehicles: [],
    people: { enabled: false, style: "", pose: "" },
    extraObjects: [],
  },
  style: {
    references: [],
    colorPalette: "muted",
    look: ["photorealistic"],
  },
  negative: {
    text: "",
  },
  advanced: {
    midjourney: {
      stylize: 100,
      weird: 0,
      quality: 1,
      version: "7",
    },
  },
};

const PRESET_TEMPLATES = [
  {
    id: "dune_desert",
    name: "Dune Desert Hotel",
    config: {
      ...DEFAULT_CONFIG,
      scene: {
        title: "Dune Desert Hotel",
        category: "desert",
        description: "luxury desert hotel with brutalist architecture in Dune 2 style",
      },
      environment: {
        weather: "clear",
        timeOfDay: "golden_hour",
        atmosphere: ["cinematic", "dystopian"],
      },
      lighting: {
        type: "hard",
        source: ["sun"],
        temperature: "warm",
      },
      style: {
        references: ["Dune 2 (2024)", "brutalist architecture"],
        colorPalette: "muted",
        look: ["photorealistic", "cinematic"],
      },
    },
  },
  {
    id: "cyberpunk_street",
    name: "Cyberpunk Street",
    config: {
      ...DEFAULT_CONFIG,
      scene: {
        title: "Cyberpunk Street",
        category: "city",
        description: "neon-lit cyberpunk street with holographic advertisements",
      },
      environment: {
        weather: "fog",
        timeOfDay: "night",
        atmosphere: ["dystopian", "cinematic"],
      },
      lighting: {
        type: "rim",
        source: ["neon", "street_lamps"],
        temperature: "cool",
      },
      style: {
        references: ["Blade Runner 2049", "Ghost in the Shell"],
        colorPalette: "teal_orange",
        look: ["cinematic", "photorealistic"],
      },
    },
  },
  {
    id: "forest_fog",
    name: "Misty Forest",
    config: {
      ...DEFAULT_CONFIG,
      scene: {
        title: "Misty Forest",
        category: "forest",
        description: "ancient mystical forest with towering trees and morning mist",
      },
      environment: {
        weather: "fog",
        timeOfDay: "sunrise",
        atmosphere: ["mystical"],
      },
      lighting: {
        type: "soft",
        source: ["sun"],
        temperature: "cool",
      },
      style: {
        references: ["Lord of the Rings", "Studio Ghibli"],
        colorPalette: "muted",
        look: ["cinematic"],
      },
    },
  },
];

// ═══════════════════════════════════════════════════════════════════
// PROMPT BUILDER FUNCTION
// ═══════════════════════════════════════════════════════════════════

function buildPrompt(config, isShort = false) {
  const parts = [];
  const provider = config.provider;

  // Scene description
  if (config.scene.description) {
    parts.push(config.scene.description);
  }

  if (!isShort) {
    // Environment
    if (config.environment) {
      const envParts = [];
      if (config.environment.weather && config.environment.weather !== "clear") {
        envParts.push(`${config.environment.weather.replace("_", " ")} weather`);
      }
      if (config.environment.timeOfDay) {
        envParts.push(config.environment.timeOfDay.replace("_", " "));
      }
      if (config.environment.atmosphere?.length > 0) {
        envParts.push(`${config.environment.atmosphere.join(" and ")} atmosphere`);
      }
      if (envParts.length > 0) parts.push(envParts.join(", "));
    }

    // Lighting
    if (config.lighting) {
      const lightParts = [];
      if (config.lighting.type) {
        lightParts.push(`${config.lighting.type} lighting`);
      }
      if (config.lighting.source?.length > 0) {
        lightParts.push(`lit by ${config.lighting.source.join(" and ").replace("_", " ")}`);
      }
      if (config.lighting.temperature) {
        lightParts.push(`${config.lighting.temperature} color temperature`);
      }
      if (lightParts.length > 0) parts.push(lightParts.join(", "));
    }

    // Camera
    if (config.camera) {
      const camParts = [];
      if (config.camera.angle) {
        camParts.push(`${config.camera.angle.replace("_", " ")} shot`);
      }
      if (config.camera.lensMm) {
        camParts.push(`${config.camera.lensMm}mm lens`);
      }
      if (config.camera.composition) {
        camParts.push(config.camera.composition.replace("_", " "));
      }
      if (camParts.length > 0) parts.push(camParts.join(", "));
    }

    // Subjects - Vehicles
    if (config.subjects?.vehicles?.length > 0) {
      config.subjects.vehicles.forEach((v) => {
        const vParts = [];
        if (v.count && v.count > 1) vParts.push(v.count);
        if (v.model) vParts.push(v.model);
        else if (v.type) vParts.push(v.type.replace("_", " "));
        if (v.position) vParts.push(v.position);
        if (vParts.length > 0) parts.push(vParts.join(" "));
      });
    }

    // Subjects - People
    if (config.subjects?.people?.enabled) {
      const peopleParts = [];
      if (config.subjects.people.style) {
        peopleParts.push(config.subjects.people.style);
      }
      if (config.subjects.people.pose) {
        peopleParts.push(config.subjects.people.pose);
      }
      if (peopleParts.length > 0) parts.push(peopleParts.join(", "));
    }

    // Extra objects
    if (config.subjects?.extraObjects?.length > 0) {
      parts.push(config.subjects.extraObjects.join(", "));
    }
  }

  // Style
  if (config.style) {
    const styleParts = [];
    if (config.style.references?.length > 0) {
      styleParts.push(`in the style of ${config.style.references.join(", ")}`);
    }
    if (config.style.colorPalette) {
      styleParts.push(`${config.style.colorPalette.replace("_", " ")} color palette`);
    }
    if (config.style.look?.length > 0) {
      styleParts.push(config.style.look.join(", "));
    }
    if (styleParts.length > 0) parts.push(styleParts.join(", "));
  }

  let prompt = parts.filter(Boolean).join(", ");

  // Negative prompt
  if (config.negative?.text) {
    if (provider === "midjourney") {
      prompt += ` --no ${config.negative.text}`;
    } else {
      prompt += `. Exclude: ${config.negative.text}`;
    }
  }

  // Provider-specific parameters
  if (provider === "midjourney") {
    const mj = config.advanced?.midjourney || {};
    if (config.camera?.aspectRatio) {
      prompt += ` --ar ${config.camera.aspectRatio}`;
    }
    if (mj.stylize !== undefined && mj.stylize !== 100) {
      prompt += ` --stylize ${mj.stylize}`;
    }
    if (mj.weird !== undefined && mj.weird > 0) {
      prompt += ` --weird ${mj.weird}`;
    }
    if (mj.quality !== undefined && mj.quality !== 1) {
      prompt += ` --quality ${mj.quality}`;
    }
    if (mj.version) {
      prompt += ` --v ${mj.version}`;
    }
  } else if (provider === "gemini") {
    prompt = `Generate a hyper-realistic image of ${prompt}`;
  } else if (provider === "kling") {
    prompt = `Create a cinematic video scene: ${prompt}`;
  }

  return prompt;
}

// ═══════════════════════════════════════════════════════════════════
// UI COMPONENTS
// ═══════════════════════════════════════════════════════════════════

const ChevronDown = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <polyline points="6 9 12 15 18 9"></polyline>
  </svg>
);

const ChevronRight = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <polyline points="9 18 15 12 9 6"></polyline>
  </svg>
);

const CopyIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect>
    <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path>
  </svg>
);

const SaveIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z"></path>
    <polyline points="17 21 17 13 7 13 7 21"></polyline>
    <polyline points="7 3 7 8 15 8"></polyline>
  </svg>
);

const TrashIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <polyline points="3 6 5 6 21 6"></polyline>
    <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
  </svg>
);

const PlusIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <line x1="12" y1="5" x2="12" y2="19"></line>
    <line x1="5" y1="12" x2="19" y2="12"></line>
  </svg>
);

// Accordion Panel Component
function AccordionPanel({ title, icon, isOpen, onToggle, children }) {
  return (
    <div className="accordion-panel">
      <button className="accordion-header" onClick={onToggle}>
        <span className="accordion-icon">{icon}</span>
        <span className="accordion-title">{title}</span>
        <span className="accordion-chevron">{isOpen ? <ChevronDown /> : <ChevronRight />}</span>
      </button>
      {isOpen && <div className="accordion-content">{children}</div>}
    </div>
  );
}

// Select Component
function Select({ label, value, onChange, options, className = "" }) {
  return (
    <div className={`field ${className}`}>
      {label && <label>{label}</label>}
      <select value={value} onChange={(e) => onChange(e.target.value)}>
        {options.map((opt) => (
          <option key={opt.value} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </select>
    </div>
  );
}

// Multi-Select Chips Component
function MultiSelect({ label, values, onChange, options }) {
  const toggle = (val) => {
    if (values.includes(val)) {
      onChange(values.filter((v) => v !== val));
    } else {
      onChange([...values, val]);
    }
  };

  return (
    <div className="field">
      {label && <label>{label}</label>}
      <div className="chip-container">
        {options.map((opt) => (
          <button
            key={opt.value}
            className={`chip ${values.includes(opt.value) ? "active" : ""}`}
            onClick={() => toggle(opt.value)}
          >
            {opt.label}
          </button>
        ))}
      </div>
    </div>
  );
}

// Text Input Component
function TextInput({ label, value, onChange, placeholder, multiline = false }) {
  return (
    <div className="field">
      {label && <label>{label}</label>}
      {multiline ? (
        <textarea
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          rows={3}
        />
      ) : (
        <input
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
        />
      )}
    </div>
  );
}

// Slider Component
function Slider({ label, value, onChange, min, max, step = 1 }) {
  return (
    <div className="field slider-field">
      <label>
        {label}: <span className="slider-value">{value}</span>
      </label>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
      />
    </div>
  );
}

// Toggle Component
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

// ═══════════════════════════════════════════════════════════════════
// MAIN APPLICATION
// ═══════════════════════════════════════════════════════════════════

export default function PromptBuilder() {
  const [config, setConfig] = useState(DEFAULT_CONFIG);
  const [openPanels, setOpenPanels] = useState(["scene", "environment", "lighting"]);
  const [templates, setTemplates] = useState([]);
  const [newTemplateName, setNewTemplateName] = useState("");
  const [copied, setCopied] = useState(false);
  const [promptVersion, setPromptVersion] = useState("long");

  // Load templates from localStorage
  useEffect(() => {
    try {
      const saved = window.localStorage?.getItem("promptBuilderTemplates");
      if (saved) {
        setTemplates(JSON.parse(saved));
      }
    } catch (e) {
      console.log("localStorage not available");
    }
  }, []);

  // Save templates
  useEffect(() => {
    try {
      window.localStorage?.setItem("promptBuilderTemplates", JSON.stringify(templates));
    } catch (e) {
      console.log("localStorage not available");
    }
  }, [templates]);

  const togglePanel = (panel) => {
    setOpenPanels((prev) =>
      prev.includes(panel) ? prev.filter((p) => p !== panel) : [...prev, panel]
    );
  };

  const updateConfig = useCallback((path, value) => {
    setConfig((prev) => {
      const newConfig = JSON.parse(JSON.stringify(prev));
      const keys = path.split(".");
      let current = newConfig;
      for (let i = 0; i < keys.length - 1; i++) {
        current = current[keys[i]];
      }
      current[keys[keys.length - 1]] = value;
      return newConfig;
    });
  }, []);

  const saveTemplate = () => {
    if (!newTemplateName.trim()) return;
    const template = {
      id: `custom_${Date.now()}`,
      name: newTemplateName,
      config: JSON.parse(JSON.stringify(config)),
    };
    setTemplates((prev) => [...prev, template]);
    setNewTemplateName("");
  };

  const loadTemplate = (template) => {
    setConfig({ ...template.config, provider: config.provider });
  };

  const deleteTemplate = (id) => {
    setTemplates((prev) => prev.filter((t) => t.id !== id));
  };

  const copyPrompt = async () => {
    const prompt = buildPrompt(config, promptVersion === "short");
    try {
      await navigator.clipboard.writeText(prompt);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (e) {
      console.log("Clipboard not available");
    }
  };

  const addVehicle = () => {
    updateConfig("subjects.vehicles", [
      ...config.subjects.vehicles,
      { type: "classic_car", model: "", count: 1, position: "" },
    ]);
  };

  const removeVehicle = (index) => {
    updateConfig(
      "subjects.vehicles",
      config.subjects.vehicles.filter((_, i) => i !== index)
    );
  };

  const updateVehicle = (index, field, value) => {
    const newVehicles = [...config.subjects.vehicles];
    newVehicles[index] = { ...newVehicles[index], [field]: value };
    updateConfig("subjects.vehicles", newVehicles);
  };

  const addExtraObject = (obj) => {
    if (obj && !config.subjects.extraObjects.includes(obj)) {
      updateConfig("subjects.extraObjects", [...config.subjects.extraObjects, obj]);
    }
  };

  const removeExtraObject = (obj) => {
    updateConfig(
      "subjects.extraObjects",
      config.subjects.extraObjects.filter((o) => o !== obj)
    );
  };

  const addStyleReference = (ref) => {
    if (ref && !config.style.references.includes(ref)) {
      updateConfig("style.references", [...config.style.references, ref]);
    }
  };

  const removeStyleReference = (ref) => {
    updateConfig(
      "style.references",
      config.style.references.filter((r) => r !== ref)
    );
  };

  const prompt = buildPrompt(config, promptVersion === "short");
  const selectedProvider = PROVIDERS.find((p) => p.id === config.provider);

  return (
    <div className="app">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400;500;600&family=Space+Grotesk:wght@400;500;600;700&display=swap');

        * {
          box-sizing: border-box;
          margin: 0;
          padding: 0;
        }

        .app {
          min-height: 100vh;
          background: linear-gradient(135deg, #0a0a0f 0%, #121218 50%, #0d0d12 100%);
          color: #e4e4e7;
          font-family: 'Space Grotesk', sans-serif;
          display: grid;
          grid-template-columns: 260px 1fr 340px;
          gap: 0;
        }

        /* LEFT SIDEBAR */
        .sidebar-left {
          background: rgba(15, 15, 20, 0.95);
          border-right: 1px solid rgba(255, 255, 255, 0.06);
          padding: 20px;
          display: flex;
          flex-direction: column;
          gap: 20px;
          overflow-y: auto;
          max-height: 100vh;
        }

        .logo {
          display: flex;
          align-items: center;
          gap: 10px;
          padding-bottom: 16px;
          border-bottom: 1px solid rgba(255, 255, 255, 0.06);
        }

        .logo-icon {
          width: 38px;
          height: 38px;
          background: linear-gradient(135deg, #6366f1 0%, #8b5cf6 50%, #a855f7 100%);
          border-radius: 10px;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 18px;
          font-weight: 700;
          color: white;
          box-shadow: 0 4px 20px rgba(99, 102, 241, 0.3);
        }

        .logo-text {
          font-size: 16px;
          font-weight: 700;
          background: linear-gradient(135deg, #e4e4e7 0%, #a1a1aa 100%);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          letter-spacing: -0.5px;
        }

        .logo-version {
          font-size: 9px;
          color: #6366f1;
          font-weight: 600;
          background: rgba(99, 102, 241, 0.15);
          padding: 2px 6px;
          border-radius: 4px;
          margin-left: auto;
        }

        .section-title {
          font-size: 10px;
          font-weight: 600;
          text-transform: uppercase;
          letter-spacing: 1.5px;
          color: #71717a;
          margin-bottom: 10px;
        }

        .provider-selector {
          display: flex;
          flex-direction: column;
          gap: 6px;
        }

        .provider-btn {
          display: flex;
          align-items: center;
          gap: 10px;
          padding: 10px 12px;
          background: rgba(255, 255, 255, 0.03);
          border: 1px solid rgba(255, 255, 255, 0.06);
          border-radius: 8px;
          color: #a1a1aa;
          cursor: pointer;
          transition: all 0.2s ease;
          font-family: inherit;
          font-size: 13px;
        }

        .provider-btn:hover {
          background: rgba(255, 255, 255, 0.06);
          border-color: rgba(255, 255, 255, 0.1);
        }

        .provider-btn.active {
          background: linear-gradient(135deg, rgba(99, 102, 241, 0.15) 0%, rgba(139, 92, 246, 0.1) 100%);
          border-color: rgba(99, 102, 241, 0.4);
          color: #e4e4e7;
        }

        .provider-btn .icon {
          font-size: 14px;
        }

        .templates-section {
          flex: 1;
          display: flex;
          flex-direction: column;
          gap: 10px;
        }

        .template-group-title {
          font-size: 9px;
          font-weight: 600;
          text-transform: uppercase;
          letter-spacing: 1px;
          color: #52525b;
          margin-top: 6px;
        }

        .template-list {
          display: flex;
          flex-direction: column;
          gap: 4px;
        }

        .template-item {
          display: flex;
          align-items: center;
          gap: 8px;
          padding: 8px 10px;
          background: rgba(255, 255, 255, 0.02);
          border: 1px solid rgba(255, 255, 255, 0.04);
          border-radius: 6px;
          cursor: pointer;
          transition: all 0.2s ease;
        }

        .template-item:hover {
          background: rgba(255, 255, 255, 0.05);
          border-color: rgba(255, 255, 255, 0.08);
        }

        .template-item .name {
          flex: 1;
          font-size: 12px;
          color: #a1a1aa;
        }

        .template-item .delete-btn {
          opacity: 0;
          background: none;
          border: none;
          color: #ef4444;
          cursor: pointer;
          padding: 2px;
          border-radius: 4px;
          transition: opacity 0.2s ease;
        }

        .template-item:hover .delete-btn {
          opacity: 1;
        }

        .save-template {
          display: flex;
          gap: 6px;
          margin-top: 6px;
        }

        .save-template input {
          flex: 1;
          padding: 8px 10px;
          background: rgba(255, 255, 255, 0.03);
          border: 1px solid rgba(255, 255, 255, 0.08);
          border-radius: 6px;
          color: #e4e4e7;
          font-family: inherit;
          font-size: 12px;
        }

        .save-template input::placeholder {
          color: #52525b;
        }

        .save-template input:focus {
          outline: none;
          border-color: rgba(99, 102, 241, 0.5);
        }

        .save-template button {
          padding: 8px 12px;
          background: linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%);
          border: none;
          border-radius: 6px;
          color: white;
          cursor: pointer;
          display: flex;
          align-items: center;
          gap: 4px;
          font-family: inherit;
          font-size: 12px;
          font-weight: 500;
          transition: all 0.2s ease;
        }

        .save-template button:hover {
          transform: translateY(-1px);
          box-shadow: 0 4px 15px rgba(99, 102, 241, 0.3);
        }

        /* MAIN CONTENT */
        .main-content {
          padding: 20px 24px;
          overflow-y: auto;
          max-height: 100vh;
          background: linear-gradient(180deg, rgba(15, 15, 20, 0.3) 0%, transparent 100%);
        }

        .main-header {
          margin-bottom: 20px;
        }

        .main-header h1 {
          font-size: 22px;
          font-weight: 700;
          color: #e4e4e7;
          margin-bottom: 4px;
        }

        .main-header p {
          font-size: 13px;
          color: #71717a;
        }

        .panels-grid {
          display: flex;
          flex-direction: column;
          gap: 10px;
        }

        .accordion-panel {
          background: rgba(255, 255, 255, 0.02);
          border: 1px solid rgba(255, 255, 255, 0.06);
          border-radius: 10px;
          overflow: hidden;
        }

        .accordion-header {
          width: 100%;
          display: flex;
          align-items: center;
          gap: 10px;
          padding: 14px 16px;
          background: none;
          border: none;
          color: #e4e4e7;
          cursor: pointer;
          font-family: inherit;
          font-size: 14px;
          font-weight: 600;
          text-align: left;
          transition: background 0.2s ease;
        }

        .accordion-header:hover {
          background: rgba(255, 255, 255, 0.03);
        }

        .accordion-icon {
          width: 28px;
          height: 28px;
          background: linear-gradient(135deg, rgba(99, 102, 241, 0.2) 0%, rgba(139, 92, 246, 0.15) 100%);
          border-radius: 6px;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 12px;
        }

        .accordion-title {
          flex: 1;
        }

        .accordion-chevron {
          color: #71717a;
        }

        .accordion-content {
          padding: 0 16px 16px 16px;
          display: grid;
          gap: 14px;
        }

        .field {
          display: flex;
          flex-direction: column;
          gap: 6px;
        }

        .field label {
          font-size: 11px;
          font-weight: 500;
          color: #a1a1aa;
          text-transform: uppercase;
          letter-spacing: 0.5px;
        }

        .field select,
        .field input[type="text"],
        .field textarea {
          padding: 10px 12px;
          background: rgba(0, 0, 0, 0.3);
          border: 1px solid rgba(255, 255, 255, 0.08);
          border-radius: 6px;
          color: #e4e4e7;
          font-family: inherit;
          font-size: 13px;
          transition: all 0.2s ease;
        }

        .field select:focus,
        .field input[type="text"]:focus,
        .field textarea:focus {
          outline: none;
          border-color: rgba(99, 102, 241, 0.5);
          background: rgba(0, 0, 0, 0.4);
        }

        .field select {
          cursor: pointer;
        }

        .field textarea {
          resize: vertical;
          min-height: 70px;
        }

        .chip-container {
          display: flex;
          flex-wrap: wrap;
          gap: 6px;
        }

        .chip {
          padding: 6px 12px;
          background: rgba(255, 255, 255, 0.04);
          border: 1px solid rgba(255, 255, 255, 0.08);
          border-radius: 16px;
          color: #a1a1aa;
          cursor: pointer;
          font-family: inherit;
          font-size: 12px;
          transition: all 0.2s ease;
        }

        .chip:hover {
          background: rgba(255, 255, 255, 0.08);
        }

        .chip.active {
          background: linear-gradient(135deg, rgba(99, 102, 241, 0.25) 0%, rgba(139, 92, 246, 0.2) 100%);
          border-color: rgba(99, 102, 241, 0.5);
          color: #e4e4e7;
        }

        .slider-field input[type="range"] {
          width: 100%;
          height: 6px;
          background: rgba(255, 255, 255, 0.1);
          border-radius: 3px;
          -webkit-appearance: none;
          cursor: pointer;
        }

        .slider-field input[type="range"]::-webkit-slider-thumb {
          -webkit-appearance: none;
          width: 16px;
          height: 16px;
          background: linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%);
          border-radius: 50%;
          cursor: pointer;
          box-shadow: 0 2px 8px rgba(99, 102, 241, 0.4);
        }

        .slider-value {
          color: #6366f1;
          font-weight: 600;
        }

        .toggle-field {
          flex-direction: row;
          align-items: center;
        }

        .toggle-label {
          display: flex;
          align-items: center;
          gap: 10px;
          cursor: pointer;
          text-transform: none;
        }

        .toggle-label input {
          display: none;
        }

        .toggle-switch {
          width: 40px;
          height: 22px;
          background: rgba(255, 255, 255, 0.1);
          border-radius: 11px;
          position: relative;
          transition: all 0.3s ease;
        }

        .toggle-switch::after {
          content: '';
          position: absolute;
          width: 16px;
          height: 16px;
          background: #52525b;
          border-radius: 50%;
          top: 3px;
          left: 3px;
          transition: all 0.3s ease;
        }

        .toggle-label input:checked + .toggle-switch {
          background: linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%);
        }

        .toggle-label input:checked + .toggle-switch::after {
          background: white;
          left: 21px;
        }

        .field-row {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(130px, 1fr));
          gap: 10px;
        }

        .vehicle-card {
          background: rgba(0, 0, 0, 0.2);
          border: 1px solid rgba(255, 255, 255, 0.06);
          border-radius: 8px;
          padding: 12px;
          display: flex;
          flex-direction: column;
          gap: 10px;
        }

        .vehicle-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
        }

        .vehicle-header span {
          font-size: 12px;
          font-weight: 600;
          color: #a1a1aa;
        }

        .vehicle-header button {
          background: none;
          border: none;
          color: #ef4444;
          cursor: pointer;
          padding: 2px;
        }

        .add-btn {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 6px;
          padding: 10px;
          background: rgba(99, 102, 241, 0.1);
          border: 1px dashed rgba(99, 102, 241, 0.3);
          border-radius: 8px;
          color: #6366f1;
          cursor: pointer;
          font-family: inherit;
          font-size: 12px;
          font-weight: 500;
          transition: all 0.2s ease;
        }

        .add-btn:hover {
          background: rgba(99, 102, 241, 0.15);
          border-color: rgba(99, 102, 241, 0.5);
        }

        .tags-container {
          display: flex;
          flex-wrap: wrap;
          gap: 6px;
        }

        .tag {
          display: flex;
          align-items: center;
          gap: 4px;
          padding: 4px 10px;
          background: rgba(99, 102, 241, 0.15);
          border: 1px solid rgba(99, 102, 241, 0.3);
          border-radius: 4px;
          font-size: 12px;
          color: #a5b4fc;
        }

        .tag button {
          background: none;
          border: none;
          color: #a5b4fc;
          cursor: pointer;
          font-size: 14px;
          line-height: 1;
          opacity: 0.7;
          transition: opacity 0.2s ease;
        }

        .tag button:hover {
          opacity: 1;
        }

        .tag-input {
          display: flex;
          gap: 6px;
        }

        .tag-input input {
          flex: 1;
        }

        .tag-input button {
          padding: 6px 12px;
          background: rgba(99, 102, 241, 0.2);
          border: 1px solid rgba(99, 102, 241, 0.3);
          border-radius: 6px;
          color: #a5b4fc;
          cursor: pointer;
          font-family: inherit;
          font-size: 12px;
        }

        .tag-input button:hover {
          background: rgba(99, 102, 241, 0.3);
        }

        /* RIGHT SIDEBAR */
        .sidebar-right {
          background: rgba(10, 10, 15, 0.95);
          border-left: 1px solid rgba(255, 255, 255, 0.06);
          padding: 20px;
          display: flex;
          flex-direction: column;
          gap: 16px;
          overflow-y: auto;
          max-height: 100vh;
        }

        .preview-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
        }

        .preview-header h2 {
          font-size: 15px;
          font-weight: 600;
          color: #e4e4e7;
        }

        .version-toggle {
          display: flex;
          background: rgba(255, 255, 255, 0.05);
          border-radius: 6px;
          padding: 2px;
        }

        .version-toggle button {
          padding: 5px 10px;
          background: none;
          border: none;
          border-radius: 4px;
          color: #71717a;
          cursor: pointer;
          font-family: inherit;
          font-size: 11px;
          font-weight: 500;
          transition: all 0.2s ease;
        }

        .version-toggle button.active {
          background: rgba(99, 102, 241, 0.2);
          color: #a5b4fc;
        }

        .provider-badge {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          padding: 6px 12px;
          background: linear-gradient(135deg, rgba(99, 102, 241, 0.15) 0%, rgba(139, 92, 246, 0.1) 100%);
          border: 1px solid rgba(99, 102, 241, 0.3);
          border-radius: 6px;
          font-size: 12px;
          color: #a5b4fc;
        }

        .provider-badge .icon {
          font-size: 12px;
        }

        .prompt-preview {
          flex: 1;
          display: flex;
          flex-direction: column;
          gap: 10px;
        }

        .prompt-box {
          flex: 1;
          min-height: 180px;
          padding: 14px;
          background: rgba(0, 0, 0, 0.4);
          border: 1px solid rgba(255, 255, 255, 0.08);
          border-radius: 10px;
          font-family: 'JetBrains Mono', monospace;
          font-size: 12px;
          line-height: 1.7;
          color: #d4d4d8;
          overflow-y: auto;
          word-wrap: break-word;
        }

        .prompt-stats {
          display: flex;
          gap: 14px;
          font-size: 11px;
          color: #71717a;
        }

        .prompt-stats span {
          display: flex;
          align-items: center;
          gap: 4px;
        }

        .copy-btn {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
          padding: 12px 18px;
          background: linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%);
          border: none;
          border-radius: 10px;
          color: white;
          cursor: pointer;
          font-family: inherit;
          font-size: 14px;
          font-weight: 600;
          transition: all 0.2s ease;
        }

        .copy-btn:hover {
          transform: translateY(-2px);
          box-shadow: 0 8px 25px rgba(99, 102, 241, 0.35);
        }

        .copy-btn.copied {
          background: linear-gradient(135deg, #10b981 0%, #059669 100%);
        }

        .mj-params {
          display: flex;
          flex-direction: column;
          gap: 8px;
          padding: 12px;
          background: rgba(255, 255, 255, 0.02);
          border: 1px solid rgba(255, 255, 255, 0.06);
          border-radius: 8px;
        }

        .mj-params-title {
          font-size: 10px;
          font-weight: 600;
          text-transform: uppercase;
          letter-spacing: 1px;
          color: #71717a;
        }

        .mj-params-grid {
          display: grid;
          grid-template-columns: repeat(2, 1fr);
          gap: 6px;
        }

        .mj-param {
          display: flex;
          justify-content: space-between;
          font-size: 11px;
        }

        .mj-param .label {
          color: #71717a;
        }

        .mj-param .value {
          color: #a5b4fc;
          font-family: 'JetBrains Mono', monospace;
        }

        @media (max-width: 1100px) {
          .app {
            grid-template-columns: 1fr;
          }
          .sidebar-left, .sidebar-right {
            max-height: none;
          }
          .main-content {
            max-height: none;
          }
        }
      `}</style>

      {/* LEFT SIDEBAR */}
      <aside className="sidebar-left">
        <div className="logo">
          <div className="logo-icon">P</div>
          <div>
            <div className="logo-text">Prompt Builder</div>
          </div>
          <span className="logo-version">MVP</span>
        </div>

        <div>
          <div className="section-title">AI Provider</div>
          <div className="provider-selector">
            {PROVIDERS.map((provider) => (
              <button
                key={provider.id}
                className={`provider-btn ${config.provider === provider.id ? "active" : ""}`}
                onClick={() => updateConfig("provider", provider.id)}
              >
                <span className="icon">{provider.icon}</span>
                <span>{provider.name}</span>
              </button>
            ))}
          </div>
        </div>

        <div className="templates-section">
          <div className="section-title">Templates</div>

          <div className="template-group-title">Presets</div>
          <div className="template-list">
            {PRESET_TEMPLATES.map((template) => (
              <div key={template.id} className="template-item" onClick={() => loadTemplate(template)}>
                <span className="name">{template.name}</span>
              </div>
            ))}
          </div>

          {templates.length > 0 && (
            <>
              <div className="template-group-title">My Templates</div>
              <div className="template-list">
                {templates.map((template) => (
                  <div key={template.id} className="template-item">
                    <span className="name" onClick={() => loadTemplate(template)}>
                      {template.name}
                    </span>
                    <button
                      className="delete-btn"
                      onClick={(e) => {
                        e.stopPropagation();
                        deleteTemplate(template.id);
                      }}
                    >
                      <TrashIcon />
                    </button>
                  </div>
                ))}
              </div>
            </>
          )}

          <div className="save-template">
            <input
              type="text"
              placeholder="Template name..."
              value={newTemplateName}
              onChange={(e) => setNewTemplateName(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && saveTemplate()}
            />
            <button onClick={saveTemplate}>
              <SaveIcon />
            </button>
          </div>
        </div>
      </aside>

      {/* MAIN CONTENT */}
      <main className="main-content">
        <header className="main-header">
          <h1>Scene Builder</h1>
          <p>Configure your scene components to generate the perfect prompt</p>
        </header>

        <div className="panels-grid">
          {/* Scene Panel */}
          <AccordionPanel
            title="Scene / Concept"
            icon="🎬"
            isOpen={openPanels.includes("scene")}
            onToggle={() => togglePanel("scene")}
          >
            <TextInput
              label="Scene Title"
              value={config.scene.title}
              onChange={(v) => updateConfig("scene.title", v)}
              placeholder="e.g., Dune Desert Hotel"
            />
            <Select
              label="Category"
              value={config.scene.category}
              onChange={(v) => updateConfig("scene.category", v)}
              options={[
                { value: "desert", label: "Desert" },
                { value: "city", label: "City" },
                { value: "forest", label: "Forest" },
                { value: "interior", label: "Interior" },
                { value: "exterior", label: "Exterior" },
                { value: "space", label: "Space" },
                { value: "ocean", label: "Ocean" },
                { value: "mountain", label: "Mountain" },
                { value: "other", label: "Other" },
              ]}
            />
            <TextInput
              label="Description"
              value={config.scene.description}
              onChange={(v) => updateConfig("scene.description", v)}
              placeholder="Describe your scene in detail..."
              multiline
            />
          </AccordionPanel>

          {/* Environment Panel */}
          <AccordionPanel
            title="Environment"
            icon="🌍"
            isOpen={openPanels.includes("environment")}
            onToggle={() => togglePanel("environment")}
          >
            <div className="field-row">
              <Select
                label="Weather"
                value={config.environment.weather}
                onChange={(v) => updateConfig("environment.weather", v)}
                options={[
                  { value: "clear", label: "Clear Sky" },
                  { value: "overcast", label: "Overcast" },
                  { value: "storm", label: "Storm" },
                  { value: "fog", label: "Fog" },
                  { value: "sandstorm", label: "Sandstorm" },
                  { value: "rain", label: "Rain" },
                  { value: "snow", label: "Snow" },
                ]}
              />
              <Select
                label="Time of Day"
                value={config.environment.timeOfDay}
                onChange={(v) => updateConfig("environment.timeOfDay", v)}
                options={[
                  { value: "sunrise", label: "Sunrise" },
                  { value: "golden_hour", label: "Golden Hour" },
                  { value: "noon", label: "Noon" },
                  { value: "blue_hour", label: "Blue Hour" },
                  { value: "sunset", label: "Sunset" },
                  { value: "night", label: "Night" },
                ]}
              />
            </div>
            <MultiSelect
              label="Atmosphere"
              values={config.environment.atmosphere}
              onChange={(v) => updateConfig("environment.atmosphere", v)}
              options={[
                { value: "cinematic", label: "Cinematic" },
                { value: "dystopian", label: "Dystopian" },
                { value: "utopian", label: "Utopian" },
                { value: "mystical", label: "Mystical" },
                { value: "romantic", label: "Romantic" },
                { value: "dramatic", label: "Dramatic" },
                { value: "peaceful", label: "Peaceful" },
                { value: "tense", label: "Tense" },
              ]}
            />
          </AccordionPanel>

          {/* Lighting Panel */}
          <AccordionPanel
            title="Lighting"
            icon="💡"
            isOpen={openPanels.includes("lighting")}
            onToggle={() => togglePanel("lighting")}
          >
            <div className="field-row">
              <Select
                label="Type"
                value={config.lighting.type}
                onChange={(v) => updateConfig("lighting.type", v)}
                options={[
                  { value: "soft", label: "Soft Diffused" },
                  { value: "hard", label: "Hard Directional" },
                  { value: "backlit", label: "Backlit" },
                  { value: "rim", label: "Rim Light" },
                  { value: "ambient", label: "Ambient" },
                  { value: "dramatic", label: "Dramatic" },
                ]}
              />
              <Select
                label="Temperature"
                value={config.lighting.temperature}
                onChange={(v) => updateConfig("lighting.temperature", v)}
                options={[
                  { value: "warm", label: "Warm" },
                  { value: "neutral", label: "Neutral" },
                  { value: "cool", label: "Cool" },
                ]}
              />
            </div>
            <MultiSelect
              label="Light Source"
              values={config.lighting.source}
              onChange={(v) => updateConfig("lighting.source", v)}
              options={[
                { value: "sun", label: "Sun" },
                { value: "moon", label: "Moon" },
                { value: "neon", label: "Neon Signs" },
                { value: "street_lamps", label: "Street Lamps" },
                { value: "candles", label: "Candles" },
                { value: "fire", label: "Fire" },
                { value: "studio", label: "Studio Lights" },
              ]}
            />
          </AccordionPanel>

          {/* Camera Panel */}
          <AccordionPanel
            title="Camera & Composition"
            icon="📷"
            isOpen={openPanels.includes("camera")}
            onToggle={() => togglePanel("camera")}
          >
            <div className="field-row">
              <Select
                label="Camera Angle"
                value={config.camera.angle}
                onChange={(v) => updateConfig("camera.angle", v)}
                options={[
                  { value: "eye_level", label: "Eye Level" },
                  { value: "low_angle", label: "Low Angle" },
                  { value: "high_angle", label: "High Angle" },
                  { value: "bird_view", label: "Bird's Eye View" },
                  { value: "worms_eye", label: "Worm's Eye View" },
                  { value: "dutch_angle", label: "Dutch Angle" },
                ]}
              />
              <Select
                label="Lens (mm)"
                value={config.camera.lensMm}
                onChange={(v) => updateConfig("camera.lensMm", Number(v))}
                options={[
                  { value: 14, label: "14mm (Ultra Wide)" },
                  { value: 24, label: "24mm (Wide)" },
                  { value: 28, label: "28mm" },
                  { value: 35, label: "35mm (Standard)" },
                  { value: 50, label: "50mm (Normal)" },
                  { value: 85, label: "85mm (Portrait)" },
                  { value: 135, label: "135mm (Telephoto)" },
                  { value: 200, label: "200mm (Long Tele)" },
                ]}
              />
            </div>
            <div className="field-row">
              <Select
                label="Aspect Ratio"
                value={config.camera.aspectRatio}
                onChange={(v) => updateConfig("camera.aspectRatio", v)}
                options={[
                  { value: "1:1", label: "1:1 (Square)" },
                  { value: "4:3", label: "4:3" },
                  { value: "3:2", label: "3:2" },
                  { value: "16:9", label: "16:9 (Widescreen)" },
                  { value: "21:9", label: "21:9 (Cinematic)" },
                  { value: "9:16", label: "9:16 (Vertical)" },
                  { value: "2:3", label: "2:3 (Portrait)" },
                ]}
              />
              <Select
                label="Composition"
                value={config.camera.composition}
                onChange={(v) => updateConfig("camera.composition", v)}
                options={[
                  { value: "rule_of_thirds", label: "Rule of Thirds" },
                  { value: "golden_ratio", label: "Golden Ratio" },
                  { value: "centered", label: "Centered" },
                  { value: "symmetrical", label: "Symmetrical" },
                  { value: "leading_lines", label: "Leading Lines" },
                ]}
              />
            </div>
          </AccordionPanel>

          {/* Subjects Panel */}
          <AccordionPanel
            title="Subjects & Objects"
            icon="🚗"
            isOpen={openPanels.includes("subjects")}
            onToggle={() => togglePanel("subjects")}
          >
            <div className="field">
              <label>Vehicles</label>
              {config.subjects.vehicles.map((vehicle, index) => (
                <div key={index} className="vehicle-card">
                  <div className="vehicle-header">
                    <span>Vehicle {index + 1}</span>
                    <button onClick={() => removeVehicle(index)}>
                      <TrashIcon />
                    </button>
                  </div>
                  <div className="field-row">
                    <Select
                      value={vehicle.type}
                      onChange={(v) => updateVehicle(index, "type", v)}
                      options={[
                        { value: "classic_car", label: "Classic Car" },
                        { value: "supercar", label: "Supercar" },
                        { value: "suv", label: "SUV" },
                        { value: "motorcycle", label: "Motorcycle" },
                        { value: "truck", label: "Truck" },
                        { value: "van", label: "Van" },
                        { value: "bicycle", label: "Bicycle" },
                        { value: "horse", label: "Horse" },
                        { value: "spaceship", label: "Spaceship" },
                      ]}
                    />
                    <TextInput
                      value={vehicle.model}
                      onChange={(v) => updateVehicle(index, "model", v)}
                      placeholder="Model (optional)"
                    />
                  </div>
                  <TextInput
                    value={vehicle.position}
                    onChange={(v) => updateVehicle(index, "position", v)}
                    placeholder="Position (e.g., in front of the hotel)"
                  />
                </div>
              ))}
              <button className="add-btn" onClick={addVehicle}>
                <PlusIcon /> Add Vehicle
              </button>
            </div>

            <Toggle
              label="Include People"
              checked={config.subjects.people.enabled}
              onChange={(v) => updateConfig("subjects.people.enabled", v)}
            />

            {config.subjects.people.enabled && (
              <div className="field-row">
                <Select
                  label="People Style"
                  value={config.subjects.people.style}
                  onChange={(v) => updateConfig("subjects.people.style", v)}
                  options={[
                    { value: "", label: "Select..." },
                    { value: "fashion model", label: "Fashion Model" },
                    { value: "explorer", label: "Explorer" },
                    { value: "worker", label: "Worker" },
                    { value: "crowd", label: "Crowd" },
                    { value: "silhouette", label: "Silhouette" },
                    { value: "businessman", label: "Businessman" },
                    { value: "artist", label: "Artist" },
                  ]}
                />
                <Select
                  label="Pose / Framing"
                  value={config.subjects.people.pose}
                  onChange={(v) => updateConfig("subjects.people.pose", v)}
                  options={[
                    { value: "", label: "Select..." },
                    { value: "close-up portrait", label: "Close-up" },
                    { value: "full-body shot", label: "Full Body" },
                    { value: "tiny in distance", label: "Tiny in Distance" },
                    { value: "from behind", label: "From Behind" },
                    { value: "walking", label: "Walking" },
                  ]}
                />
              </div>
            )}

            <div className="field">
              <label>Extra Objects</label>
              <div className="tags-container">
                {config.subjects.extraObjects.map((obj) => (
                  <span key={obj} className="tag">
                    {obj}
                    <button onClick={() => removeExtraObject(obj)}>×</button>
                  </span>
                ))}
              </div>
              <div className="tag-input">
                <input
                  type="text"
                  placeholder="Add object..."
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && e.target.value) {
                      addExtraObject(e.target.value);
                      e.target.value = "";
                    }
                  }}
                />
                <button
                  onClick={(e) => {
                    const input = e.target.previousElementSibling;
                    if (input.value) {
                      addExtraObject(input.value);
                      input.value = "";
                    }
                  }}
                >
                  Add
                </button>
              </div>
            </div>
          </AccordionPanel>

          {/* Style Panel */}
          <AccordionPanel
            title="Style & References"
            icon="🎨"
            isOpen={openPanels.includes("style")}
            onToggle={() => togglePanel("style")}
          >
            <div className="field">
              <label>Style References</label>
              <div className="tags-container">
                {config.style.references.map((ref) => (
                  <span key={ref} className="tag">
                    {ref}
                    <button onClick={() => removeStyleReference(ref)}>×</button>
                  </span>
                ))}
              </div>
              <div className="tag-input">
                <input
                  type="text"
                  placeholder="Add reference..."
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && e.target.value) {
                      addStyleReference(e.target.value);
                      e.target.value = "";
                    }
                  }}
                />
                <button
                  onClick={(e) => {
                    const input = e.target.previousElementSibling;
                    if (input.value) {
                      addStyleReference(input.value);
                      input.value = "";
                    }
                  }}
                >
                  Add
                </button>
              </div>
            </div>

            <Select
              label="Color Palette"
              value={config.style.colorPalette}
              onChange={(v) => updateConfig("style.colorPalette", v)}
              options={[
                { value: "muted", label: "Muted" },
                { value: "pastel", label: "Pastel" },
                { value: "vibrant", label: "Vibrant" },
                { value: "high_contrast", label: "High Contrast" },
                { value: "monochrome", label: "Monochrome" },
                { value: "teal_orange", label: "Teal & Orange" },
                { value: "warm_tones", label: "Warm Tones" },
                { value: "cool_tones", label: "Cool Tones" },
              ]}
            />

            <MultiSelect
              label="Look / Aesthetic"
              values={config.style.look}
              onChange={(v) => updateConfig("style.look", v)}
              options={[
                { value: "photorealistic", label: "Photorealistic" },
                { value: "cinematic", label: "Cinematic" },
                { value: "analog_film", label: "Analog Film" },
                { value: "hyperrealistic", label: "Hyperrealistic" },
                { value: "stylized", label: "Stylized" },
                { value: "minimalist", label: "Minimalist" },
                { value: "dramatic", label: "Dramatic" },
                { value: "dreamy", label: "Dreamy" },
              ]}
            />
          </AccordionPanel>

          {/* Negative Prompt Panel */}
          <AccordionPanel
            title="Negative Prompt"
            icon="🚫"
            isOpen={openPanels.includes("negative")}
            onToggle={() => togglePanel("negative")}
          >
            <TextInput
              label="Exclude from generation"
              value={config.negative.text}
              onChange={(v) => updateConfig("negative.text", v)}
              placeholder="e.g., low quality, distortions..."
              multiline
            />
            <div className="chip-container">
              {["low quality", "distortions", "watermark", "text", "blur", "noise"].map((preset) => (
                <button
                  key={preset}
                  className={`chip ${config.negative.text.includes(preset) ? "active" : ""}`}
                  onClick={() => {
                    const current = config.negative.text;
                    if (current.includes(preset)) {
                      updateConfig("negative.text", current.replace(preset, "").replace(/,\s*,/g, ",").replace(/^,\s*|,\s*$/g, ""));
                    } else {
                      updateConfig("negative.text", current ? `${current}, ${preset}` : preset);
                    }
                  }}
                >
                  {preset}
                </button>
              ))}
            </div>
          </AccordionPanel>

          {/* Advanced Panel */}
          {config.provider === "midjourney" && (
            <AccordionPanel
              title="Midjourney Parameters"
              icon="⚙️"
              isOpen={openPanels.includes("advanced")}
              onToggle={() => togglePanel("advanced")}
            >
              <Slider
                label="Stylize"
                value={config.advanced.midjourney.stylize}
                onChange={(v) => updateConfig("advanced.midjourney.stylize", v)}
                min={0}
                max={1000}
                step={10}
              />
              <Slider
                label="Weird"
                value={config.advanced.midjourney.weird}
                onChange={(v) => updateConfig("advanced.midjourney.weird", v)}
                min={0}
                max={3000}
                step={50}
              />
              <div className="field-row">
                <Select
                  label="Quality"
                  value={config.advanced.midjourney.quality}
                  onChange={(v) => updateConfig("advanced.midjourney.quality", Number(v))}
                  options={[
                    { value: 0.25, label: "0.25 (Draft)" },
                    { value: 0.5, label: "0.5 (Low)" },
                    { value: 1, label: "1 (Standard)" },
                  ]}
                />
                <Select
                  label="Version"
                  value={config.advanced.midjourney.version}
                  onChange={(v) => updateConfig("advanced.midjourney.version", v)}
                  options={[
                    { value: "7", label: "v7 (Latest)" },
                    { value: "6.1", label: "v6.1" },
                    { value: "6", label: "v6" },
                    { value: "5.2", label: "v5.2" },
                  ]}
                />
              </div>
            </AccordionPanel>
          )}
        </div>
      </main>

      {/* RIGHT SIDEBAR */}
      <aside className="sidebar-right">
        <div className="preview-header">
          <h2>Prompt Preview</h2>
          <div className="version-toggle">
            <button
              className={promptVersion === "short" ? "active" : ""}
              onClick={() => setPromptVersion("short")}
            >
              Short
            </button>
            <button
              className={promptVersion === "long" ? "active" : ""}
              onClick={() => setPromptVersion("long")}
            >
              Full
            </button>
          </div>
        </div>

        <div className="provider-badge">
          <span className="icon">{selectedProvider?.icon}</span>
          <span>{selectedProvider?.name}</span>
        </div>

        <div className="prompt-preview">
          <div className="prompt-box">{prompt || "Configure your scene to generate a prompt..."}</div>

          <div className="prompt-stats">
            <span>📝 {prompt.length} chars</span>
            <span>📊 ~{Math.ceil(prompt.split(/\s+/).length)} words</span>
          </div>
        </div>

        {config.provider === "midjourney" && (
          <div className="mj-params">
            <div className="mj-params-title">Midjourney Parameters</div>
            <div className="mj-params-grid">
              <div className="mj-param">
                <span className="label">--ar</span>
                <span className="value">{config.camera.aspectRatio}</span>
              </div>
              <div className="mj-param">
                <span className="label">--stylize</span>
                <span className="value">{config.advanced.midjourney.stylize}</span>
              </div>
              <div className="mj-param">
                <span className="label">--weird</span>
                <span className="value">{config.advanced.midjourney.weird}</span>
              </div>
              <div className="mj-param">
                <span className="label">--v</span>
                <span className="value">{config.advanced.midjourney.version}</span>
              </div>
            </div>
          </div>
        )}

        <button className={`copy-btn ${copied ? "copied" : ""}`} onClick={copyPrompt}>
          <CopyIcon />
          {copied ? "Copied!" : "Copy Prompt"}
        </button>
      </aside>
    </div>
  );
}
