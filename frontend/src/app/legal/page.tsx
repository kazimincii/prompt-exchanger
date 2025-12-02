"use client";

import React from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { Sparkles, FileText, Shield, Cookie, ChevronRight } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

const LEGAL_PAGES = [
  {
    id: "terms",
    title: "Kullanım Koşulları",
    description: "Hizmet kullanım şartları ve kuralları",
    icon: FileText,
    href: "/legal/terms",
    color: "indigo"
  },
  {
    id: "privacy",
    title: "Gizlilik Politikası",
    description: "Kişisel verilerinizin korunması hakkında",
    icon: Shield,
    href: "/legal/privacy",
    color: "emerald"
  },
  {
    id: "cookies",
    title: "Çerez Politikası",
    description: "Çerez kullanımı ve tercihleriniz",
    icon: Cookie,
    href: "/legal/cookies",
    color: "amber"
  }
];

export default function LegalPage() {
  return (
    <div className="min-h-screen bg-[var(--background)]">
      {/* Header */}
      <header className="sticky top-0 z-50 bg-[var(--card)]/80 backdrop-blur-xl border-b border-[var(--border)]">
        <div className="max-w-4xl mx-auto px-4 h-16 flex items-center">
          <Link href="/" className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center">
              <Sparkles className="w-5 h-5 text-white" />
            </div>
            <div>
              <h1 className="text-lg font-bold text-[var(--foreground)]">FLUX AI PRO</h1>
              <p className="text-xs text-[var(--muted-foreground)]">Yasal Bilgiler</p>
            </div>
          </Link>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 py-12">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-8"
        >
          <div className="text-center mb-12">
            <h1 className="text-4xl font-bold text-[var(--foreground)] mb-4">
              Yasal Bilgiler
            </h1>
            <p className="text-lg text-[var(--muted-foreground)] max-w-2xl mx-auto">
              Hizmetlerimizi kullanırken geçerli olan yasal düzenlemeler ve politikalar
            </p>
          </div>

          <div className="grid gap-4">
            {LEGAL_PAGES.map((page, index) => {
              const Icon = page.icon;
              return (
                <motion.div
                  key={page.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.1 }}
                >
                  <Link href={page.href}>
                    <Card className="bg-[var(--card)] border-[var(--border)] hover:border-[var(--ring)] transition-all cursor-pointer group">
                      <CardContent className="p-6 flex items-center gap-4">
                        <div className={`w-14 h-14 rounded-xl flex items-center justify-center ${
                          page.color === "indigo" ? "bg-indigo-500/20" :
                          page.color === "emerald" ? "bg-emerald-500/20" :
                          "bg-amber-500/20"
                        }`}>
                          <Icon className={`w-7 h-7 ${
                            page.color === "indigo" ? "text-indigo-400" :
                            page.color === "emerald" ? "text-emerald-400" :
                            "text-amber-400"
                          }`} />
                        </div>
                        <div className="flex-1">
                          <h3 className="text-lg font-semibold text-[var(--foreground)] group-hover:text-indigo-400 transition-colors">
                            {page.title}
                          </h3>
                          <p className="text-sm text-[var(--muted-foreground)]">
                            {page.description}
                          </p>
                        </div>
                        <ChevronRight className="w-5 h-5 text-[var(--muted-foreground)] group-hover:text-[var(--foreground)] transition-colors" />
                      </CardContent>
                    </Card>
                  </Link>
                </motion.div>
              );
            })}
          </div>

          <div className="mt-12 p-6 rounded-xl bg-[var(--muted)]/50 border border-[var(--border)]">
            <p className="text-sm text-[var(--muted-foreground)] text-center">
              Son güncelleme: {new Date().toLocaleDateString("tr-TR", { year: "numeric", month: "long", day: "numeric" })}
            </p>
          </div>
        </motion.div>
      </main>
    </div>
  );
}
