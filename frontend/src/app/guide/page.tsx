'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { 
  Sparkles, ArrowLeft, Search, Book, Zap, Palette, 
  Image, Settings, Code, Layers, ChevronRight,
  Play, FileText, Video, ExternalLink, ThumbsUp, ThumbsDown
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { cn } from '@/lib/utils';

interface GuideSection {
  id: string;
  title: string;
  icon: React.ElementType;
  description: string;
  articles: GuideArticle[];
}

interface GuideArticle {
  id: string;
  title: string;
  description: string;
  readTime: string;
  type: 'article' | 'video' | 'tutorial';
  popular?: boolean;
}

const guideSections: GuideSection[] = [
  {
    id: 'getting-started',
    title: 'Başlangıç',
    icon: Play,
    description: 'FLUX AI PRO ile ilk adımlarınız',
    articles: [
      { id: 'intro', title: 'FLUX AI PRO Nedir?', description: 'Platform hakkında genel bilgi', readTime: '3 dk', type: 'article', popular: true },
      { id: 'first-prompt', title: 'İlk Promptunuzu Oluşturun', description: 'Adım adım ilk prompt rehberi', readTime: '5 dk', type: 'tutorial', popular: true },
      { id: 'interface', title: 'Arayüz Tanıtımı', description: 'Tüm özelliklerin tanıtımı', readTime: '8 dk', type: 'video' },
    ],
  },
  {
    id: 'builder',
    title: 'Builder',
    icon: Zap,
    description: 'Prompt oluşturma aracını kullanma',
    articles: [
      { id: 'builder-basics', title: 'Builder Temelleri', description: 'Temel kullanım ve özellikler', readTime: '6 dk', type: 'article' },
      { id: 'scene-setup', title: 'Sahne Ayarları', description: 'Ortam ve ışık ayarları', readTime: '5 dk', type: 'article' },
      { id: 'style-presets', title: 'Stil Presetleri', description: 'Hazır stil şablonları kullanma', readTime: '4 dk', type: 'tutorial' },
      { id: 'negative-prompts', title: 'Negatif Promptlar', description: 'İstenmeyen öğeleri hariç tutma', readTime: '5 dk', type: 'article' },
    ],
  },
  {
    id: 'analyzer',
    title: 'Görsel Analiz',
    icon: Image,
    description: 'Görsellerden prompt çıkarma',
    articles: [
      { id: 'upload-analyze', title: 'Görsel Yükleme ve Analiz', description: 'Görsellerinizi analiz edin', readTime: '4 dk', type: 'tutorial' },
      { id: 'reverse-prompt', title: 'Ters Prompt Mühendisliği', description: 'Görsellerden prompt oluşturma', readTime: '6 dk', type: 'article' },
    ],
  },
  {
    id: 'assets',
    title: 'Asset Kütüphanesi',
    icon: Layers,
    description: 'Hazır asset ve şablonlar',
    articles: [
      { id: 'asset-browser', title: 'Asset Tarayıcı', description: 'Kütüphaneyi kullanma', readTime: '4 dk', type: 'article' },
      { id: 'custom-assets', title: 'Özel Asset Ekleme', description: 'Kendi assetlerinizi ekleyin', readTime: '5 dk', type: 'tutorial' },
    ],
  },
  {
    id: 'providers',
    title: 'AI Sağlayıcıları',
    icon: Settings,
    description: 'Desteklenen AI platformları',
    articles: [
      { id: 'midjourney', title: 'Midjourney Entegrasyonu', description: 'Midjourney için optimize promptlar', readTime: '5 dk', type: 'article', popular: true },
      { id: 'dalle', title: 'DALL-E 3 Kullanımı', description: 'OpenAI DALL-E entegrasyonu', readTime: '5 dk', type: 'article' },
      { id: 'stable-diffusion', title: 'Stable Diffusion', description: 'SD modelleri için promptlar', readTime: '6 dk', type: 'article' },
    ],
  },
  {
    id: 'formats',
    title: 'Çıktı Formatları',
    icon: FileText,
    description: 'Export ve format seçenekleri',
    articles: [
      { id: 'export-options', title: 'Export Seçenekleri', description: 'JSON, TXT ve diğer formatlar', readTime: '3 dk', type: 'article' },
      { id: 'batch-export', title: 'Toplu Export', description: 'Birden fazla prompt export etme', readTime: '4 dk', type: 'tutorial' },
    ],
  },
  {
    id: 'advanced',
    title: 'İleri Seviye',
    icon: Code,
    description: 'Gelişmiş özellikler ve API',
    articles: [
      { id: 'api-usage', title: 'API Kullanımı', description: 'REST API entegrasyonu', readTime: '10 dk', type: 'article' },
      { id: 'webhooks', title: 'Webhook Ayarları', description: 'Otomatik bildirimler', readTime: '6 dk', type: 'article' },
      { id: 'workflows', title: 'İş Akışları', description: 'Otomatik iş akışları oluşturma', readTime: '8 dk', type: 'tutorial' },
    ],
  },
];

const typeIcons: Record<string, React.ElementType> = {
  article: FileText,
  video: Video,
  tutorial: Play,
};

