"use client";

import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { 
  Sparkles, 
  Mail, 
  Lock, 
  Eye, 
  EyeOff, 
  Github, 
  Chrome,
  ArrowRight,
  Wand2,
  Zap,
  Layers,
  AlertCircle,
  Shield,
  ArrowLeft
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { OAuthButtons } from "@/components/auth/OAuthButtons";
import { useAuth } from "@/contexts/AuthContext";
import { useProtectedRoute } from "@/hooks/useProtectedRoute";

export default function LoginPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirectTo = searchParams.get("redirect") || "/";
  const { login, register, verifyTwoFactor, cancelTwoFactor, twoFactorPending } = useAuth();

  // Redirect authenticated users away from login page
  useProtectedRoute({
    redirectIfAuthenticated: true,
    authenticatedRedirect: redirectTo
  });

  const [isLogin, setIsLogin] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [twoFactorCode, setTwoFactorCode] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Form değiştiğinde hata mesajını temizle
  useEffect(() => {
    if (error) {
      setError(null);
    }
  }, [email, password, name, isLogin, twoFactorCode]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);

    try {
      if (isLogin) {
        const result = await login(email, password);
        if (!result.requiresTwoFactor) {
          router.push(redirectTo);
        }
        // If 2FA is required, the UI will switch to 2FA input
      } else {
        await register(email, password, name);
        router.push(redirectTo);
      }
    } catch (err: any) {
      setError(err.message || "Bir hata oluştu");
    } finally {
      setSubmitting(false);
    }
  };

  const handleTwoFactorSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);

    try {
      await verifyTwoFactor(twoFactorCode);
      router.push(redirectTo);
    } catch (err: any) {
      setError(err.message || "2FA doğrulama başarısız");
    } finally {
      setSubmitting(false);
    }
  };

  const handleCancelTwoFactor = () => {
    cancelTwoFactor();
    setTwoFactorCode("");
    setError(null);
  };

  const features = [
    { icon: Wand2, title: "Akıllı Prompt Oluşturma", desc: "AI destekli prompt önerileri" },
    { icon: Zap, title: "Hızlı Üretim", desc: "Saniyeler içinde profesyonel promptlar" },
    { icon: Layers, title: "Şablon Sistemi", desc: "Kaydet ve tekrar kullan" },
  ];

  return (
    <div className="min-h-screen bg-[#09090b] flex">
      {/* Sol Panel - Giriş Formu */}
      <div className="w-full lg:w-1/2 flex items-center justify-center p-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="w-full max-w-md"
        >
          {/* Logo */}
          <div className="flex items-center gap-3 mb-8">
            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center shadow-lg shadow-indigo-500/25">
              <Sparkles className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-white">Prompt Builder</h1>
              <p className="text-sm text-zinc-500">AI Görsel Üretim Aracı</p>
            </div>
          </div>

          {/* Form Card */}
          <Card className="border-zinc-800 bg-zinc-900/50 backdrop-blur-xl">
            {/* 2FA Verification Step */}
            {twoFactorPending ? (
              <>
                <CardHeader className="space-y-1">
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={handleCancelTwoFactor}
                      className="p-1 rounded-lg hover:bg-zinc-800 text-zinc-400 hover:text-white transition-colors"
                    >
                      <ArrowLeft className="w-5 h-5" />
                    </button>
                    <CardTitle className="text-2xl text-white">
                      İki Faktörlü Doğrulama
                    </CardTitle>
                  </div>
                  <CardDescription className="text-zinc-400">
                    Authenticator uygulamanızdaki 6 haneli kodu girin
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <form onSubmit={handleTwoFactorSubmit} className="space-y-4">
                    <div className="flex justify-center mb-4">
                      <div className="w-16 h-16 rounded-full bg-gradient-to-br from-indigo-500/20 to-purple-500/20 flex items-center justify-center">
                        <Shield className="w-8 h-8 text-indigo-400" />
                      </div>
                    </div>
                    
                    <div className="space-y-2">
                      <Label htmlFor="twoFactorCode" className="text-zinc-300">Doğrulama Kodu</Label>
                      <Input
                        id="twoFactorCode"
                        type="text"
                        inputMode="numeric"
                        pattern="[0-9]*"
                        maxLength={6}
                        placeholder="000000"
                        value={twoFactorCode}
                        onChange={(e) => setTwoFactorCode(e.target.value.replace(/\D/g, ''))}
                        className="text-center text-2xl tracking-widest bg-zinc-800/50 border-zinc-700 text-white placeholder:text-zinc-500 focus:border-indigo-500"
                        autoFocus
                      />
                    </div>

                    {/* Error Message */}
                    {error && (
                      <motion.div
                        initial={{ opacity: 0, y: -10 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="flex items-center gap-2 p-3 rounded-lg bg-red-500/10 border border-red-500/30 text-red-400 text-sm"
                      >
                        <AlertCircle className="w-4 h-4 flex-shrink-0" />
                        <span>{error}</span>
                      </motion.div>
                    )}

                    <Button 
                      type="submit" 
                      className="w-full bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-600 hover:to-purple-700 text-white"
                      disabled={submitting || twoFactorCode.length !== 6}
                    >
                      {submitting ? (
                        <div className="flex items-center gap-2">
                          <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                          <span>Doğrulanıyor...</span>
                        </div>
                      ) : (
                        <div className="flex items-center gap-2">
                          <span>Doğrula</span>
                          <ArrowRight className="w-4 h-4" />
                        </div>
                      )}
                    </Button>

                    <p className="text-xs text-zinc-500 text-center">
                      Yedek kodunuzu da kullanabilirsiniz
                    </p>
                  </form>
                </CardContent>
              </>
            ) : (
              <>
                <CardHeader className="space-y-1">
                  <CardTitle className="text-2xl text-white">
                    {isLogin ? "Hoş Geldiniz" : "Hesap Oluşturun"}
                  </CardTitle>
                  <CardDescription className="text-zinc-400">
                    {isLogin 
                      ? "Hesabınıza giriş yaparak devam edin" 
                      : "Yeni bir hesap oluşturarak başlayın"}
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <form onSubmit={handleSubmit} className="space-y-4">
                {!isLogin && (
                  <div className="space-y-2">
                    <Label htmlFor="name" className="text-zinc-300">Ad Soyad</Label>
                    <Input
                      id="name"
                      placeholder="Adınızı girin"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className="bg-zinc-800/50 border-zinc-700 text-white placeholder:text-zinc-500 focus:border-indigo-500"
                    />
                  </div>
                )}
                
                <div className="space-y-2">
                  <Label htmlFor="email" className="text-zinc-300">E-posta</Label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500" />
                    <Input
                      id="email"
                      type="email"
                      placeholder="ornek@email.com"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="pl-10 bg-zinc-800/50 border-zinc-700 text-white placeholder:text-zinc-500 focus:border-indigo-500"
                    />
                  </div>
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="password" className="text-zinc-300">Şifre</Label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500" />
                    <Input
                      id="password"
                      type={showPassword ? "text" : "password"}
                      placeholder="••••••••"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="pl-10 pr-10 bg-zinc-800/50 border-zinc-700 text-white placeholder:text-zinc-500 focus:border-indigo-500"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-500 hover:text-zinc-300"
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                {isLogin && (
                  <div className="flex items-center justify-end">
                    <Link 
                      href="/forgot-password"
                      className="text-sm text-indigo-400 hover:text-indigo-300"
                    >
                      Şifremi Unuttum
                    </Link>
                  </div>
                )}

                {/* Error Message */}
                {error && (
                  <motion.div
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="flex items-center gap-2 p-3 rounded-lg bg-red-500/10 border border-red-500/30 text-red-400 text-sm"
                  >
                    <AlertCircle className="w-4 h-4 flex-shrink-0" />
                    <span>{error}</span>
                  </motion.div>
                )}

                <Button 
                  type="submit" 
                  className="w-full bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-600 hover:to-purple-700 text-white"
                  disabled={submitting}
                >
                  {submitting ? (
                    <div className="flex items-center gap-2">
                      <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                      <span>İşleniyor...</span>
                    </div>
                  ) : (
                    <div className="flex items-center gap-2">
                      <span>{isLogin ? "Giriş Yap" : "Kayıt Ol"}</span>
                      <ArrowRight className="w-4 h-4" />
                    </div>
                  )}
                </Button>
              </form>

              <div className="relative my-6">
                <Separator className="bg-zinc-800" />
                <span className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 bg-zinc-900 px-2 text-xs text-zinc-500">
                  veya
                </span>
              </div>

              {/* Social Login */}
              <OAuthButtons />
                </CardContent>
                <CardFooter className="justify-center border-t border-zinc-800 pt-6">
                  <p className="text-sm text-zinc-400">
                    {isLogin ? "Hesabınız yok mu?" : "Zaten hesabınız var mı?"}{" "}
                    <button
                      onClick={() => setIsLogin(!isLogin)}
                      className="text-indigo-400 hover:text-indigo-300 font-medium"
                    >
                      {isLogin ? "Kayıt Olun" : "Giriş Yapın"}
                    </button>
                  </p>
                </CardFooter>
              </>
            )}
          </Card>

          {/* Demo link */}
          <div className="mt-6 text-center space-y-3">
            <Link 
              href="/" 
              className="text-sm text-zinc-500 hover:text-zinc-300 inline-flex items-center gap-1"
            >
              Demo olarak devam et
              <ArrowRight className="w-3 h-3" />
            </Link>
            
            {/* Demo Credentials */}
            <div className="p-3 rounded-lg bg-zinc-800/50 border border-zinc-700/50">
              <p className="text-xs text-zinc-500 mb-2">Demo Giriş Bilgileri:</p>
              <div className="flex items-center justify-center gap-4 text-xs">
                <div>
                  <span className="text-zinc-500">E-posta:</span>{" "}
                  <button 
                    type="button"
                    onClick={() => setEmail("admin@fluxai.pro")}
                    className="text-indigo-400 hover:text-indigo-300"
                  >
                    admin@fluxai.pro
                  </button>
                </div>
                <div>
                  <span className="text-zinc-500">Şifre:</span>{" "}
                  <button 
                    type="button"
                    onClick={() => setPassword("admin123")}
                    className="text-indigo-400 hover:text-indigo-300"
                  >
                    admin123
                  </button>
                </div>
              </div>
            </div>
          </div>
        </motion.div>
      </div>

      {/* Sağ Panel - Özellikler */}
      <div className="hidden lg:flex w-1/2 bg-gradient-to-br from-indigo-500/10 via-purple-500/10 to-pink-500/10 border-l border-zinc-800 items-center justify-center p-12">
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.5, delay: 0.2 }}
          className="max-w-lg"
        >
          <h2 className="text-4xl font-bold text-white mb-4">
            AI ile Profesyonel
            <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 to-purple-400">
              Prompt Oluşturun
            </span>
          </h2>
          <p className="text-lg text-zinc-400 mb-8">
            Midjourney, DALL-E, Stable Diffusion ve daha fazlası için 
            optimize edilmiş promptlar oluşturun.
          </p>

          <div className="space-y-4">
            {features.map((feature, index) => (
              <motion.div
                key={feature.title}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.5, delay: 0.3 + index * 0.1 }}
                className="flex items-start gap-4 p-4 rounded-xl bg-zinc-900/50 border border-zinc-800"
              >
                <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-indigo-500/20 to-purple-500/20 flex items-center justify-center">
                  <feature.icon className="w-5 h-5 text-indigo-400" />
                </div>
                <div>
                  <h3 className="font-semibold text-white">{feature.title}</h3>
                  <p className="text-sm text-zinc-500">{feature.desc}</p>
                </div>
              </motion.div>
            ))}
          </div>

          {/* Stats */}
          <div className="grid grid-cols-3 gap-4 mt-8">
            {[
              { value: "10K+", label: "Kullanıcı" },
              { value: "50K+", label: "Prompt" },
              { value: "99%", label: "Memnuniyet" },
            ].map((stat) => (
              <div key={stat.label} className="text-center">
                <div className="text-2xl font-bold text-white">{stat.value}</div>
                <div className="text-sm text-zinc-500">{stat.label}</div>
              </div>
            ))}
          </div>
        </motion.div>
      </div>
    </div>
  );
}






