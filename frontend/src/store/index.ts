import { create } from "zustand";
import { persist } from "zustand/middleware";
import { PromptConfig, Template, HDRIAsset, MaterialAsset, AnalyzedImage } from "@/types";
import { DEFAULT_CONFIG } from "@/lib/constants";

// ═══════════════════════════════════════════════════════════════════
// PROMPT CONFIG STORE WITH UNDO/REDO
// ═══════════════════════════════════════════════════════════════════

const MAX_HISTORY = 50;

interface PromptConfigStore {
  config: PromptConfig;
  // Undo/Redo stacks
  undoStack: PromptConfig[];
  redoStack: PromptConfig[];
  canUndo: boolean;
  canRedo: boolean;
  // Auto-save
  lastSaved: string | null;
  autoSaveEnabled: boolean;
  
  setConfig: (config: PromptConfig) => void;
  updateConfig: (path: string, value: unknown) => void;
  resetConfig: () => void;
  promptVersion: "short" | "long";
  setPromptVersion: (version: "short" | "long") => void;
  
  // Undo/Redo actions
  undoConfig: () => void;
  redoConfig: () => void;
  
  // Auto-save
  setAutoSaveEnabled: (enabled: boolean) => void;
  markAsSaved: () => void;
}

export const usePromptConfigStore = create<PromptConfigStore>()(
  persist(
    (set, get) => ({
      config: DEFAULT_CONFIG,
      promptVersion: "long",
      undoStack: [],
      redoStack: [],
      canUndo: false,
      canRedo: false,
      lastSaved: null,
      autoSaveEnabled: true,
      
      setConfig: (config) => {
        const state = get();
        const newUndoStack = [...state.undoStack, state.config].slice(-MAX_HISTORY);
        set({ 
          config, 
          undoStack: newUndoStack,
          redoStack: [],
          canUndo: newUndoStack.length > 0,
          canRedo: false,
          lastSaved: state.autoSaveEnabled ? new Date().toISOString() : state.lastSaved,
        });
      },
      
      updateConfig: (path, value) =>
        set((state) => {
          const newConfig = JSON.parse(JSON.stringify(state.config));
          const keys = path.split(".");
          let current: Record<string, unknown> = newConfig;
          
          for (let i = 0; i < keys.length - 1; i++) {
            current = current[keys[i]] as Record<string, unknown>;
          }
          current[keys[keys.length - 1]] = value;
          
          const newUndoStack = [...state.undoStack, state.config].slice(-MAX_HISTORY);
          
          return { 
            config: newConfig,
            undoStack: newUndoStack,
            redoStack: [],
            canUndo: newUndoStack.length > 0,
            canRedo: false,
            lastSaved: state.autoSaveEnabled ? new Date().toISOString() : state.lastSaved,
          };
        }),
      
      resetConfig: () => {
        const state = get();
        const newUndoStack = [...state.undoStack, state.config].slice(-MAX_HISTORY);
        set({ 
          config: DEFAULT_CONFIG,
          undoStack: newUndoStack,
          redoStack: [],
          canUndo: newUndoStack.length > 0,
          canRedo: false,
        });
      },
      
      setPromptVersion: (version) => set({ promptVersion: version }),
      
      undoConfig: () => {
        const state = get();
        if (state.undoStack.length === 0) return;
        
        const previousConfig = state.undoStack[state.undoStack.length - 1];
        const newUndoStack = state.undoStack.slice(0, -1);
        const newRedoStack = [...state.redoStack, state.config].slice(-MAX_HISTORY);
        
        set({
          config: previousConfig,
          undoStack: newUndoStack,
          redoStack: newRedoStack,
          canUndo: newUndoStack.length > 0,
          canRedo: true,
        });
      },
      
      redoConfig: () => {
        const state = get();
        if (state.redoStack.length === 0) return;
        
        const nextConfig = state.redoStack[state.redoStack.length - 1];
        const newRedoStack = state.redoStack.slice(0, -1);
        const newUndoStack = [...state.undoStack, state.config].slice(-MAX_HISTORY);
        
        set({
          config: nextConfig,
          undoStack: newUndoStack,
          redoStack: newRedoStack,
          canUndo: true,
          canRedo: newRedoStack.length > 0,
        });
      },
      
      setAutoSaveEnabled: (enabled) => set({ autoSaveEnabled: enabled }),
      markAsSaved: () => set({ lastSaved: new Date().toISOString() }),
    }),
    {
      name: "prompt-config-storage",
      partialize: (state) => ({
        config: state.config,
        promptVersion: state.promptVersion,
        autoSaveEnabled: state.autoSaveEnabled,
        lastSaved: state.lastSaved,
      }),
    }
  )
);