export default function GuidePage() {
  const [searchQuery, setSearchQuery] = useState('');
  const [activeSection, setActiveSection] = useState<string | null>(null);

  const filteredSections = guideSections.map(section => ({
    ...section,
    articles: section.articles.filter(
      article =>
        article.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        article.description.toLowerCase().includes(searchQuery.toLowerCase())
    ),
  })).filter(section => section.articles.length > 0 || !searchQuery);

  const popularArticles = guideSections
    .flatMap(s => s.articles.filter(a => a.popular))
    .slice(0, 4);

  return (
    <div className="min-h-screen bg-surface-0">
      {/* Header */}
      <header className="sticky top-0 z-50 bg-surface-0/80 backdrop-blur-xl border-b border-border-subtle">
        <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-3">
            <Button variant="ghost" size="icon">
              <ArrowLeft className="w-5 h-5" />
            </Button>
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center">
                <Book className="w-4 h-4 text-white" />
              </div>
              <span className="font-semibold text-text-strong">Kullanım Kılavuzu</span>
            </div>
          </Link>
        </div>
      </header>

      <div className="max-w-6xl mx-auto px-4 py-8">
        <div className="flex gap-8">
          {/* Sidebar - Desktop */}
          <aside className="hidden lg:block w-64 flex-shrink-0">
            <div className="sticky top-24 space-y-1">
              {guideSections.map((section) => {
                const Icon = section.icon;
                return (
                  <button
                    key={section.id}
                    onClick={() => setActiveSection(section.id)}
                    className={cn(
                      'w-full flex items-center gap-3 px-3 py-2 rounded-lg text-left transition-colors',
                      activeSection === section.id
                        ? 'bg-accent/10 text-accent'
                        : 'text-text-muted hover:bg-surface-1 hover:text-text-default'
                    )}
                  >
                    <Icon className="w-5 h-5" />
                    <span className="text-sm font-medium">{section.title}</span>
                  </button>
                );
              })}
            </div>
          </aside>

          {/* Main Content */}
          <main className="flex-1 min-w-0">
            {/* Hero */}
            <div className="text-center mb-8">
              <h1 className="text-3xl font-bold text-text-strong mb-3">
                Kullanım Kılavuzu
              </h1>
              <p className="text-text-muted mb-6">
                FLUX AI PRO&apos;yu en verimli şekilde kullanmak için rehberler
              </p>
              <div className="relative max-w-xl mx-auto">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-text-muted" />
                <Input
                  placeholder="Kılavuzlarda ara..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-12 h-12"
                />
              </div>
            </div>

            {/* Popular Articles */}
            {!searchQuery && (
              <div className="mb-10">
                <h2 className="text-lg font-semibold text-text-strong mb-4 flex items-center gap-2">
                  <Sparkles className="w-5 h-5 text-accent" />
                  Popüler Makaleler
                </h2>
                <div className="grid sm:grid-cols-2 gap-4">
                  {popularArticles.map((article) => {
                    const TypeIcon = typeIcons[article.type];
                    return (
                      <Card key={article.id} className="hover:border-accent/50 transition-colors cursor-pointer">
                        <CardContent className="p-4">
                          <div className="flex items-start gap-3">
                            <div className="p-2 rounded-lg bg-accent/10">
                              <TypeIcon className="w-5 h-5 text-accent" />
                            </div>
                            <div className="flex-1 min-w-0">
                              <h3 className="font-medium text-text-strong mb-1">
                                {article.title}
                              </h3>
                              <p className="text-sm text-text-muted line-clamp-1">
                                {article.description}
                              </p>
                              <span className="text-xs text-text-muted mt-2 inline-block">
                                {article.readTime} okuma
                              </span>
                            </div>
                            <ChevronRight className="w-5 h-5 text-text-muted" />
                          </div>
                        </CardContent>
                      </Card>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Sections */}
            <div className="space-y-10">
              {filteredSections.map((section) => {
                const Icon = section.icon;
                return (
                  <div key={section.id} id={section.id}>
                    <div className="flex items-center gap-3 mb-4">
                      <div className="p-2 rounded-lg bg-surface-1">
                        <Icon className="w-5 h-5 text-accent" />
                      </div>
                      <div>
                        <h2 className="text-lg font-semibold text-text-strong">
                          {section.title}
                        </h2>
                        <p className="text-sm text-text-muted">
                          {section.description}
                        </p>
                      </div>
                    </div>

                    <div className="space-y-2">
                      {section.articles.map((article) => {
                        const TypeIcon = typeIcons[article.type];
                        return (
                          <Link
                            key={article.id}
                            href={`/guide/${section.id}/${article.id}`}
                            className="flex items-center gap-4 p-4 rounded-lg border border-border-subtle hover:border-accent/50 hover:bg-surface-1/50 transition-colors group"
                          >
                            <TypeIcon className="w-5 h-5 text-text-muted group-hover:text-accent transition-colors" />
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center gap-2">
                                <h3 className="font-medium text-text-strong">
                                  {article.title}
                                </h3>
                                {article.popular && (
                                  <Badge variant="secondary" className="text-xs">
                                    Popüler
                                  </Badge>
                                )}
                              </div>
                              <p className="text-sm text-text-muted">
                                {article.description}
                              </p>
                            </div>
                            <span className="text-xs text-text-muted whitespace-nowrap">
                              {article.readTime}
                            </span>
                            <ChevronRight className="w-5 h-5 text-text-muted group-hover:text-accent transition-colors" />
                          </Link>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Feedback */}
            <div className="mt-12 p-6 rounded-xl bg-surface-1 border border-border-subtle text-center">
              <p className="text-text-muted mb-4">Bu sayfa faydalı oldu mu?</p>
              <div className="flex items-center justify-center gap-3">
                <Button variant="outline" size="sm">
                  <ThumbsUp className="w-4 h-4 mr-2" />
                  Evet
                </Button>
                <Button variant="outline" size="sm">
                  <ThumbsDown className="w-4 h-4 mr-2" />
                  Hayır
                </Button>
              </div>
            </div>
          </main>
        </div>
      </div>
    </div>
  );
}
