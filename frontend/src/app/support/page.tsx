"use client";

import React, { useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { 
  Sparkles, Search, MessageCircle, Mail, FileText, 
  HelpCircle, ChevronDown, ExternalLink, Book
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

const FAQ_CATEGORIES = [
  {
    id: "general",
    title: "Genel",
    icon: HelpCircle,
    questions: [
      { q: "FLUX AI PRO nedir?", a: "FLUX AI PRO, AI görsel üretim araçları için profesyonel prompt oluşturma platformudur. Midjourney, DALL-E, Stable Diffusion gibi platformlar için optimize edilmiş promptlar oluşturmanıza yardımcı olur." },
      { q: "Ücretsiz kullanabilir miyim?", a: "Evet, ücretsiz plan ile temel özellikleri kullanabilirsiniz. Daha fazla özellik için Pro veya Enterprise planlarına yükseltebilirsiniz." },
      { q: "Hangi AI platformlarını destekliyorsunuz?", a: "Midjourney, DALL-E 3, Stable Diffusion, Leonardo AI ve daha birçok platformu destekliyoruz." },
    ]
  },
  {
    id: "account",
    title: "Hesap",
    icon: FileText,
    questions: [
      { q: "Şifremi nasıl değiştirebilirim?", a: "Ayarlar > Güvenlik bölümünden şifrenizi değiştirebilirsiniz. Ayrıca giriş sayfasındaki 'Şifremi Unuttum' linkini de kullanabilirsiniz." },
      { q: "Hesabımı nasıl silebilirim?", a: "Ayarlar > Hesap bölümünden hesabınızı kalıcı olarak silebilirsiniz. Bu işlem geri alınamaz." },
      { q: "2FA nasıl aktifleştirilir?", a: "Ayarlar > Güvenlik > İki Faktörlü Doğrulama bölümünden 2FA'yı aktifleştirebilirsiniz." },
    ]
  },
  {
    id: "billing",
    title: "Ödeme",
    icon: FileText,
    questions: [
      { q: "Hangi ödeme yöntemlerini kabul ediyorsunuz?", a: "Kredi kartı, banka kartı ve PayPal ile ödeme yapabilirsiniz." },
      { q: "Aboneliğimi nasıl iptal edebilirim?", a: "Ayarlar > Abonelik bölümünden aboneliğinizi istediğiniz zaman iptal edebilirsiniz. İptal dönem sonunda geçerli olur." },
      { q: "İade politikanız nedir?", a: "14 gün içinde tam iade garantisi sunuyoruz. Destek ekibimizle iletişime geçin." },
    ]
  },
];

const CONTACT_OPTIONS = [
  { icon: MessageCircle, title: "Canlı Destek", desc: "7/24 canlı destek", action: "Sohbet Başlat", href: "#chat" },
  { icon: Mail, title: "E-posta", desc: "support@fluxaipro.com", action: "E-posta Gönder", href: "mailto:support@fluxaipro.com" },
  { icon: Book, title: "Dokümantasyon", desc: "Detaylı kullanım kılavuzu", action: "Kılavuza Git", href: "/guide" },
];

export default function SupportPage() {
  const [searchQuery, setSearchQuery] = useState("");
  const [openItems, setOpenItems] = useState<string[]>([]);

  const toggleItem = (id: string) => {
    setOpenItems(prev => 
      prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]
    );
  };

  const filteredCategories = FAQ_CATEGORIES.map(cat => ({
    ...cat,
    questions: cat.questions.filter(
      q => q.q.toLowerCase().includes(searchQuery.toLowerCase()) ||
           q.a.toLowerCase().includes(searchQuery.toLowerCase())
    )
  })).filter(cat => cat.questions.length > 0);

  return (
    <div className="min-h-screen bg-[var(--background)]">
      <header className="sticky top-0 z-50 bg-[var(--card)]/80 backdrop-blur-xl border-b border-[var(--border)]">
        <div className="max-w-5xl mx-auto px-4 h-16 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center">
              <Sparkles className="w-5 h-5 text-white" />
            </div>
            <div>
              <h1 className="text-lg font-bold text-[var(--foreground)]">Destek Merkezi</h1>
            </div>
          </Link>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 py-12">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-12">
          {/* Hero */}
          <div className="text-center">
            <h1 className="text-4xl font-bold text-[var(--foreground)] mb-4">Nasıl yardımcı olabiliriz?</h1>
            <p className="text-lg text-[var(--muted-foreground)] mb-8">Sorularınızı arayın veya aşağıdaki kategorilere göz atın</p>
            <div className="relative max-w-xl mx-auto">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-[var(--muted-foreground)]" />
              <Input
                placeholder="Soru ara..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-12 h-12 text-lg bg-[var(--card)] border-[var(--border)]"
              />
            </div>
          </div>

          {/* Contact Options */}
          <div className="grid md:grid-cols-3 gap-4">
            {CONTACT_OPTIONS.map((option) => {
              const Icon = option.icon;
              return (
                <Card key={option.title} className="bg-[var(--card)] border-[var(--border)]">
                  <CardContent className="p-6 text-center">
                    <div className="w-12 h-12 rounded-xl bg-indigo-500/20 flex items-center justify-center mx-auto mb-4">
                      <Icon className="w-6 h-6 text-indigo-400" />
                    </div>
                    <h3 className="font-semibold text-[var(--foreground)] mb-1">{option.title}</h3>
                    <p className="text-sm text-[var(--muted-foreground)] mb-4">{option.desc}</p>
                    <Link href={option.href}>
                      <Button variant="outline" size="sm" className="w-full">
                        {option.action}
                        <ExternalLink className="w-3 h-3 ml-2" />
                      </Button>
                    </Link>
                  </CardContent>
                </Card>
              );
            })}
          </div>

          {/* FAQ */}
          <div>
            <h2 className="text-2xl font-bold text-[var(--foreground)] mb-6">Sık Sorulan Sorular</h2>
            <div className="space-y-6">
              {filteredCategories.map((category) => {
                const Icon = category.icon;
                return (
                  <div key={category.id}>
                    <div className="flex items-center gap-2 mb-3">
                      <Icon className="w-5 h-5 text-indigo-400" />
                      <h3 className="font-semibold text-[var(--foreground)]">{category.title}</h3>
                      <Badge variant="outline" className="text-xs">{category.questions.length}</Badge>
                    </div>
                    <div className="space-y-2">
                      {category.questions.map((item, idx) => {
                        const itemId = `${category.id}-${idx}`;
                        const isOpen = openItems.includes(itemId);
                        return (
                          <div key={idx} className="border border-[var(--border)] rounded-lg overflow-hidden">
                            <button
                              onClick={() => toggleItem(itemId)}
                              className="w-full flex items-center justify-between p-4 text-left hover:bg-[var(--muted)]/50 transition-colors"
                            >
                              <span className="font-medium text-[var(--foreground)]">{item.q}</span>
                              <ChevronDown className={cn("w-5 h-5 text-[var(--muted-foreground)] transition-transform", isOpen && "rotate-180")} />
                            </button>
                            {isOpen && (
                              <div className="px-4 pb-4 text-[var(--muted-foreground)]">{item.a}</div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Still need help */}
          <Card className="bg-gradient-to-r from-indigo-500/10 to-purple-500/10 border-indigo-500/20">
            <CardContent className="p-8 text-center">
              <h3 className="text-xl font-semibold text-[var(--foreground)] mb-2">Hala yardıma mı ihtiyacınız var?</h3>
              <p className="text-[var(--muted-foreground)] mb-4">Destek ekibimiz size yardımcı olmaktan mutluluk duyar</p>
              <Button className="bg-indigo-500 hover:bg-indigo-600">
                <MessageCircle className="w-4 h-4 mr-2" />
                Destek Talebi Oluştur
              </Button>
            </CardContent>
          </Card>
        </motion.div>
      </main>
    </div>
  );
}
