'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { 
  Sparkles, ArrowLeft, Tag, Calendar, 
  Zap, Bug, Wrench, Star, Filter 
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';

type ChangeType = 'feature' | 'improvement' | 'fix' | 'breaking';

interface ChangeItem {
  type: ChangeType;
  title: string;
  description?: string;
}

interface Release {
  version: string;
  date: string;
  title: string;
  description?: string;
  changes: ChangeItem[];
}

const changeTypeConfig: Record<ChangeType, { icon: React.ElementType; label: string; color: string }> = {
  feature: { icon: Star, label: 'Yeni Özellik', color: 'text-green-500 bg-green-500/10' },
  improvement: { icon: Zap, label: 'İyileştirme', color: 'text-blue-500 bg-blue-500/10' },
  fix: { icon: Bug, label: 'Düzeltme', color: 'text-amber-500 bg-amber-500/10' },
  breaking: { icon: Wrench, label: 'Önemli Değişiklik', color: 'text-red-500 bg-red-500/10' },
};

const releases: Release[] = [
  {
    version: '2.5.0',
    date: '2024-01-15',
    title: 'Batch Generation & Workflow Güncellemesi',
    description: 'Toplu üretim ve iş akışı özellikleri eklendi.',
    changes: [
      { type: 'feature', title: 'Batch Generation', description: 'Birden fazla prompt ile toplu görsel üretimi' },
      { type: 'feature', title: 'Workflow Recorder', description: 'İş akışlarınızı kaydedin ve tekrar kullanın' },
      { type: 'improvement', title: 'Builder performansı', description: '%40 daha hızlı yükleme süreleri' },
      { type: 'fix', title: 'Koleksiyon senkronizasyonu', description: 'Offline modda koleksiyon güncelleme sorunu giderildi' },
    ],
  },
  {
    version: '2.4.0',
    date: '2024-01-08',
    title: 'Marketplace & Explore Güncellemesi',
    description: 'Yeni marketplace özellikleri ve explore iyileştirmeleri.',
    changes: [
      { type: 'feature', title: 'Template Marketplace', description: 'Hazır prompt şablonları satın alın ve satın' },
      { type: 'feature', title: 'Gelişmiş Filtreler', description: 'Explore sayfasında kategori ve stil filtreleri' },
      { type: 'improvement', title: 'Arama algoritması', description: 'Daha doğru arama sonuçları' },
      { type: 'fix', title: 'Görsel önizleme', description: 'Yüksek çözünürlüklü görsellerde yükleme sorunu' },
    ],
  },
  {
    version: '2.3.0',
    date: '2024-01-01',
    title: 'Neon Tema & A11y Güncellemesi',
    description: 'Yeni tema seçenekleri ve erişilebilirlik iyileştirmeleri.',
    changes: [
      { type: 'feature', title: 'Neon Tema', description: 'Yeni parlak ve modern tema seçeneği' },
      { type: 'improvement', title: 'Klavye navigasyonu', description: 'Tüm sayfalarda geliştirilmiş klavye desteği' },
      { type: 'improvement', title: 'Ekran okuyucu desteği', description: 'ARIA etiketleri ve live region desteği' },
      { type: 'fix', title: 'Tema geçişleri', description: 'Tema değişiminde flash sorunu giderildi' },
    ],
  },
  {
    version: '2.2.0',
    date: '2023-12-20',
    title: 'AI Chat & Öneriler',
    description: 'Yapay zeka destekli sohbet ve prompt önerileri.',
    changes: [
      { type: 'feature', title: 'AI Chat Panel', description: 'Prompt oluşturmada AI asistan desteği' },
      { type: 'feature', title: 'Akıllı Öneriler', description: 'Bağlama dayalı prompt önerileri' },
      { type: 'improvement', title: 'Prompt analizi', description: 'Daha detaylı prompt kalite analizi' },
      { type: 'breaking', title: 'API değişikliği', description: 'v1 API desteği sonlandırıldı, v2 kullanın' },
    ],
  },
  {
    version: '2.1.0',
    date: '2023-12-10',
    title: 'Koleksiyonlar & Paylaşım',
    description: 'Koleksiyon yönetimi ve paylaşım özellikleri.',
    changes: [
      { type: 'feature', title: 'Koleksiyonlar', description: 'Promptlarınızı koleksiyonlarda organize edin' },
      { type: 'feature', title: 'Paylaşım linkleri', description: 'Koleksiyonlarınızı link ile paylaşın' },
      { type: 'improvement', title: 'Drag & Drop', description: 'Koleksiyonlar arası sürükle-bırak' },
      { type: 'fix', title: 'Export hatası', description: 'JSON export formatı düzeltildi' },
    ],
  },
];

