'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { 
  Sparkles, ArrowLeft, Check, X, Shield, 
  CreditCard, HelpCircle, ChevronDown 
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { cn } from '@/lib/utils';

interface PricingFeature {
  name: string;
  free: boolean | string;
  pro: boolean | string;
  enterprise: boolean | string;
}

const features: PricingFeature[] = [
  { name: 'Aylık Kredi', free: '100', pro: '2,000', enterprise: 'Sınırsız' },
  { name: 'Prompt Builder', free: true, pro: true, enterprise: true },
  { name: 'Görsel Analiz', free: '10/ay', pro: 'Sınırsız', enterprise: 'Sınırsız' },
  { name: 'Koleksiyonlar', free: '3', pro: 'Sınırsız', enterprise: 'Sınırsız' },
  { name: 'Batch Generation', free: false, pro: true, enterprise: true },
  { name: 'Workflow Recorder', free: false, pro: true, enterprise: true },
  { name: 'API Erişimi', free: false, pro: true, enterprise: true },
  { name: 'Öncelikli Destek', free: false, pro: true, enterprise: true },
  { name: 'Özel Entegrasyonlar', free: false, pro: false, enterprise: true },
  { name: 'SLA Garantisi', free: false, pro: false, enterprise: true },
  { name: 'Dedicated Account Manager', free: false, pro: false, enterprise: true },
];

const faqs = [
  {
    q: 'Kredi nedir ve nasıl kullanılır?',
    a: 'Krediler, platform üzerindeki işlemler için kullanılan birimlerdir. Her prompt oluşturma, görsel analiz ve API çağrısı belirli miktarda kredi harcar.',
  },
  {
    q: 'Planımı istediğim zaman değiştirebilir miyim?',
    a: 'Evet, planınızı istediğiniz zaman yükseltebilir veya düşürebilirsiniz. Değişiklikler bir sonraki fatura döneminde geçerli olur.',
  },
  {
    q: 'İade politikanız nedir?',
    a: '14 gün içinde tam iade garantisi sunuyoruz. Memnun kalmazsanız destek ekibimizle iletişime geçin.',
  },
  {
    q: 'Enterprise plan için nasıl başvurabilirim?',
    a: 'Enterprise plan için satış ekibimizle iletişime geçin. İhtiyaçlarınıza özel bir teklif hazırlayacağız.',
  },
];

