'use client';

import React, { useState, useEffect } from 'react';
import { Wrench, Clock, Bell, Twitter, Mail } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

interface MaintenanceInfo {
  title: string;
  message: string;
  estimatedEnd?: Date;
  progress?: number;
}

// Bu bilgiler normalde API'den gelir
const maintenanceInfo: MaintenanceInfo = {
  title: 'Planlı Bakım',
  message: 'Sistemimizi daha iyi hale getirmek için bakım çalışması yapıyoruz. Kısa süre içinde geri döneceğiz.',
  estimatedEnd: new Date(Date.now() + 2 * 60 * 60 * 1000), // 2 saat sonra
  progress: 65,
};

function formatTimeRemaining(endDate: Date): string {
  const now = new Date();
  const diff = endDate.getTime() - now.getTime();
  
  if (diff <= 0) return 'Çok yakında';
  
  const hours = Math.floor(diff / (1000 * 60 * 60));
  const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
  
  if (hours > 0) {
    return `~${hours} saat ${minutes} dakika`;
  }
  return `~${minutes} dakika`;
}

export default function MaintenancePage() {
  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);
  const [timeRemaining, setTimeRemaining] = useState('');

  useEffect(() => {
    if (maintenanceInfo.estimatedEnd) {
      const updateTime = () => {
        setTimeRemaining(formatTimeRemaining(maintenanceInfo.estimatedEnd!));
      };
      updateTime();
      const interval = setInterval(updateTime, 60000);
      return () => clearInterval(interval);
    }
  }, []);

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    // API call to subscribe
    setSubscribed(true);
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-surface-0 px-4">
      <div className="text-center max-w-lg">
        {/* Icon */}
        <div className="mb-8">
          <div className="w-24 h-24 mx-auto rounded-full bg-warning/10 flex items-center justify-center">
            <Wrench className="w-12 h-12 text-warning animate-pulse" />
          </div>
        </div>

        {/* Content */}
        <h1 className="text-3xl font-bold text-text-strong mb-3">
          {maintenanceInfo.title}
        </h1>
        <p className="text-text-muted mb-6">
          {maintenanceInfo.message}
        </p>

        {/* Progress */}
        {maintenanceInfo.progress !== undefined && (
          <div className="mb-6">
            <div className="flex items-center justify-between text-sm mb-2">
              <span className="text-text-muted">İlerleme</span>
              <span className="text-text-strong font-medium">
                %{maintenanceInfo.progress}
              </span>
            </div>
            <div className="h-2 bg-surface-2 rounded-full overflow-hidden">
              <div
                className="h-full bg-accent rounded-full transition-all duration-500"
                style={{ width: `${maintenanceInfo.progress}%` }}
              />
            </div>
          </div>
        )}

        {/* Estimated Time */}
        {maintenanceInfo.estimatedEnd && (
          <div className="flex items-center justify-center gap-2 mb-8 p-3 rounded-lg bg-surface-1 border border-border-subtle">
            <Clock className="w-5 h-5 text-text-muted" />
            <span className="text-sm">
              Tahmini süre: <strong className="text-text-strong">{timeRemaining}</strong>
            </span>
          </div>
        )}

        {/* Notification Signup */}
        <div className="mb-8 p-4 rounded-lg bg-surface-1 border border-border-subtle">
          <div className="flex items-center gap-2 mb-3">
            <Bell className="w-5 h-5 text-accent" />
            <span className="font-medium text-text-strong">
              Hazır olduğunda haber ver
            </span>
          </div>
          
          {subscribed ? (
            <p className="text-sm text-green-500">
              ✓ Teşekkürler! Sistem hazır olduğunda size haber vereceğiz.
            </p>
          ) : (
            <form onSubmit={handleSubscribe} className="flex gap-2">
              <Input
                type="email"
                placeholder="E-posta adresiniz"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="flex-1"
              />
              <Button type="submit">
                Bildir
              </Button>
            </form>
          )}
        </div>

        {/* Social Links */}
        <div className="flex items-center justify-center gap-4">
          <a
            href="https://twitter.com/fluxai"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-2 text-sm text-text-muted hover:text-accent transition-colors"
          >
            <Twitter className="w-4 h-4" />
            Güncellemeler için takip edin
          </a>
          <span className="text-border">|</span>
          <a
            href="mailto:support@fluxai.pro"
            className="flex items-center gap-2 text-sm text-text-muted hover:text-accent transition-colors"
          >
            <Mail className="w-4 h-4" />
            İletişim
          </a>
        </div>
      </div>
    </div>
  );
}
