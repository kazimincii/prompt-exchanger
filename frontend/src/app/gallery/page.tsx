'use client';

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Search, Grid, List, Plus, Download, Heart, Share2, Filter, X } from 'lucide-react';
import { PageLayout } from '@/components/layout';
import { useProtectedRoute } from '@/hooks/useProtectedRoute';
import { useDebounce } from '@/hooks/useDebounce';
import { cn } from '@/lib/utils';

interface GalleryItem {
  id: string;
  title: string;
  imageUrl: string;
  prompt: string;
  provider: string;
  tags: string[];
  likes: number;
  downloads: number;
  isLiked: boolean;
  createdAt: string;
}

const mockItems: GalleryItem[] = [
  {
    id: '1',
    title: 'Cyberpunk Cityscape',
    imageUrl: 'https://images.unsplash.com/photo-1573455494060-c5595004fb6c?w=400',
    prompt: 'A futuristic cyberpunk cityscape at night with neon lights',
    provider: 'midjourney',
    tags: ['cyberpunk', 'city', 'neon'],
    likes: 245,
    downloads: 89,
    isLiked: false,
    createdAt: '2024-01-15T10:30:00Z',
  },
  {
    id: '2',
    title: 'Fantasy Forest',
    imageUrl: 'https://images.unsplash.com/photo-1518837695005-2083093ee35b?w=400',
    prompt: 'Magical forest with glowing mushrooms',
    provider: 'dalle',
    tags: ['fantasy', 'forest', 'magical'],
    likes: 189,
    downloads: 67,
    isLiked: true,
    createdAt: '2024-01-14T15:45:00Z',
  },
  {
    id: '3',
    title: 'Abstract Art',
    imageUrl: 'https://images.unsplash.com/photo-1567095761054-7a02e69e5c43?w=400',
    prompt: 'Swirling colors of gold and blue',
    provider: 'stable-diffusion',
    tags: ['abstract', 'colorful'],
    likes: 156,
    downloads: 45,
    isLiked: false,
    createdAt: '2024-01-13T09:20:00Z',
  },
  {
    id: '4',
    title: 'Space Station',
    imageUrl: 'https://images.unsplash.com/photo-1446776811953-b23d57bd21aa?w=400',
    prompt: 'Retro sci-fi space station',
    provider: 'midjourney',
    tags: ['space', 'scifi', 'retro'],
    likes: 312,
    downloads: 123,
    isLiked: false,
    createdAt: '2024-01-12T14:10:00Z',
  },
];