export default function PricingPage() {
  const [isAnnual, setIsAnnual] = useState(false);
  const [couponCode, setCouponCode] = useState('');
  const [couponApplied, setCouponApplied] = useState(false);
  const [openFaq, setOpenFaq] = useState<number | null>(null);

  const prices = {
    free: 0,
    pro: isAnnual ? 79 : 99,
    enterprise: 'Özel',
  };

  const handleApplyCoupon = () => {
    if (couponCode.toLowerCase() === 'welcome20') {
      setCouponApplied(true);
    }
  };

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
                <Sparkles className="w-4 h-4 text-white" />
              </div>
              <span className="font-semibold text-text-strong">Fiyatlandırma</span>
            </div>
          </Link>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 py-12">
        {/* Hero */}
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-text-strong mb-4">
            Basit ve Şeffaf Fiyatlandırma
          </h1>
          <p className="text-lg text-text-muted mb-8">
            İhtiyacınıza uygun planı seçin, istediğiniz zaman değiştirin
          </p>

          {/* Annual Toggle */}
          <div className="flex items-center justify-center gap-4">
            <span className={cn('text-sm font-medium', !isAnnual ? 'text-text-strong' : 'text-text-muted')}>
              Aylık
            </span>
            <button
              onClick={() => setIsAnnual(!isAnnual)}
              className={cn(
                'relative w-14 h-7 rounded-full transition-colors',
                isAnnual ? 'bg-accent' : 'bg-surface-2'
              )}
            >
              <span
                className={cn(
                  'absolute top-1 w-5 h-5 rounded-full bg-white shadow transition-transform',
                  isAnnual ? 'translate-x-8' : 'translate-x-1'
                )}
              />
            </button>
            <span className={cn('text-sm font-medium', isAnnual ? 'text-text-strong' : 'text-text-muted')}>
              Yıllık
              <Badge variant="secondary" className="ml-2 text-xs">%20 tasarruf</Badge>
            </span>
          </div>
        </div>

        {/* Pricing Cards */}
        <div className="grid md:grid-cols-3 gap-6 mb-16">
          {/* Free */}
          <div className="p-6 rounded-xl border border-border-subtle bg-surface-0">
            <div className="text-center mb-6">
              <h3 className="text-xl font-bold text-text-strong mb-2">Ücretsiz</h3>
              <p className="text-sm text-text-muted">Başlangıç için ideal</p>
            </div>
            <div className="text-center mb-6">
              <span className="text-4xl font-bold text-text-strong">₺0</span>
              <span className="text-text-muted">/ay</span>
            </div>
            <ul className="space-y-3 mb-6">
              <li className="flex items-center gap-2 text-sm">
                <Check className="w-4 h-4 text-green-500" />
                <span>100 kredi/ay</span>
              </li>
              <li className="flex items-center gap-2 text-sm">
                <Check className="w-4 h-4 text-green-500" />
                <span>Prompt Builder</span>
              </li>
              <li className="flex items-center gap-2 text-sm">
                <Check className="w-4 h-4 text-green-500" />
                <span>3 koleksiyon</span>
              </li>
              <li className="flex items-center gap-2 text-sm text-text-muted">
                <X className="w-4 h-4" />
                <span>Batch Generation</span>
              </li>
            </ul>
            <Button variant="outline" className="w-full">
              Ücretsiz Başla
            </Button>
          </div>

          {/* Pro */}
          <div className="relative p-6 rounded-xl border-2 border-accent bg-surface-0 shadow-lg scale-105">
            <div className="absolute -top-3 left-1/2 -translate-x-1/2">
              <Badge className="bg-accent text-white px-3">
                <Sparkles className="w-3 h-3 mr-1" />
                Önerilen
              </Badge>
            </div>
            <div className="text-center mb-6">
              <h3 className="text-xl font-bold text-text-strong mb-2">Pro</h3>
              <p className="text-sm text-text-muted">Profesyoneller için</p>
            </div>
            <div className="text-center mb-6">
              <span className="text-4xl font-bold text-text-strong">₺{prices.pro}</span>
              <span className="text-text-muted">/ay</span>
              {isAnnual && (
                <p className="text-sm text-text-muted mt-1">
                  <span className="line-through">₺99</span>
                  <Badge variant="secondary" className="ml-2 text-xs">%20 indirim</Badge>
                </p>
              )}
            </div>
            <ul className="space-y-3 mb-6">
              <li className="flex items-center gap-2 text-sm">
                <Check className="w-4 h-4 text-green-500" />
                <span>2,000 kredi/ay</span>
              </li>
              <li className="flex items-center gap-2 text-sm">
                <Check className="w-4 h-4 text-green-500" />
                <span>Sınırsız koleksiyon</span>
              </li>
              <li className="flex items-center gap-2 text-sm">
                <Check className="w-4 h-4 text-green-500" />
                <span>Batch Generation</span>
              </li>
              <li className="flex items-center gap-2 text-sm">
                <Check className="w-4 h-4 text-green-500" />
                <span>API Erişimi</span>
              </li>
            </ul>
            <Button className="w-full">
              Pro&apos;ya Yükselt
            </Button>
          </div>

          {/* Enterprise */}
          <div className="p-6 rounded-xl border border-border-subtle bg-surface-0">
            <div className="text-center mb-6">
              <h3 className="text-xl font-bold text-text-strong mb-2">Enterprise</h3>
              <p className="text-sm text-text-muted">Büyük ekipler için</p>
            </div>
            <div className="text-center mb-6">
              <span className="text-4xl font-bold text-text-strong">Özel</span>
            </div>
            <ul className="space-y-3 mb-6">
              <li className="flex items-center gap-2 text-sm">
                <Check className="w-4 h-4 text-green-500" />
                <span>Sınırsız kredi</span>
              </li>
              <li className="flex items-center gap-2 text-sm">
                <Check className="w-4 h-4 text-green-500" />
                <span>Özel entegrasyonlar</span>
              </li>
              <li className="flex items-center gap-2 text-sm">
                <Check className="w-4 h-4 text-green-500" />
                <span>SLA garantisi</span>
              </li>
              <li className="flex items-center gap-2 text-sm">
                <Check className="w-4 h-4 text-green-500" />
                <span>Dedicated manager</span>
              </li>
            </ul>
            <Button variant="outline" className="w-full">
              İletişime Geç
            </Button>
          </div>
        </div>

        {/* Coupon */}
        <div className="max-w-md mx-auto mb-16 p-4 rounded-lg bg-surface-1 border border-border-subtle">
          <p className="text-sm text-text-muted mb-3">Kupon kodunuz var mı?</p>
          <div className="flex gap-2">
            <Input
              placeholder="Kupon kodu"
              value={couponCode}
              onChange={(e) => setCouponCode(e.target.value)}
              disabled={couponApplied}
            />
            <Button 
              variant="outline" 
              onClick={handleApplyCoupon}
              disabled={couponApplied}
            >
              {couponApplied ? 'Uygulandı ✓' : 'Uygula'}
            </Button>
          </div>
          {couponApplied && (
            <p className="text-sm text-green-500 mt-2">%20 indirim uygulandı!</p>
          )}
        </div>

        {/* Feature Comparison */}
        <div className="mb-16">
          <h2 className="text-2xl font-bold text-text-strong text-center mb-8">
            Özellik Karşılaştırması
          </h2>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-border-subtle">
                  <th className="text-left py-4 px-4 font-medium text-text-muted">Özellik</th>
                  <th className="text-center py-4 px-4 font-medium text-text-muted">Ücretsiz</th>
                  <th className="text-center py-4 px-4 font-medium text-accent">Pro</th>
                  <th className="text-center py-4 px-4 font-medium text-text-muted">Enterprise</th>
                </tr>
              </thead>
              <tbody>
                {features.map((feature, i) => (
                  <tr key={i} className="border-b border-border-subtle">
                    <td className="py-4 px-4 text-text-default">{feature.name}</td>
                    <td className="py-4 px-4 text-center">
                      {typeof feature.free === 'boolean' ? (
                        feature.free ? (
                          <Check className="w-5 h-5 text-green-500 mx-auto" />
                        ) : (
                          <X className="w-5 h-5 text-text-muted mx-auto" />
                        )
                      ) : (
                        <span className="text-text-default">{feature.free}</span>
                      )}
                    </td>
                    <td className="py-4 px-4 text-center bg-accent/5">
                      {typeof feature.pro === 'boolean' ? (
                        feature.pro ? (
                          <Check className="w-5 h-5 text-green-500 mx-auto" />
                        ) : (
                          <X className="w-5 h-5 text-text-muted mx-auto" />
                        )
                      ) : (
                        <span className="text-text-default font-medium">{feature.pro}</span>
                      )}
                    </td>
                    <td className="py-4 px-4 text-center">
                      {typeof feature.enterprise === 'boolean' ? (
                        feature.enterprise ? (
                          <Check className="w-5 h-5 text-green-500 mx-auto" />
                        ) : (
                          <X className="w-5 h-5 text-text-muted mx-auto" />
                        )
                      ) : (
                        <span className="text-text-default">{feature.enterprise}</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Trust Badges */}
        <div className="flex flex-wrap items-center justify-center gap-6 mb-16">
          <div className="flex items-center gap-2 text-text-muted">
            <Shield className="w-5 h-5" />
            <span className="text-sm">SSL Güvenli Ödeme</span>
          </div>
          <div className="flex items-center gap-2 text-text-muted">
            <CreditCard className="w-5 h-5" />
            <span className="text-sm">Tüm Kartlar Geçerli</span>
          </div>
          <div className="flex items-center gap-2 text-text-muted">
            <HelpCircle className="w-5 h-5" />
            <span className="text-sm">14 Gün İade Garantisi</span>
          </div>
        </div>

        {/* FAQ */}
        <div className="max-w-2xl mx-auto">
          <h2 className="text-2xl font-bold text-text-strong text-center mb-8">
            Sık Sorulan Sorular
          </h2>
          <div className="space-y-3">
            {faqs.map((faq, i) => (
              <div
                key={i}
                className="rounded-lg border border-border-subtle overflow-hidden"
              >
                <button
                  onClick={() => setOpenFaq(openFaq === i ? null : i)}
                  className="w-full flex items-center justify-between p-4 text-left hover:bg-surface-1 transition-colors"
                >
                  <span className="font-medium text-text-strong">{faq.q}</span>
                  <ChevronDown
                    className={cn(
                      'w-5 h-5 text-text-muted transition-transform',
                      openFaq === i && 'rotate-180'
                    )}
                  />
                </button>
                {openFaq === i && (
                  <div className="px-4 pb-4 text-text-muted">{faq.a}</div>
                )}
              </div>
            ))}
          </div>
        </div>
      </main>
    </div>
  );
}