// ═══════════════════════════════════════════════════════════════════
// TEMPLATE STORE
// ═══════════════════════════════════════════════════════════════════

interface TemplateStore {
  templates: Template[];
  addTemplate: (template: Omit<Template, "id" | "createdAt" | "updatedAt">) => void;
  updateTemplate: (id: string, template: Partial<Template>) => void;
  deleteTemplate: (id: string) => void;
  removeTemplate: (id: string) => void; // Alias for deleteTemplate
  loadTemplate: (id: string) => PromptConfig | undefined;
}

export const useTemplateStore = create<TemplateStore>()(
  persist(
    (set, get) => ({
      templates: [],
      
      addTemplate: (template) =>
        set((state) => ({
          templates: [
            ...state.templates,
            {
              ...template,
              id: `template_${Date.now()}`,
              createdAt: new Date().toISOString(),
              updatedAt: new Date().toISOString(),
            },
          ],
        })),
      
      updateTemplate: (id, updates) =>
        set((state) => ({
          templates: state.templates.map((t) =>
            t.id === id ? { ...t, ...updates, updatedAt: new Date().toISOString() } : t
          ),
        })),
      
      deleteTemplate: (id) =>
        set((state) => ({
          templates: state.templates.filter((t) => t.id !== id),
        })),
      
      removeTemplate: (id) =>
        set((state) => ({
          templates: state.templates.filter((t) => t.id !== id),
        })),
      
      loadTemplate: (id) => {
        const template = get().templates.find((t) => t.id === id);
        return template?.config;
      },
    }),
    {
      name: "template-storage",
    }
  )
);

// ═══════════════════════════════════════════════════════════════════
// ASSET BROWSER STORE
// ═══════════════════════════════════════════════════════════════════

interface AssetBrowserStore {
  // HDRI Assets
  hdriAssets: HDRIAsset[];
  hdriLoading: boolean;
  hdriError: string | null;
  selectedHdri: HDRIAsset | null;
  setHdriAssets: (assets: HDRIAsset[]) => void;
  setHdriLoading: (loading: boolean) => void;
  setHdriError: (error: string | null) => void;
  selectHdri: (asset: HDRIAsset | null) => void;
  
  // Material Assets
  materialAssets: MaterialAsset[];
  materialLoading: boolean;
  materialError: string | null;
  selectedMaterial: MaterialAsset | null;
  setMaterialAssets: (assets: MaterialAsset[]) => void;
  setMaterialLoading: (loading: boolean) => void;
  setMaterialError: (error: string | null) => void;
  selectMaterial: (asset: MaterialAsset | null) => void;
  
  // Filters
  assetCategory: string;
  assetSearch: string;
  setAssetCategory: (category: string) => void;
  setAssetSearch: (search: string) => void;
}

export const useAssetBrowserStore = create<AssetBrowserStore>()((set) => ({
  // HDRI
  hdriAssets: [],
  hdriLoading: false,
  hdriError: null,
  selectedHdri: null,
  setHdriAssets: (assets) => set({ hdriAssets: assets }),
  setHdriLoading: (loading) => set({ hdriLoading: loading }),
  setHdriError: (error) => set({ hdriError: error }),
  selectHdri: (asset) => set({ selectedHdri: asset }),
  
  // Material
  materialAssets: [],
  materialLoading: false,
  materialError: null,
  selectedMaterial: null,
  setMaterialAssets: (assets) => set({ materialAssets: assets }),
  setMaterialLoading: (loading) => set({ materialLoading: loading }),
  setMaterialError: (error) => set({ materialError: error }),
  selectMaterial: (asset) => set({ selectedMaterial: asset }),
  
  // Filters
  assetCategory: "all",
  assetSearch: "",
  setAssetCategory: (category) => set({ assetCategory: category }),
  setAssetSearch: (search) => set({ assetSearch: search }),
}));

