'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Wand2, Settings, Download, Share2, Save, 
  Copy, Shuffle, Zap, Image as ImageIcon, Loader2,
  Plus, X, RefreshCw, Sparkles
} from 'lucide-react';
import { PageLayout } from '@/components/layout';
import { useLocalStorage } from '@/hooks/useLocalStorage';
import { cn } from '@/lib/utils';

interface GenerationSettings {
  provider: 'midjourney' | 'dalle' | 'stable-diffusion';
  model: string;
  aspectRatio: string;
  quality: string;
  steps: number;
  guidance: number;
}

interface GeneratedImage {
  id: string;
  url: string;
  prompt: string;
  settings: GenerationSettings;
  createdAt: string;
  status: 'generating' | 'completed' | 'error';
}

const defaultSettings: GenerationSettings = {
  provider: 'midjourney',
  model: 'v6',
  aspectRatio: '1:1',
  quality: 'standard',
  steps: 50,
  guidance: 7.5,
};

const providerModels: Record<string, string[]> = {
  midjourney: ['v6', 'v5.2', 'v5.1', 'niji'],
  dalle: ['dall-e-3', 'dall-e-2'],
  'stable-diffusion': ['xl-1.0', 'v2.1', 'v1.5'],
};

const aspectRatios = [
  { value: '1:1', label: 'Kare' },
  { value: '16:9', label: 'Geniş' },
  { value: '9:16', label: 'Dikey' },
  { value: '4:3', label: 'Klasik' },
];

const promptPresets = [
  { category: 'Stil', presets: ['oil painting', 'watercolor', 'digital art', 'photorealistic', 'anime'] },
  { category: 'Işık', presets: ['golden hour', 'dramatic lighting', 'soft light', 'neon', 'cinematic'] },
  { category: 'Kalite', presets: ['highly detailed', '8k resolution', 'masterpiece', 'award winning'] },
];

