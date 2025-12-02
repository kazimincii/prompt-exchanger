"use client";

import React from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { Sparkles, ArrowLeft, Shield } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";

const SECTIONS = [
  {
    title: "1. Toplanan Veriler",
    content: `Hizmetlerimizi sunabilmek için aşağıdaki verileri topluyoruz:

Hesap Bilgileri:
• Ad, soyad ve kullanıcı adı
• E-posta adresi
• Şifrelenmiş parola
• Profil fotoğrafı (isteğe bağlı)

Kullanım Verileri:
• Oluşturulan promptlar ve şablonlar
• Platform kullanım istatistikleri
• Tercih ve ayarlar

Teknik Veriler:
• IP adresi
• Tarayıcı ve cihaz bilgileri
• Çerez verileri`
  },
  {
    title: "2. Verilerin Kullanımı",
    content: `Topladığımız verileri şu amaçlarla kullanıyoruz:

• Hizmetlerimizi sunmak ve geliştirmek
• Hesabınızı yönetmek ve güvenliğini sağlamak
• Kişiselleştirilmiş deneyim sunmak
• Teknik destek sağlamak
• Yasal yükümlülüklerimizi yerine getirmek
• Platform güvenliğini sağlamak
• İstatistiksel analizler yapmak`
  },
  {
    title: "3. Veri Paylaşımı",
    content: `Verilerinizi aşağıdaki durumlar dışında üçüncü taraflarla paylaşmıyoruz:

• Açık izniniz olduğunda
• Yasal zorunluluk durumlarında
• Hizmet sağlayıcılarımızla (ödeme işlemcileri, hosting vb.)
• Şirket birleşme veya satın alma durumlarında

Verilerinizi hiçbir zaman reklam amaçlı satmıyoruz.`
  },
  {
    title: "4. Veri Güvenliği",
    content: `Verilerinizi korumak için aşağıdaki önlemleri alıyoruz:

• SSL/TLS şifreleme
• Güvenli veri merkezleri
• Düzenli güvenlik denetimleri
• Erişim kontrolü ve yetkilendirme
• Şifrelenmiş veri depolama
• DDoS koruması`
  },
  {
    title: "5. Çerezler",
    content: `Platformumuzda aşağıdaki çerez türlerini kullanıyoruz:

Zorunlu Çerezler:
• Oturum yönetimi
• Güvenlik çerezleri

İşlevsel Çerezler:
• Dil ve tema tercihleri
• Kullanıcı ayarları

Analitik Çerezler:
• Kullanım istatistikleri
• Performans ölçümü

Çerez tercihlerinizi tarayıcı ayarlarından yönetebilirsiniz.`
  },
  {
    title: "6. Haklarınız",
    content: `KVKK ve GDPR kapsamında aşağıdaki haklara sahipsiniz:

• Verilerinize erişim hakkı
• Verilerin düzeltilmesini isteme hakkı
• Verilerin silinmesini isteme hakkı
• Veri işlemeye itiraz hakkı
• Veri taşınabilirliği hakkı
• Otomatik karar almaya itiraz hakkı

Bu haklarınızı kullanmak için privacy@fluxaipro.com adresine başvurabilirsiniz.`
  },
  {
    title: "7. Veri Saklama",
    content: `• Hesap verileri: Hesap aktif olduğu sürece
• Kullanım verileri: 2 yıl
• Teknik loglar: 90 gün
• Ödeme kayıtları: Yasal zorunluluk süresi (10 yıl)

Hesabınızı sildiğinizde verileriniz 30 gün içinde kalıcı olarak silinir.`
  },
  {
    title: "8. Uluslararası Veri Transferi",
    content: `Verileriniz Avrupa Birliği içindeki sunucularda saklanmaktadır. 
AB dışına veri transferi yapılması durumunda uygun güvenlik önlemleri alınmaktadır.`
  },
  {
    title: "9. Çocukların Gizliliği",
    content: `Hizmetlerimiz 18 yaş altındaki kullanıcılara yönelik değildir. 
18 yaş altı kullanıcılardan bilerek veri toplamıyoruz.`
  },
  {
    title: "10. İletişim",
    content: `Gizlilik ile ilgili sorularınız için:

• E-posta: privacy@fluxaipro.com
• Veri Koruma Sorumlusu: dpo@fluxaipro.com
• Adres: [Şirket Adresi]`
  }
];

export default function PrivacyPage() {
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
              <p className="text-xs text-[var(--muted-foreground)]">Gizlilik Politikası</p>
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
            <div className="w-16 h-16 rounded-2xl bg-emerald-500/20 flex items-center justify-center">
              <Shield className="w-8 h-8 text-emerald-400" />
            </div>
            <div>
              <h1 className="text-3xl font-bold text-[var(--foreground)]">
                Gizlilik Politikası
              </h1>
              <p className="text-[var(--muted-foreground)]">
                Son güncelleme: {new Date().toLocaleDateString("tr-TR")}
              </p>
            </div>
          </div>

          <div className="prose prose-invert max-w-none">
            <p className="text-[var(--muted-foreground)] text-lg leading-relaxed">
              FLUX AI PRO olarak gizliliğinize önem veriyoruz. Bu politika, kişisel verilerinizin 
              nasıl toplandığını, kullanıldığını ve korunduğunu açıklamaktadır.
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
            <p>Gizliliğiniz bizim için önemlidir.</p>
            <p className="mt-2">© {new Date().getFullYear()} FLUX AI PRO. Tüm hakları saklıdır.</p>
          </div>
        </motion.div>
      </main>
    </div>
  );
}