// ═══════════════════════════════════════════════════════════════════
// IMAGE ANALYSIS STORE WITH HISTORY
// ═══════════════════════════════════════════════════════════════════

interface ImageAnalysisStore {
  uploadedImage: string | null;
  analyzedImage: AnalyzedImage | null;
  isAnalyzing: boolean;
  analysisError: string | null;
  variationModifiers: string[];
  
  // Analysis history
  analysisHistory: AnalyzedImage[];
  maxAnalysisHistory: number;
  
  // Comparison mode
  compareMode: boolean;
  compareImages: [AnalyzedImage | null, AnalyzedImage | null];
  
  // New comparison fields
  comparisonMode: boolean;
  selectedForComparison: string[];
  
  setUploadedImage: (image: string | null) => void;
  setAnalyzedImage: (analysis: AnalyzedImage | null) => void;
  setIsAnalyzing: (analyzing: boolean) => void;
  setAnalysisError: (error: string | null) => void;
  addVariationModifier: (modifier: string) => void;
  removeVariationModifier: (modifier: string) => void;
  clearVariationModifiers: () => void;
  
  // History actions
  addToAnalysisHistory: (analysis: AnalyzedImage) => void;
  clearAnalysisHistory: () => void;
  loadFromHistory: (index: number) => void;
  
  // Comparison actions
  setCompareMode: (enabled: boolean) => void;
  setCompareImage: (slot: 0 | 1, image: AnalyzedImage | null) => void;
  
  // New comparison actions
  toggleComparisonMode: () => void;
  toggleImageForComparison: (id: string) => void;
}

export const useImageAnalysisStore = create<ImageAnalysisStore>()(
  persist(
    (set, get) => ({
      uploadedImage: null,
      analyzedImage: null,
      isAnalyzing: false,
      analysisError: null,
      variationModifiers: [],
      analysisHistory: [],
      maxAnalysisHistory: 20,
      compareMode: false,
      compareImages: [null, null],
      comparisonMode: false,
      selectedForComparison: [],
      
      setUploadedImage: (image) => set({ uploadedImage: image }),
      setAnalyzedImage: (analysis) => {
        if (analysis) {
          const state = get();
          const newHistory = [analysis, ...state.analysisHistory].slice(0, state.maxAnalysisHistory);
          set({ analyzedImage: analysis, analysisHistory: newHistory });
        } else {
          set({ analyzedImage: analysis });
        }
      },
      setIsAnalyzing: (analyzing) => set({ isAnalyzing: analyzing }),
      setAnalysisError: (error) => set({ analysisError: error }),
      addVariationModifier: (modifier) =>
        set((state) => ({
          variationModifiers: [...state.variationModifiers, modifier],
        })),
      removeVariationModifier: (modifier) =>
        set((state) => ({
          variationModifiers: state.variationModifiers.filter((m) => m !== modifier),
        })),
      clearVariationModifiers: () => set({ variationModifiers: [] }),
      
      addToAnalysisHistory: (analysis) =>
        set((state) => ({
          analysisHistory: [analysis, ...state.analysisHistory].slice(0, state.maxAnalysisHistory),
        })),
      clearAnalysisHistory: () => set({ analysisHistory: [] }),
      loadFromHistory: (index) => {
        const state = get();
        const analysis = state.analysisHistory[index];
        if (analysis) {
          set({ 
            analyzedImage: analysis,
            uploadedImage: analysis.originalUrl,
          });
        }
      },
      
      setCompareMode: (enabled) => set({ compareMode: enabled }),
      setCompareImage: (slot, image) =>
        set((state) => {
          const newCompareImages = [...state.compareImages] as [AnalyzedImage | null, AnalyzedImage | null];
          newCompareImages[slot] = image;
          return { compareImages: newCompareImages };
        }),
      
      toggleComparisonMode: () => set((state) => ({ comparisonMode: !state.comparisonMode })),
      toggleImageForComparison: (id) => set((state) => {
        const isSelected = state.selectedForComparison.includes(id);
        if (isSelected) {
          return { selectedForComparison: state.selectedForComparison.filter((i) => i !== id) };
        }
        // Max 2 images for comparison
        if (state.selectedForComparison.length >= 2) {
          return { selectedForComparison: [...state.selectedForComparison.slice(1), id] };
        }
        return { selectedForComparison: [...state.selectedForComparison, id] };
      }),
    }),
    {
      name: "image-analysis-storage",
      partialize: (state) => ({
        analysisHistory: state.analysisHistory,
      }),
    }
  )
);

