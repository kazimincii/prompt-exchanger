"use client";

import React from "react";
import { WifiOff, RefreshCw, Home } from "lucide-react";
import { Button } from "@/components/ui/button";
import Link from "next/link";

export default function OfflinePage() {
  const handleRetry = () => {
    window.location.reload();
  };

  return (
    <div className="min-h-screen bg-[var(--background)] flex items-center justify-center p-4">
      <div className="text-center max-w-md">
        <div className="w-24 h-24 rounded-full bg-amber-500/20 flex items-center justify-center mx-auto mb-6">
          <WifiOff className="w-12 h-12 text-amber-400" />
        </div>
        
        <h1 className="text-3xl font-bold text-[var(--foreground)] mb-4">
          Çevrimdışısınız
        </h1>
        
        <p className="text-[var(--muted-foreground)] mb-8">
          İnternet bağlantınız yok gibi görünüyor. Lütfen bağlantınızı kontrol edin ve tekrar deneyin.
        </p>
        
        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          <Button onClick={handleRetry} className="bg-indigo-500 hover:bg-indigo-600">
            <RefreshCw className="w-4 h-4 mr-2" />
            Tekrar Dene
          </Button>
          
          <Link href="/">
            <Button variant="outline" className="w-full sm:w-auto">
              <Home className="w-4 h-4 mr-2" />
              Ana Sayfa
            </Button>
          </Link>
        </div>
        
        <div className="mt-12 p-4 rounded-lg bg-[var(--card)] border border-[var(--border)]">
          <p className="text-sm text-[var(--muted-foreground)]">
            Çevrimdışı modda bazı özellikler sınırlı olabilir. 
            Daha önce görüntülediğiniz içerikler önbellekten yüklenebilir.
          </p>
        </div>
      </div>
    </div>
  );
}
