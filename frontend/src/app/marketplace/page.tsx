'use client';

import { TemplateMarketplace } from '@/components/TemplateMarketplace/TemplateMarketplace';
import { PageLayout } from '@/components/layout';

export default function MarketplacePage() {
  return (
    <PageLayout>
      <section className="w-full px-6 py-10">
        <div className="max-w-7xl mx-auto glass rounded-3xl border border-white/10 shadow-[0_25px_80px_rgba(0,0,0,0.65)] p-8">
          <TemplateMarketplace />
        </div>
      </section>
    </PageLayout>
  );
}