export default function GalleryPage() {
  const { isLoading: authLoading } = useProtectedRoute({ requireAuth: true });
  const [items, setItems] = useState<GalleryItem[]>(mockItems);
  const [searchQuery, setSearchQuery] = useState('');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [selectedTags, setSelectedTags] = useState<string[]>([]);

  const debouncedSearch = useDebounce(searchQuery, 300);

  const allTags = Array.from(new Set(items.flatMap(item => item.tags)));

  const filteredItems = items.filter(item => {
    const matchesSearch = item.title.toLowerCase().includes(debouncedSearch.toLowerCase()) ||
                         item.prompt.toLowerCase().includes(debouncedSearch.toLowerCase());
    const matchesTags = selectedTags.length === 0 || 
                       selectedTags.some(tag => item.tags.includes(tag));
    return matchesSearch && matchesTags;
  });

  const handleLike = (id: string) => {
    setItems(prev => prev.map(item => 
      item.id === id 
        ? { ...item, isLiked: !item.isLiked, likes: item.isLiked ? item.likes - 1 : item.likes + 1 }
        : item
    ));
  };

  const toggleTag = (tag: string) => {
    setSelectedTags(prev => 
      prev.includes(tag) ? prev.filter(t => t !== tag) : [...prev, tag]
    );
  };

  if (authLoading) {
    return (
      <PageLayout>
        <div className="flex items-center justify-center min-h-screen">
          <div className="animate-spin w-12 h-12 border-4 border-brand-primary border-t-transparent rounded-full" />
        </div>
      </PageLayout>
    );
  }

  return (
    <PageLayout>
      <section className="w-full px-6 py-10">
        <div className="max-w-7xl mx-auto">
          {/* Header */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
            <div>
              <h1 className="text-3xl font-bold text-[var(--color-text-strong)] mb-2">Galeri</h1>
              <p className="text-[var(--color-text-muted)]">AI ile oluşturduğunuz görselleri keşfedin</p>
            </div>
            <div className="flex items-center gap-3">
              <button className="flex items-center gap-2 px-4 py-2 bg-[var(--color-accent)] text-white rounded-lg hover:opacity-90 transition">
                <Plus className="w-4 h-4" />
                Yeni Görsel
              </button>
              <div className="flex items-center border border-[var(--color-border-subtle)] rounded-lg overflow-hidden">
                <button
                  onClick={() => setViewMode('grid')}
                  className={cn(
                    'p-2 transition-colors',
                    viewMode === 'grid' 
                      ? 'bg-[var(--color-accent-soft)] text-[var(--color-accent)]' 
                      : 'text-[var(--color-text-muted)] hover:bg-[var(--color-surface-1)]'
                  )}
                >
                  <Grid className="w-4 h-4" />
                </button>
                <button
                  onClick={() => setViewMode('list')}
                  className={cn(
                    'p-2 transition-colors',
                    viewMode === 'list' 
                      ? 'bg-[var(--color-accent-soft)] text-[var(--color-accent)]' 
                      : 'text-[var(--color-text-muted)] hover:bg-[var(--color-surface-1)]'
                  )}
                >
                  <List className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>

          {/* Search & Filters */}
          <div className="glass rounded-2xl border border-white/10 p-4 mb-6">
            <div className="flex flex-col md:flex-row gap-4">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[var(--color-text-muted)]" />
                <input
                  type="text"
                  placeholder="Görsel ara..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 rounded-lg border border-[var(--color-border-subtle)] bg-[var(--color-surface-0)] text-[var(--color-text-default)] placeholder:text-[var(--color-text-muted)] focus:outline-none focus:ring-2 focus:ring-[var(--color-accent)]"
                />
              </div>
              <div className="flex items-center gap-2 flex-wrap">
                {allTags.map(tag => (
                  <button
                    key={tag}
                    onClick={() => toggleTag(tag)}
                    className={cn(
                      'px-3 py-1 rounded-full text-sm transition-colors',
                      selectedTags.includes(tag)
                        ? 'bg-[var(--color-accent)] text-white'
                        : 'bg-[var(--color-surface-1)] text-[var(--color-text-muted)] hover:bg-[var(--color-surface-2)]'
                    )}
                  >
                    #{tag}
                  </button>
                ))}
                {selectedTags.length > 0 && (
                  <button
                    onClick={() => setSelectedTags([])}
                    className="p-1 rounded-full hover:bg-[var(--color-surface-2)] text-[var(--color-text-muted)]"
                  >
                    <X className="w-4 h-4" />
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Gallery Grid */}
          {filteredItems.length === 0 ? (
            <div className="text-center py-16">
              <Search className="w-12 h-12 mx-auto text-[var(--color-text-muted)] mb-4" />
              <h3 className="text-lg font-medium text-[var(--color-text-strong)] mb-2">Sonuç bulunamadı</h3>
              <p className="text-[var(--color-text-muted)]">Arama kriterlerinizi değiştirmeyi deneyin</p>
            </div>
          ) : (
            <div className={cn(
              viewMode === 'grid' 
                ? 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6'
                : 'space-y-4'
            )}>
              {filteredItems.map((item, index) => (
                <motion.div
                  key={item.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.1 }}
                  className={cn(
                    'group glass rounded-2xl border border-white/10 overflow-hidden',
                    viewMode === 'list' && 'flex'
                  )}
                >
                  <div className={cn(
                    'relative overflow-hidden',
                    viewMode === 'grid' ? 'aspect-square' : 'w-48 h-32 flex-shrink-0'
                  )}>
                    <img
                      src={item.imageUrl}
                      alt={item.title}
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                    <div className="absolute bottom-2 left-2 right-2 flex justify-between opacity-0 group-hover:opacity-100 transition-opacity">
                      <button 
                        onClick={() => handleLike(item.id)}
                        className={cn(
                          'p-2 rounded-lg backdrop-blur-sm transition-colors',
                          item.isLiked 
                            ? 'bg-red-500/80 text-white' 
                            : 'bg-black/50 text-white hover:bg-black/70'
                        )}
                      >
                        <Heart className={cn('w-4 h-4', item.isLiked && 'fill-current')} />
                      </button>
                      <div className="flex gap-1">
                        <button className="p-2 rounded-lg bg-black/50 backdrop-blur-sm text-white hover:bg-black/70 transition-colors">
                          <Download className="w-4 h-4" />
                        </button>
                        <button className="p-2 rounded-lg bg-black/50 backdrop-blur-sm text-white hover:bg-black/70 transition-colors">
                          <Share2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                  <div className="p-4 flex-1">
                    <h3 className="font-semibold text-[var(--color-text-strong)] mb-1">{item.title}</h3>
                    <p className="text-sm text-[var(--color-text-muted)] line-clamp-2 mb-3">{item.prompt}</p>
                    <div className="flex items-center justify-between text-xs text-[var(--color-text-muted)]">
                      <div className="flex items-center gap-3">
                        <span className="flex items-center gap-1">
                          <Heart className="w-3 h-3" /> {item.likes}
                        </span>
                        <span className="flex items-center gap-1">
                          <Download className="w-3 h-3" /> {item.downloads}
                        </span>
                      </div>
                      <span className="px-2 py-0.5 rounded bg-[var(--color-surface-1)] capitalize">
                        {item.provider}
                      </span>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          )}
        </div>
      </section>
    </PageLayout>
  );
}
