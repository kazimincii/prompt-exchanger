"use client";

import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { 
  Plus, 
  Search, 
  Trash2, 
  Edit, 
  Copy,
  Download,
  Upload,
  MoreVertical,
  Sparkles,
  Palette,
  Wand2
} from "lucide-react";
import { Button, Input, Card, Select, Modal } from "@/components/ui";
import { useTemplateStore, usePromptConfigStore } from "@/store";
import { Template } from "@/types";
import { cn } from "@/lib/utils";

const PROVIDER_OPTIONS = [
  { value: "midjourney", label: "Midjourney", icon: "🎨" },
  { value: "dalle", label: "DALL-E", icon: "🖼️" },
  { value: "stable-diffusion", label: "Stable Diffusion", icon: "🎭" },
  { value: "gemini", label: "Gemini", icon: "✨" },
  { value: "kling", label: "Kling AI", icon: "🎬" },
  { value: "leonardo", label: "Leonardo", icon: "🦁" },
  { value: "generic", label: "Generic", icon: "📝" },
];

export default function AdminTemplatesPage() {
  const { templates, addTemplate, updateTemplate, deleteTemplate } = useTemplateStore();
  const { setConfig } = usePromptConfigStore();
  
  const [search, setSearch] = useState("");
  const [providerFilter, setProviderFilter] = useState<string>("all");
  const [editingTemplate, setEditingTemplate] = useState<Template | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isCreating, setIsCreating] = useState(false);

  // Form state
  const [formData, setFormData] = useState({
    name: "",
    description: "",
    provider: "midjourney",
    config: "",
    tags: [] as string[],
  });

  const handleCreate = () => {
    setIsCreating(true);
    setEditingTemplate(null);
    setFormData({
      name: "",
      description: "",
      provider: "midjourney",
      config: JSON.stringify({}, null, 2),
      tags: [],
    });
    setIsModalOpen(true);
  };

  const handleEdit = (template: Template) => {
    setIsCreating(false);
    setEditingTemplate(template);
    setFormData({
      name: template.name,
      description: template.description || "",
      provider: template.provider || "flux",
      config: JSON.stringify(template.config, null, 2),
      tags: template.tags || [],
    });
    setIsModalOpen(true);
  };

  const handleSave = () => {
    try {
      const configObj = JSON.parse(formData.config);
      
      if (isCreating) {
        addTemplate({
          name: formData.name,
          description: formData.description,
          provider: formData.provider as Template["provider"],
          config: configObj,
          tags: formData.tags,
        });
      } else if (editingTemplate) {
        updateTemplate(editingTemplate.id, {
          name: formData.name,
          description: formData.description,
          provider: formData.provider as Template["provider"],
          config: configObj,
          tags: formData.tags,
        });
      }
      setIsModalOpen(false);
    } catch (error) {
      alert("Geçersiz JSON formatı!");
    }
  };

  const handleDelete = (id: string) => {
    if (!confirm("Bu template'i silmek istediğinizden emin misiniz?")) return;
    deleteTemplate(id);
  };

  const handleLoadTemplate = (template: Template) => {
    setConfig(template.config);
    alert(`"${template.name}" template'i yüklendi!`);
  };

  const handleExport = () => {
    const data = JSON.stringify(templates, null, 2);
    const blob = new Blob([data], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "templates-export.json";
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImport = () => {
    const input = document.createElement("input");
    input.type = "file";
    input.accept = ".json";
    input.onchange = async (e) => {
      const file = (e.target as HTMLInputElement).files?.[0];
      if (!file) return;
      
      try {
        const text = await file.text();
        const imported = JSON.parse(text);
        
        if (Array.isArray(imported)) {
          imported.forEach((t: Omit<Template, "id" | "createdAt" | "updatedAt">) => {
            addTemplate(t);
          });
          alert(`${imported.length} template içe aktarıldı!`);
        }
      } catch (error) {
        alert("Geçersiz dosya formatı!");
      }
    };
    input.click();
  };

  const filteredTemplates = templates.filter((template) => {
    const matchesSearch =
      template.name.toLowerCase().includes(search.toLowerCase()) ||
      template.description?.toLowerCase().includes(search.toLowerCase());
    
    const matchesProvider =
      providerFilter === "all" || template.provider === providerFilter;
    
    return matchesSearch && matchesProvider;
  });

  const getProviderInfo = (provider: string) => {
    return PROVIDER_OPTIONS.find((p) => p.value === provider) || PROVIDER_OPTIONS[0];
  };

  return (
    <div className="min-h-screen bg-[#0a0a0c] p-8">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-white">Template Yönetimi</h1>
            <p className="text-zinc-400 mt-1">Prompt template'lerini yönet</p>
          </div>
          <div className="flex gap-3">
            <Button variant="ghost" onClick={handleImport} className="gap-2">
              <Upload className="w-4 h-4" />
              İçe Aktar
            </Button>
            <Button variant="ghost" onClick={handleExport} className="gap-2">
              <Download className="w-4 h-4" />
              Dışa Aktar
            </Button>
            <Button onClick={handleCreate} className="gap-2">
              <Plus className="w-4 h-4" />
              Yeni Template
            </Button>
          </div>
        </div>

        {/* Filters */}
        <Card className="p-4 mb-6">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500" />
              <Input
                placeholder="Template ara..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-10"
              />
            </div>
            <Select
              value={providerFilter}
              onChange={setProviderFilter}
              options={[
                { value: "all", label: "Tüm Providerlar" },
                ...PROVIDER_OPTIONS,
              ]}
              className="w-48"
            />
          </div>
        </Card>

        {/* Templates Grid */}
        {filteredTemplates.length === 0 ? (
          <Card className="p-12 text-center">
            <Sparkles className="w-12 h-12 text-zinc-600 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-zinc-400 mb-2">Template Bulunamadı</h3>
            <p className="text-zinc-500 mb-4">Henüz template oluşturulmamış veya filtrelemeyle eşleşen sonuç yok.</p>
            <Button onClick={handleCreate}>
              <Plus className="w-4 h-4 mr-2" />
              İlk Template'i Oluştur
            </Button>
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredTemplates.map((template) => {
              const providerInfo = getProviderInfo(template.provider || "flux");
              
              return (
                <motion.div
                  key={template.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="group"
                >
                  <Card className="p-5 h-full flex flex-col hover:border-indigo-500/30 transition-colors">
                    <div className="flex items-start justify-between mb-4">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-indigo-500/20 to-purple-500/20 flex items-center justify-center text-xl">
                          {providerInfo.icon}
                        </div>
                        <div>
                          <h3 className="font-semibold text-white">{template.name}</h3>
                          <span className="text-xs text-zinc-500">{providerInfo.label}</span>
                        </div>
                      </div>
                    </div>

                    {template.description && (
                      <p className="text-sm text-zinc-400 mb-4 line-clamp-2">
                        {template.description}
                      </p>
                    )}

                    {template.tags && template.tags.length > 0 && (
                      <div className="flex flex-wrap gap-1.5 mb-4">
                        {template.tags.slice(0, 3).map((tag) => (
                          <span
                            key={tag}
                            className="px-2 py-0.5 text-xs rounded-full bg-zinc-800 text-zinc-400"
                          >
                            {tag}
                          </span>
                        ))}
                        {template.tags.length > 3 && (
                          <span className="px-2 py-0.5 text-xs rounded-full bg-zinc-800 text-zinc-500">
                            +{template.tags.length - 3}
                          </span>
                        )}
                      </div>
                    )}

                    <div className="mt-auto pt-4 border-t border-zinc-800 flex items-center justify-between">
                      <span className="text-xs text-zinc-500">
                        {new Date(template.updatedAt).toLocaleDateString("tr-TR")}
                      </span>
                      <div className="flex gap-1">
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => handleLoadTemplate(template)}
                          title="Yükle"
                        >
                          <Wand2 className="w-4 h-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => handleEdit(template)}
                          title="Düzenle"
                        >
                          <Edit className="w-4 h-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => handleDelete(template.id)}
                          className="text-red-400 hover:text-red-300"
                          title="Sil"
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    </div>
                  </Card>
                </motion.div>
              );
            })}
          </div>
        )}

        {/* Edit/Create Modal */}
        <Modal
          isOpen={isModalOpen}
          onClose={() => setIsModalOpen(false)}
          title={isCreating ? "Yeni Template" : "Template Düzenle"}
          size="lg"
        >
          <div className="space-y-4">
            <Input
              label="Template Adı"
              value={formData.name}
              onChange={(e) =>
                setFormData((prev) => ({ ...prev, name: e.target.value }))
              }
              placeholder="örn: Cyberpunk Şehir"
            />
            
            <Input
              label="Açıklama"
              value={formData.description}
              onChange={(e) =>
                setFormData((prev) => ({ ...prev, description: e.target.value }))
              }
              placeholder="Template hakkında kısa açıklama"
            />
            
            <Select
              label="Provider"
              value={formData.provider}
              onChange={(val) =>
                setFormData((prev) => ({ ...prev, provider: val }))
              }
              options={PROVIDER_OPTIONS}
            />
            
            <div className="space-y-2">
              <label className="text-sm font-medium text-zinc-300">Config (JSON)</label>
              <textarea
                value={formData.config}
                onChange={(e) =>
                  setFormData((prev) => ({ ...prev, config: e.target.value }))
                }
                placeholder='{"scene": {...}, "environment": {...}}'
                rows={10}
                className="w-full rounded-xl border border-zinc-800 bg-zinc-900/50 px-4 py-3 text-sm text-white font-mono placeholder:text-zinc-600 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
              />
            </div>
            
            <div className="flex gap-3 pt-4">
              <Button
                variant="ghost"
                className="flex-1"
                onClick={() => setIsModalOpen(false)}
              >
                İptal
              </Button>
              <Button className="flex-1" onClick={handleSave}>
                {isCreating ? "Oluştur" : "Kaydet"}
              </Button>
            </div>
          </div>
        </Modal>
      </div>
    </div>
  );
}
