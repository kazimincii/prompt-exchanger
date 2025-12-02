"use client";

import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { 
  Plus, 
  Search, 
  Trash2, 
  Edit, 
  Eye, 
  EyeOff, 
  ExternalLink,
  MoreVertical,
  FileText,
  Calendar,
  Filter
} from "lucide-react";
import { apiClient } from "@/lib/api-client";
import { Button, Input, Card } from "@/components/ui";
import { AnimatePresence } from "framer-motion";
import { cn } from "@/lib/utils";

interface Page {
  id: string;
  title: string;
  slug: string;
  content: string;
  published: boolean;
  createdAt: string;
  updatedAt: string;
}

export default function AdminPagesPage() {
  const [pages, setPages] = useState<Page[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<"all" | "published" | "draft">("all");
  const [editingPage, setEditingPage] = useState<Page | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isCreating, setIsCreating] = useState(false);

  // Form state
  const [formData, setFormData] = useState({
    title: "",
    slug: "",
    content: "",
    published: false,
  });

  useEffect(() => {
    fetchPages();
  }, []);

  const fetchPages = async () => {
    try {
      setLoading(true);
      const { data } = await apiClient.get("/pages");
      setPages(data.pages || []);
    } catch (error) {
      console.error("Failed to fetch pages:", error);
      // Mock data for development
      setPages([
        {
          id: "1",
          title: "Ana Sayfa",
          slug: "home",
          content: '{"blocks": []}',
          published: true,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        },
        {
          id: "2",
          title: "Hakkımızda",
          slug: "about",
          content: '{"blocks": []}',
          published: true,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        },
        {
          id: "3",
          title: "Gizlilik Politikası",
          slug: "privacy",
          content: '{"blocks": []}',
          published: false,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleCreate = () => {
    setIsCreating(true);
    setEditingPage(null);
    setFormData({ title: "", slug: "", content: "", published: false });
    setIsModalOpen(true);
  };

  const handleEdit = (page: Page) => {
    setIsCreating(false);
    setEditingPage(page);
    setFormData({
      title: page.title,
      slug: page.slug,
      content: page.content,
      published: page.published,
    });
    setIsModalOpen(true);
  };

  const handleSave = async () => {
    try {
      if (isCreating) {
        await apiClient.post("/pages", formData);
      } else if (editingPage) {
        await apiClient.put(`/pages/${editingPage.id}`, formData);
      }
      setIsModalOpen(false);
      fetchPages();
    } catch (error) {
      console.error("Failed to save page:", error);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Bu sayfayı silmek istediğinizden emin misiniz?")) return;
    
    try {
      await apiClient.delete(`/pages/${id}`);
      setPages((prev) => prev.filter((p) => p.id !== id));
    } catch (error) {
      console.error("Failed to delete page:", error);
    }
  };

  const handleTogglePublish = async (page: Page) => {
    try {
      await apiClient.put(`/pages/${page.id}`, { published: !page.published });
      setPages((prev) =>
        prev.map((p) =>
          p.id === page.id ? { ...p, published: !p.published } : p
        )
      );
    } catch (error) {
      console.error("Failed to toggle publish:", error);
    }
  };

  const filteredPages = pages.filter((page) => {
    const matchesSearch =
      page.title.toLowerCase().includes(search.toLowerCase()) ||
      page.slug.toLowerCase().includes(search.toLowerCase());
    
    const matchesFilter =
      filter === "all" ||
      (filter === "published" && page.published) ||
      (filter === "draft" && !page.published);
    
    return matchesSearch && matchesFilter;
  });

  const generateSlug = (title: string) => {
    return title
      .toLowerCase()
      .replace(/[^\w\s-]/g, "")
      .replace(/\s+/g, "-")
      .replace(/-+/g, "-");
  };

  return (
    <div className="min-h-screen bg-[#0a0a0c] p-8">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-white">Sayfa Yönetimi</h1>
            <p className="text-zinc-400 mt-1">Site sayfalarını düzenle ve yönet</p>
          </div>
          <Button onClick={handleCreate} className="gap-2">
            <Plus className="w-4 h-4" />
            Yeni Sayfa
          </Button>
        </div>

        {/* Filters */}
        <Card className="p-4 mb-6">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500" />
              <Input
                placeholder="Sayfa ara..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-10"
              />
            </div>
            <div className="flex gap-2">
              <Button
                variant={filter === "all" ? "primary" : "ghost"}
                size="sm"
                onClick={() => setFilter("all")}
              >
                Tümü
              </Button>
              <Button
                variant={filter === "published" ? "primary" : "ghost"}
                size="sm"
                onClick={() => setFilter("published")}
              >
                Yayında
              </Button>
              <Button
                variant={filter === "draft" ? "primary" : "ghost"}
                size="sm"
                onClick={() => setFilter("draft")}
              >
                Taslak
              </Button>
            </div>
          </div>
        </Card>

        {/* Pages Table */}
        <Card className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-zinc-800">
                  <th className="text-left p-4 text-sm font-medium text-zinc-400">Sayfa</th>
                  <th className="text-left p-4 text-sm font-medium text-zinc-400">Slug</th>
                  <th className="text-left p-4 text-sm font-medium text-zinc-400">Durum</th>
                  <th className="text-left p-4 text-sm font-medium text-zinc-400">Güncelleme</th>
                  <th className="text-right p-4 text-sm font-medium text-zinc-400">İşlemler</th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr>
                    <td colSpan={5} className="p-8 text-center text-zinc-500">
                      Yükleniyor...
                    </td>
                  </tr>
                ) : filteredPages.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="p-8 text-center text-zinc-500">
                      Sayfa bulunamadı
                    </td>
                  </tr>
                ) : (
                  filteredPages.map((page) => (
                    <motion.tr
                      key={page.id}
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      className="border-b border-zinc-800/50 hover:bg-zinc-800/30 transition-colors"
                    >
                      <td className="p-4">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-lg bg-indigo-500/10 flex items-center justify-center">
                            <FileText className="w-5 h-5 text-indigo-400" />
                          </div>
                          <span className="font-medium text-white">{page.title}</span>
                        </div>
                      </td>
                      <td className="p-4">
                        <code className="px-2 py-1 rounded bg-zinc-800 text-zinc-400 text-sm">
                          /{page.slug}
                        </code>
                      </td>
                      <td className="p-4">
                        <span
                          className={cn(
                            "px-2 py-1 rounded-full text-xs font-medium",
                            page.published
                              ? "bg-emerald-500/10 text-emerald-400"
                              : "bg-amber-500/10 text-amber-400"
                          )}
                        >
                          {page.published ? "Yayında" : "Taslak"}
                        </span>
                      </td>
                      <td className="p-4 text-zinc-400 text-sm">
                        {new Date(page.updatedAt).toLocaleDateString("tr-TR")}
                      </td>
                      <td className="p-4">
                        <div className="flex items-center justify-end gap-2">
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => handleTogglePublish(page)}
                            title={page.published ? "Yayından Kaldır" : "Yayınla"}
                          >
                            {page.published ? (
                              <EyeOff className="w-4 h-4" />
                            ) : (
                              <Eye className="w-4 h-4" />
                            )}
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => handleEdit(page)}
                            title="Düzenle"
                          >
                            <Edit className="w-4 h-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => window.open(`/${page.slug}`, "_blank")}
                            title="Görüntüle"
                          >
                            <ExternalLink className="w-4 h-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => handleDelete(page.id)}
                            className="text-red-400 hover:text-red-300"
                            title="Sil"
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </div>
                      </td>
                    </motion.tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </Card>

        {/* Edit/Create Modal */}
        <AnimatePresence>
          {isModalOpen && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 p-4"
              onClick={() => setIsModalOpen(false)}
            >
              <motion.div
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.9, opacity: 0 }}
                onClick={(e) => e.stopPropagation()}
                className="bg-zinc-900 border border-zinc-800 rounded-2xl p-6 w-full max-w-lg"
              >
                <h2 className="text-xl font-bold text-white mb-6">
                  {isCreating ? "Yeni Sayfa" : "Sayfa Düzenle"}
                </h2>
                
                <div className="space-y-4">
                  <Input
                    label="Sayfa Başlığı"
                    value={formData.title}
                    onChange={(e) => {
                      setFormData((prev) => ({
                        ...prev,
                        title: e.target.value,
                        slug: isCreating ? generateSlug(e.target.value) : prev.slug,
                      }));
                    }}
                    placeholder="örn: Hakkımızda"
                  />
                  
                  <Input
                    label="Slug (URL)"
                    value={formData.slug}
                    onChange={(e) =>
                      setFormData((prev) => ({ ...prev, slug: e.target.value }))
                    }
                    placeholder="örn: hakkimizda"
                  />
                  
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-zinc-300">İçerik (JSON)</label>
                    <textarea
                      value={formData.content}
                      onChange={(e) =>
                        setFormData((prev) => ({ ...prev, content: e.target.value }))
                      }
                      placeholder='{"blocks": []}'
                      rows={6}
                      className="w-full rounded-xl border border-zinc-800 bg-zinc-900/50 px-4 py-3 text-sm text-white placeholder:text-zinc-600 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                    />
                  </div>
                  
                  <label className="flex items-center gap-3 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={formData.published}
                      onChange={(e) =>
                        setFormData((prev) => ({ ...prev, published: e.target.checked }))
                      }
                      className="w-5 h-5 rounded border-zinc-700 bg-zinc-800 text-indigo-500 focus:ring-indigo-500"
                    />
                    <span className="text-sm text-zinc-300">Yayınla</span>
                  </label>
                  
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
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
