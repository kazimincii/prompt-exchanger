"use client";

import React from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { Sparkles, ArrowLeft, Cookie } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

const COOKIE_TYPES = [
  {
    name: "Zorunlu Çerezler",
    description: "Platform çalışması için gerekli",
    required: true,
    cookies: [
      { name: "session_id", purpose: "Oturum yönetimi", duration: "Oturum" },
      { name: "csrf_token", purpose: "Güvenlik", duration: "Oturum" },
      { name: "auth_token", purpose: "Kimlik doğrulama", duration: "7 gün" }
    ]
  },
  {
    name: "İşlevsel Çerezler",
    description: "Tercihlerinizi hatırlamak için",
    required: false,
    cookies: [
      { name: "theme", purpose: "Tema tercihi", duration: "1 yıl" },
      { name: "language", purpose: "Dil tercihi", duration: "1 yıl" },
      { name: "sidebar_state", purpose: "Arayüz tercihi", duration: "30 gün" }
    ]
  },
  {
    name: "Analitik Çerezler",
    description: "Kullanım istatistikleri için",
    required: false,
    cookies: [
      { name: "_ga", purpose: "Google Analytics", duration: "2 yıl" },
      { name: "_gid", purpose: "Oturum takibi", duration: "24 saat" }
    ]
  }
];

export default function CookiesPage() {
  return (
    <div className="min-h-screen bg-[var(--background)]">
      <header className="sticky top-0 z-50 bg-[var(--card)]/80 backdrop-blur-xl border-b border-[var(--border)]">
        <div className="max-w-4xl mx-auto px-4 h-16 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center">
              <Sparkles className="w-5 h-5 text-white" />
            </div>
          </Link>
          <Link href="/legal">
            <Button variant="outline"><ArrowLeft className="w-4 h-4 mr-2" />Geri</Button>
          </Link>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 py-12">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-8">
          <div className="flex items-center gap-4 mb-8">
            <div className="w-16 h-16 rounded-2xl bg-amber-500/20 flex items-center justify-center">
              <Cookie className="w-8 h-8 text-amber-400" />
            </div>
            <div>
              <h1 className="text-3xl font-bold text-[var(--foreground)]">Çerez Politikası</h1>
              <p className="text-[var(--muted-foreground)]">Son güncelleme: {new Date().toLocaleDateString("tr-TR")}</p>
            </div>
          </div>

          <p className="text-[var(--muted-foreground)] text-lg leading-relaxed">
            Bu sayfa, platformumuzda kullanılan çerezler hakkında bilgi vermektedir.
          </p>

          <Separator className="bg-[var(--border)]" />

          <div className="space-y-6">
            {COOKIE_TYPES.map((type, index) => (
              <motion.div key={type.name} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: index * 0.1 }}>
                <Card className="bg-[var(--card)] border-[var(--border)]">
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <CardTitle className="text-[var(--foreground)]">{type.name}</CardTitle>
                      <Badge variant={type.required ? "default" : "outline"} className={type.required ? "bg-emerald-500/20 text-emerald-400" : ""}>
                        {type.required ? "Zorunlu" : "İsteğe Bağlı"}
                      </Badge>
                    </div>
                    <p className="text-sm text-[var(--muted-foreground)]">{type.description}</p>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-3">
                      {type.cookies.map((cookie) => (
                        <div key={cookie.name} className="flex items-center justify-between p-3 rounded-lg bg-[var(--muted)]/50">
                          <div>
                            <code className="text-sm text-indigo-400">{cookie.name}</code>
                            <p className="text-xs text-[var(--muted-foreground)]">{cookie.purpose}</p>
                          </div>
                          <span className="text-xs text-[var(--muted-foreground)]">{cookie.duration}</span>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>

          <Separator className="bg-[var(--border)]" />
          <div className="text-center text-sm text-[var(--muted-foreground)]">
            <p>© {new Date().getFullYear()} FLUX AI PRO. Tüm hakları saklıdır.</p>
          </div>
        </motion.div>
      </main>
    </div>
  );
}