export default function ChangelogPage() {
  const [filter, setFilter] = useState<ChangeType | 'all'>('all');

  const filteredReleases = releases.map(release => ({
    ...release,
    changes: filter === 'all' 
      ? release.changes 
      : release.changes.filter(c => c.type === filter),
  })).filter(r => r.changes.length > 0);

  return (
    <div className="min-h-screen bg-surface-0">
      {/* Header */}
      <header className="sticky top-0 z-50 bg-surface-0/80 backdrop-blur-xl border-b border-border-subtle">
        <div className="max-w-4xl mx-auto px-4 h-16 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-3">
            <Button variant="ghost" size="icon">
              <ArrowLeft className="w-5 h-5" />
            </Button>
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center">
                <Sparkles className="w-4 h-4 text-white" />
              </div>
              <span className="font-semibold text-text-strong">Changelog</span>
            </div>
          </Link>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 py-12">
        {/* Hero */}
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-text-strong mb-4">
            Değişiklik Günlüğü
          </h1>
          <p className="text-lg text-text-muted">
            FLUX AI PRO&apos;daki tüm güncellemeler ve yenilikler
          </p>
        </div>

        {/* Filters */}
        <div className="flex items-center gap-2 mb-8 overflow-x-auto pb-2">
          <Filter className="w-4 h-4 text-text-muted flex-shrink-0" />
          <Button
            variant={filter === 'all' ? 'default' : 'outline'}
            size="sm"
            onClick={() => setFilter('all')}
          >
            Tümü
          </Button>
          {(Object.keys(changeTypeConfig) as ChangeType[]).map((type) => {
            const config = changeTypeConfig[type];
            const Icon = config.icon;
            return (
              <Button
                key={type}
                variant={filter === type ? 'default' : 'outline'}
                size="sm"
                onClick={() => setFilter(type)}
                className="flex-shrink-0"
              >
                <Icon className="w-4 h-4 mr-1" />
                {config.label}
              </Button>
            );
          })}
        </div>

        {/* Timeline */}
        <div className="relative">
          {/* Timeline line */}
          <div className="absolute left-4 top-0 bottom-0 w-px bg-border-subtle" />

          {/* Releases */}
          <div className="space-y-12">
            {filteredReleases.map((release) => (
              <div key={release.version} className="relative pl-12">
                {/* Timeline dot */}
                <div className="absolute left-0 w-8 h-8 rounded-full bg-accent flex items-center justify-center">
                  <Tag className="w-4 h-4 text-white" />
                </div>

                {/* Release header */}
                <div className="mb-4">
                  <div className="flex items-center gap-3 mb-2">
                    <Badge variant="default" className="text-sm">
                      v{release.version}
                    </Badge>
                    <span className="flex items-center gap-1 text-sm text-text-muted">
                      <Calendar className="w-4 h-4" />
                      {new Date(release.date).toLocaleDateString('tr-TR', {
                        year: 'numeric',
                        month: 'long',
                        day: 'numeric',
                      })}
                    </span>
                  </div>
                  <h2 className="text-xl font-bold text-text-strong">
                    {release.title}
                  </h2>
                  {release.description && (
                    <p className="text-text-muted mt-1">{release.description}</p>
                  )}
                </div>

                {/* Changes */}
                <div className="space-y-3">
                  {release.changes.map((change, idx) => {
                    const config = changeTypeConfig[change.type];
                    const Icon = config.icon;
                    return (
                      <div
                        key={idx}
                        className="flex items-start gap-3 p-3 rounded-lg bg-surface-1 border border-border-subtle"
                      >
                        <div className={cn('p-1.5 rounded-md', config.color)}>
                          <Icon className="w-4 h-4" />
                        </div>
                        <div>
                          <p className="font-medium text-text-strong">
                            {change.title}
                          </p>
                          {change.description && (
                            <p className="text-sm text-text-muted mt-0.5">
                              {change.description}
                            </p>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Subscribe */}
        <div className="mt-16 p-6 rounded-xl bg-gradient-to-r from-accent/10 to-purple-500/10 border border-accent/20 text-center">
          <h3 className="text-lg font-semibold text-text-strong mb-2">
            Güncellemelerden haberdar olun
          </h3>
          <p className="text-text-muted mb-4">
            Yeni özellikler ve güncellemeler için bültenimize abone olun
          </p>
          <Button>
            <Sparkles className="w-4 h-4 mr-2" />
            Abone Ol
          </Button>
        </div>
      </main>
    </div>
  );
}
