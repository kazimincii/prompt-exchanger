"use client";

import React from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { Sparkles, ArrowLeft, FileText } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";

const SECTIONS = [
  {
    title: "1. Hizmet Tanımı",
    content: `FLUX AI PRO, yapay zeka destekli görsel üretim araçları için profesyonel prompt oluşturma hizmeti sunan bir platformdur. Hizmetlerimiz şunları içerir:

• Prompt Builder: AI görsel üretim araçları için optimize edilmiş promptlar oluşturma
• Görsel Analiz: Mevcut görselleri analiz ederek prompt çıkarma
• Şablon Kütüphanesi: Hazır prompt şablonları ve presetler
• Batch İşleme: Toplu prompt oluşturma ve yönetim
• Workflow Yönetimi: İş akışı kaydetme ve paylaşma`
  },
  {
    title: "2. Kullanım Koşulları",
    content: `Platformumuzu kullanarak aşağıdaki koşulları kabul etmiş sayılırsınız:

• 18 yaşından büyük olmalısınız veya yasal vasinizin izni olmalıdır
• Hesap bilgilerinizin güvenliğinden siz sorumlusunuz
• Platformu yasa dışı amaçlarla kullanamazsınız
• Diğer kullanıcıların haklarına saygı göstermelisiniz
• Oluşturduğunuz içeriklerden siz sorumlusunuz`
  },
  {
    title: "3. Fikri Mülkiyet",
    content: `• Platform üzerinde oluşturduğunuz promptların fikri mülkiyeti size aittir
• Platform arayüzü, tasarımı ve kaynak kodu FLUX AI PRO'ya aittir
• Şablon kütüphanesindeki içerikler Creative Commons lisansı altındadır
• Üçüncü taraf AI platformlarının (Midjourney, DALL-E vb.) kendi kullanım koşulları geçerlidir`
  },
  {
    title: "4. Ödeme ve Abonelik",
    content: `• Ücretsiz plan sınırlı özellikler sunar
• Pro ve Enterprise planları aylık veya yıllık abonelik ile sunulur
• Ödemeler güvenli ödeme altyapısı üzerinden işlenir
• İptal işlemleri dönem sonunda geçerli olur
• İade politikası 14 gün içinde geçerlidir`
  },
  {
    title: "5. Yasaklı İçerikler",
    content: `Aşağıdaki içeriklerin oluşturulması kesinlikle yasaktır:

• Yasa dışı içerikler
• Nefret söylemi veya ayrımcılık içeren içerikler
• Çocuk istismarı içeren veya çağrıştıran içerikler
• Telif hakkı ihlali içeren içerikler
• Kişisel verileri izinsiz kullanan içerikler
• Zararlı yazılım veya spam içerikleri`
  },
  {
    title: "6. Hesap Askıya Alma",
    content: `Aşağıdaki durumlarda hesabınız askıya alınabilir veya kapatılabilir:

• Kullanım koşullarının ihlali
• Yasaklı içerik oluşturma
• Dolandırıcılık veya kötüye kullanım
• Ödeme sorunları
• Yasal gereklilikler`
  },
  {
    title: "7. Sorumluluk Sınırları",
    content: `• Platform "olduğu gibi" sunulmaktadır
• Kesintisiz veya hatasız hizmet garantisi verilmemektedir
• Üçüncü taraf AI platformlarının hizmet kesintilerinden sorumlu değiliz
• Oluşturulan içeriklerin sonuçlarından kullanıcı sorumludur
• Maksimum sorumluluk ödenen abonelik bedeli ile sınırlıdır`
  },
  {
    title: "8. Değişiklikler",
    content: `• Bu koşullar önceden haber vermeksizin değiştirilebilir
• Önemli değişiklikler e-posta ile bildirilir
• Değişikliklerden sonra platformu kullanmaya devam etmeniz kabul anlamına gelir`
  },
  {
    title: "9. İletişim",
    content: `Sorularınız için bizimle iletişime geçebilirsiniz:

• E-posta: legal@fluxaipro.com
• Adres: [Şirket Adresi]
• Destek: support@fluxaipro.com`
  }
];

export default function TermsPage() {
  return (
    <div className="min-h-screen bg-[var(--background)]">
      {/* Header */}
      <header className="sticky top-0 z-50 bg-[var(--card)]/80 backdrop-blur-xl border-b border-[var(--border)]">
        <div className="max-w-4xl mx-auto px-4 h-16 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center">
              <Sparkles className="w-5 h-5 text-white" />
            </div>
            <div>
              <h1 className="text-lg font-bold text-[var(--foreground)]">FLUX AI PRO</h1>
              <p className="text-xs text-[var(--muted-foreground)]">Kullanım Koşulları</p>
            </div>
          </Link>
          <Link href="/legal">
            <Button variant="outline" className="bg-[var(--secondary)] border-[var(--border)]">
              <ArrowLeft className="w-4 h-4 mr-2" />
              Geri
            </Button>
          </Link>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 py-12">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-8"
        >
          {/* Title */}
          <div className="flex items-center gap-4 mb-8">
            <div className="w-16 h-16 rounded-2xl bg-indigo-500/20 flex items-center justify-center">
              <FileText className="w-8 h-8 text-indigo-400" />
            </div>
            <div>
              <h1 className="text-3xl font-bold text-[var(--foreground)]">
                Kullanım Koşulları
              </h1>
              <p className="text-[var(--muted-foreground)]">
                Son güncelleme: {new Date().toLocaleDateString("tr-TR")}
              </p>
            </div>
          </div>

          <div className="prose prose-invert max-w-none">
            <p className="text-[var(--muted-foreground)] text-lg leading-relaxed">
              FLUX AI PRO platformunu kullanarak aşağıdaki kullanım koşullarını kabul etmiş sayılırsınız. 
              Lütfen bu koşulları dikkatlice okuyunuz.
            </p>
          </div>

          <Separator className="bg-[var(--border)]" />

          {/* Sections */}
          <div className="space-y-8">
            {SECTIONS.map((section, index) => (
              <motion.section
                key={section.title}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.05 }}
                className="space-y-4"
              >
                <h2 className="text-xl font-semibold text-[var(--foreground)]">
                  {section.title}
                </h2>
                <div className="text-[var(--muted-foreground)] whitespace-pre-line leading-relaxed">
                  {section.content}
                </div>
              </motion.section>
            ))}
          </div>

          <Separator className="bg-[var(--border)]" />

          {/* Footer */}
          <div className="text-center text-sm text-[var(--muted-foreground)]">
            <p>Bu koşulları kabul ederek platformumuzu kullanmaya başlayabilirsiniz.</p>
            <p className="mt-2">© {new Date().getFullYear()} FLUX AI PRO. Tüm hakları saklıdır.</p>
          </div>
        </motion.div>
      </main>
    </div>
  );
}