// ═══════════════════════════════════════════════════════════════════
// PROMPT HISTORY STORE
// ═══════════════════════════════════════════════════════════════════

export interface PromptHistoryItem {
  id: string;
  prompt: string;
  negativePrompt?: string;
  provider: string;
  config: PromptConfig;
  createdAt: string;
  isFavorite: boolean;
}

interface PromptHistoryStore {
  history: PromptHistoryItem[];
  maxHistory: number;
  
  addToHistory: (item: Omit<PromptHistoryItem, "id" | "createdAt" | "isFavorite">) => void;
  removeFromHistory: (id: string) => void;
  clearHistory: () => void;
  toggleFavorite: (id: string) => void;
  getFavorites: () => PromptHistoryItem[];
  exportHistory: () => string;
  importHistory: (data: string) => boolean;
}

export const usePromptHistoryStore = create<PromptHistoryStore>()(
  persist(
    (set, get) => ({
      history: [],
      maxHistory: 50,
      
      addToHistory: (item) =>
        set((state) => {
          const newItem: PromptHistoryItem = {
            ...item,
            id: `history_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
            createdAt: new Date().toISOString(),
            isFavorite: false,
          };
          
          // Son 50 kaydı tut, en yenisi başta
          const updatedHistory = [newItem, ...state.history].slice(0, state.maxHistory);
          return { history: updatedHistory };
        }),
      
      removeFromHistory: (id) =>
        set((state) => ({
          history: state.history.filter((h) => h.id !== id),
        })),
      
      clearHistory: () => set({ history: [] }),
      
      toggleFavorite: (id) =>
        set((state) => ({
          history: state.history.map((h) =>
            h.id === id ? { ...h, isFavorite: !h.isFavorite } : h
          ),
        })),
      
      getFavorites: () => {
        return get().history.filter((h) => h.isFavorite);
      },
      
      exportHistory: () => {
        const data = {
          version: "1.0",
          exportedAt: new Date().toISOString(),
          history: get().history,
        };
        return JSON.stringify(data, null, 2);
      },
      
      importHistory: (data: string) => {
        try {
          const parsed = JSON.parse(data);
          if (parsed.history && Array.isArray(parsed.history)) {
            set({ history: parsed.history });
            return true;
          }
          return false;
        } catch {
          return false;
        }
      },
    }),
    {
      name: "prompt-history-storage",
    }
  )
);

// ═══════════════════════════════════════════════════════════════════
// UI STORE
// ═══════════════════════════════════════════════════════════════════

interface UIStore {
  currentPage: 
    | "home" 
    | "explore" 
    | "create-subject" 
    | "create-environment" 
    | "create-lighting" 
    | "create-camera" 
    | "create-style" 
    | "create-negative" 
    | "create-advanced"
    | "analyzer" 
    | "assets" 
    | "guide" 
    | "templates" 
    | "moodboards" 
    | "style-creator" 
    | "chat" 
    | "tasks";
  sidebarOpen: boolean;
  assetBrowserOpen: boolean;
  activePanel: string | null;
  theme: "dark" | "light" | "dim";
  
  setCurrentPage: (page: UIStore["currentPage"]) => void;
  setSidebarOpen: (open: boolean) => void;
  setAssetBrowserOpen: (open: boolean) => void;
  setActivePanel: (panel: string | null) => void;
  setTheme: (theme: "dark" | "light" | "dim") => void;
}

export const useUIStore = create<UIStore>()(
  persist(
    (set) => ({
      currentPage: "create-subject",
      sidebarOpen: true,
      assetBrowserOpen: false,
      activePanel: "scene",
      theme: "dark",
      
      setCurrentPage: (page) => set({ currentPage: page }),
      setSidebarOpen: (open) => set({ sidebarOpen: open }),
      setAssetBrowserOpen: (open) => set({ assetBrowserOpen: open }),
      setActivePanel: (panel) => set({ activePanel: panel }),
      setTheme: (theme) => set({ theme: theme }),
    }),
    {
      name: "ui-storage",
    }
  )
);
