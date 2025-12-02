'use client';

import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { RefreshCw, Plus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { FeatureFlags, FeatureFlag } from '@/components/admin/FeatureFlags';

// Demo data - normalde API'den gelir
const demoFlags: FeatureFlag[] = [
  {
    id: '1',
    name: 'ai_suggestions',
    description: 'Prompt yazarken AI destekli öneriler göster',
    enabled: true,
    risk: 'low',
    rolloutPercentage: 100,
    createdAt: new Date('2024-01-01'),
    updatedAt: new Date('2024-01-15'),
    createdBy: 'admin@fluxai.pro',
  },
  {
    id: '2',
    name: 'new_builder_ui',
    description: 'Yeni Builder arayüzünü aktifleştir',
    enabled: true,
    risk: 'medium',
    rolloutPercentage: 50,
    createdAt: new Date('2024-01-10'),
    updatedAt: new Date('2024-01-20'),
    createdBy: 'admin@fluxai.pro',
  },
  {
    id: '3',
    name: 'batch_generation_v2',
    description: 'Batch Generation v2 motorunu kullan',
    enabled: false,
    risk: 'high',
    rolloutPercentage: 0,
    createdAt: new Date('2024-01-15'),
    updatedAt: new Date('2024-01-15'),
    createdBy: 'dev@fluxai.pro',
  },
  {
    id: '4',
    name: 'marketplace_beta',
    description: 'Marketplace beta özelliklerini aktifleştir',
    enabled: true,
    risk: 'medium',
    rolloutPercentage: 25,
    createdAt: new Date('2024-01-05'),
    updatedAt: new Date('2024-01-18'),
    createdBy: 'admin@fluxai.pro',
  },
  {
    id: '5',
    name: 'neon_theme',
    description: 'Neon tema seçeneğini göster',
    enabled: true,
    risk: 'low',
    rolloutPercentage: 100,
    createdAt: new Date('2024-01-08'),
    updatedAt: new Date('2024-01-08'),
    createdBy: 'design@fluxai.pro',
  },
  {
    id: '6',
    name: 'workflow_recorder',
    description: 'Workflow kayıt özelliğini aktifleştir',
    enabled: false,
    risk: 'medium',
    rolloutPercentage: 0,
    createdAt: new Date('2024-01-12'),
    updatedAt: new Date('2024-01-12'),
    createdBy: 'dev@fluxai.pro',
  },
];

export default function AdminFeatureFlagsPage() {
  const [flags, setFlags] = useState<FeatureFlag[]>(demoFlags);
  const [loading, setLoading] = useState(false);

  const handleToggle = async (flagId: string, enabled: boolean) => {
    // API call simulation
    setFlags((prev) =>
      prev.map((flag) =>
        flag.id === flagId
          ? { ...flag, enabled, updatedAt: new Date() }
          : flag
      )
    );
  };

  const handleRolloutChange = async (flagId: string, percentage: number) => {
    // API call simulation
    setFlags((prev) =>
      prev.map((flag) =>
        flag.id === flagId
          ? { ...flag, rolloutPercentage: percentage, updatedAt: new Date() }
          : flag
      )
    );
  };

  const handleRefresh = async () => {
    setLoading(true);
    // API call simulation
    await new Promise((resolve) => setTimeout(resolve, 1000));
    setLoading(false);
  };

  return (
    <div className="min-h-screen bg-surface-0 p-8">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-text-strong">Feature Flags</h1>
            <p className="text-text-muted mt-1">
              Özellikleri kontrollü şekilde yayınlayın
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="outline" onClick={handleRefresh} disabled={loading}>
              <RefreshCw className={`w-4 h-4 mr-2 ${loading ? 'animate-spin' : ''}`} />
              Yenile
            </Button>
            <Button>
              <Plus className="w-4 h-4 mr-2" />
              Yeni Flag
            </Button>
          </div>
        </div>

        {/* Feature Flags Component */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <FeatureFlags
            flags={flags}
            onToggle={handleToggle}
            onRolloutChange={handleRolloutChange}
            loading={loading}
          />
        </motion.div>
      </div>
    </div>
  );
}