export default function BuilderPage() {
  const [prompt, setPrompt] = useState('');
  const [negativePrompt, setNegativePrompt] = useState('');
  const [settings, setSettings] = useLocalStorage('builder-settings', defaultSettings);
  const [generatedImages, setGeneratedImages] = useState<GeneratedImage[]>([]);
  const [isGenerating, setIsGenerating] = useState(false);
  const [showPresets, setShowPresets] = useState(false);

  const handleGenerate = async () => {
    if (!prompt.trim()) return;

    setIsGenerating(true);
    const newImage: GeneratedImage = {
      id: Date.now().toString(),
      url: 'https://images.unsplash.com/photo-1573455494060-c5595004fb6c?w=512',
      prompt,
      settings: { ...settings },
      createdAt: new Date().toISOString(),
      status: 'generating',
    };

    setGeneratedImages(prev => [newImage, ...prev]);

    // Simulate generation
    setTimeout(() => {
      setGeneratedImages(prev => 
        prev.map(img => 
          img.id === newImage.id 
            ? { ...img, status: 'completed' as const }
            : img
        )
      );
      setIsGenerating(false);
    }, 3000);
  };

  const addPresetToPrompt = (preset: string) => {
    setPrompt(prev => prev ? `${prev}, ${preset}` : preset);
  };

  const generateRandomPrompt = () => {
    const subjects = ['a majestic dragon', 'a futuristic city', 'a magical forest', 'a space station'];
    const styles = ['cyberpunk style', 'fantasy art', 'photorealistic', 'anime style'];
    const lighting = ['dramatic lighting', 'soft lighting', 'neon lights', 'golden hour'];
    
    const random = (arr: string[]) => arr[Math.floor(Math.random() * arr.length)];
    setPrompt(`${random(subjects)} in ${random(styles)} with ${random(lighting)}`);
  };

  const copyPrompt = () => {
    navigator.clipboard.writeText(prompt);
  };

  return (
    <PageLayout>
      <section className="w-full px-6 py-10">
        <div className="max-w-7xl mx-auto">
          {/* Header */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
            <div>
              <h1 className="text-3xl font-bold text-[var(--color-text-strong)] mb-2">AI Görsel Oluşturucu</h1>
              <p className="text-[var(--color-text-muted)]">Metinlerinizi etkileyici görsellere dönüştürün</p>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={() => setShowPresets(!showPresets)}
                className={cn(
                  'flex items-center gap-2 px-3 py-2 rounded-lg border transition-colors',
                  showPresets 
                    ? 'border-[var(--color-accent)] bg-[var(--color-accent-soft)] text-[var(--color-accent)]'
                    : 'border-[var(--color-border)] hover:bg-[var(--color-surface-1)]'
                )}
              >
                <Zap className="w-4 h-4" />
                Presets
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Left Panel - Prompt & Settings */}
            <div className="lg:col-span-1 space-y-6">
              {/* Prompt Input */}
              <div className="glass rounded-2xl border border-white/10 p-6">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-semibold text-[var(--color-text-strong)]">Prompt</h3>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={generateRandomPrompt}
                      className="p-2 rounded-lg hover:bg-[var(--color-surface-1)] text-[var(--color-text-muted)] transition-colors"
                      title="Rastgele prompt"
                    >
                      <Shuffle className="w-4 h-4" />
                    </button>
                    <button
                      onClick={copyPrompt}
                      className="p-2 rounded-lg hover:bg-[var(--color-surface-1)] text-[var(--color-text-muted)] transition-colors"
                      title="Kopyala"
                    >
                      <Copy className="w-4 h-4" />
                    </button>
                  </div>
                </div>
                
                <textarea
                  value={prompt}
                  onChange={(e) => setPrompt(e.target.value)}
                  placeholder="Oluşturmak istediğiniz görseli detaylı olarak açıklayın..."
                  className="w-full h-32 p-3 rounded-lg border border-[var(--color-border-subtle)] bg-[var(--color-surface-0)] text-[var(--color-text-default)] placeholder:text-[var(--color-text-muted)] focus:outline-none focus:ring-2 focus:ring-[var(--color-accent)] resize-none"
                />
                
                <div className="mt-2 text-xs text-[var(--color-text-muted)]">
                  {prompt.length}/500 karakter
                </div>
              </div>

              {/* Negative Prompt */}
              <div className="glass rounded-2xl border border-white/10 p-6">
                <h3 className="text-lg font-semibold text-[var(--color-text-strong)] mb-4">Negatif Prompt</h3>
                <textarea
                  value={negativePrompt}
                  onChange={(e) => setNegativePrompt(e.target.value)}
                  placeholder="İstemediğiniz öğeleri belirtin..."
                  className="w-full h-24 p-3 rounded-lg border border-[var(--color-border-subtle)] bg-[var(--color-surface-0)] text-[var(--color-text-default)] placeholder:text-[var(--color-text-muted)] focus:outline-none focus:ring-2 focus:ring-[var(--color-accent)] resize-none"
                />
              </div>

              {/* Provider & Model */}
              <div className="glass rounded-2xl border border-white/10 p-6">
                <h3 className="text-lg font-semibold text-[var(--color-text-strong)] mb-4">Model Seçimi</h3>
                
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-[var(--color-text-default)] mb-2">Provider</label>
                    <div className="grid grid-cols-3 gap-2">
                      {(['midjourney', 'dalle', 'stable-diffusion'] as const).map((provider) => (
                        <button
                          key={provider}
                          onClick={() => setSettings(prev => ({ ...prev, provider, model: providerModels[provider][0] }))}
                          className={cn(
                            'p-2 rounded-lg border text-sm transition-colors capitalize',
                            settings.provider === provider
                              ? 'border-[var(--color-accent)] bg-[var(--color-accent-soft)] text-[var(--color-accent)]'
                              : 'border-[var(--color-border-subtle)] hover:bg-[var(--color-surface-1)]'
                          )}
                        >
                          {provider.replace('-', ' ')}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-[var(--color-text-default)] mb-2">Model</label>
                    <select
                      value={settings.model}
                      onChange={(e) => setSettings(prev => ({ ...prev, model: e.target.value }))}
                      className="w-full p-2 rounded-lg border border-[var(--color-border-subtle)] bg-[var(--color-surface-0)] text-[var(--color-text-default)] focus:outline-none focus:ring-2 focus:ring-[var(--color-accent)]"
                    >
                      {providerModels[settings.provider].map((model) => (
                        <option key={model} value={model}>{model}</option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-[var(--color-text-default)] mb-2">En Boy Oranı</label>
                    <div className="grid grid-cols-4 gap-2">
                      {aspectRatios.map((ratio) => (
                        <button
                          key={ratio.value}
                          onClick={() => setSettings(prev => ({ ...prev, aspectRatio: ratio.value }))}
                          className={cn(
                            'p-2 rounded-lg border text-xs transition-colors',
                            settings.aspectRatio === ratio.value
                              ? 'border-[var(--color-accent)] bg-[var(--color-accent-soft)] text-[var(--color-accent)]'
                              : 'border-[var(--color-border-subtle)] hover:bg-[var(--color-surface-1)]'
                          )}
                        >
                          {ratio.label}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              {/* Generate Button */}
              <button
                onClick={handleGenerate}
                disabled={!prompt.trim() || isGenerating}
                className="w-full flex items-center justify-center gap-2 py-4 px-6 bg-[var(--color-accent)] text-white rounded-xl font-semibold hover:opacity-90 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
              >
                {isGenerating ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin" />
                    Oluşturuluyor...
                  </>
                ) : (
                  <>
                    <Sparkles className="w-5 h-5" />
                    Görsel Oluştur
                  </>
                )}
              </button>
            </div>

            {/* Right Panel - Generated Images */}
            <div className="lg:col-span-2">
              {generatedImages.length === 0 ? (
                <div className="h-96 glass rounded-2xl border border-white/10 flex flex-col items-center justify-center text-center p-8">
                  <ImageIcon className="w-16 h-16 text-[var(--color-text-muted)] mb-4" />
                  <h3 className="text-lg font-medium text-[var(--color-text-strong)] mb-2">
                    Henüz görsel oluşturulmadı
                  </h3>
                  <p className="text-[var(--color-text-muted)]">
                    Bir prompt yazın ve &quot;Görsel Oluştur&quot; butonuna tıklayın
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {generatedImages.map((image) => (
                    <motion.div
                      key={image.id}
                      initial={{ opacity: 0, scale: 0.9 }}
                      animate={{ opacity: 1, scale: 1 }}
                      className="group glass rounded-2xl border border-white/10 overflow-hidden"
                    >
                      <div className="aspect-square relative">
                        {image.status === 'generating' ? (
                          <div className="absolute inset-0 flex items-center justify-center bg-[var(--color-surface-1)]">
                            <div className="text-center">
                              <Loader2 className="w-8 h-8 animate-spin mx-auto mb-4 text-[var(--color-accent)]" />
                              <p className="text-sm text-[var(--color-text-muted)]">Oluşturuluyor...</p>
                            </div>
                          </div>
                        ) : (
                          <>
                            <img
                              src={image.url}
                              alt={image.prompt}
                              className="w-full h-full object-cover"
                            />
                            <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                            <div className="absolute bottom-2 left-2 right-2 flex justify-between opacity-0 group-hover:opacity-100 transition-opacity">
                              <div className="flex gap-2">
                                <button className="p-2 rounded-lg bg-black/50 backdrop-blur-sm text-white hover:bg-black/70 transition-colors">
                                  <Download className="w-4 h-4" />
                                </button>
                                <button className="p-2 rounded-lg bg-black/50 backdrop-blur-sm text-white hover:bg-black/70 transition-colors">
                                  <Share2 className="w-4 h-4" />
                                </button>
                              </div>
                              <span className="px-2 py-1 rounded bg-black/50 backdrop-blur-sm text-white text-xs capitalize">
                                {image.settings.provider}
                              </span>
                            </div>
                          </>
                        )}
                      </div>
                      
                      <div className="p-4">
                        <p className="text-sm text-[var(--color-text-default)] line-clamp-2 mb-2">
                          {image.prompt}
                        </p>
                        <div className="flex items-center justify-between text-xs text-[var(--color-text-muted)]">
                          <span>{new Date(image.createdAt).toLocaleTimeString('tr-TR')}</span>
                          <span>{image.settings.model}</span>
                        </div>
                      </div>
                    </motion.div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Presets Panel */}
          <AnimatePresence>
            {showPresets && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="mt-6 glass rounded-2xl border border-white/10 p-6"
              >
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-semibold text-[var(--color-text-strong)]">Prompt Presets</h3>
                  <button
                    onClick={() => setShowPresets(false)}
                    className="p-1 rounded hover:bg-[var(--color-surface-1)] text-[var(--color-text-muted)]"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  {promptPresets.map((category) => (
                    <div key={category.category}>
                      <h4 className="text-sm font-medium text-[var(--color-text-strong)] mb-3">
                        {category.category}
                      </h4>
                      <div className="flex flex-wrap gap-2">
                        {category.presets.map((preset) => (
                          <button
                            key={preset}
                            onClick={() => addPresetToPrompt(preset)}
                            className="px-3 py-1 rounded-full text-sm bg-[var(--color-surface-1)] text-[var(--color-text-default)] hover:bg-[var(--color-surface-2)] transition-colors"
                          >
                            {preset}
                          </button>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </section>
    </PageLayout>
  );
}
