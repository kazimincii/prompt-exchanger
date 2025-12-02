'use client';

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { 
  Shield, 
  Smartphone, 
  Copy, 
  Check, 
  AlertTriangle,
  Loader2,
  ArrowLeft,
  RefreshCw
} from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/components/ui/use-toast';
import { useProtectedRoute } from '@/hooks/useProtectedRoute';
import { PageLayout } from '@/components/layout';
import { apiClient, api } from '@/lib/api-client';
import Link from 'next/link';

export default function TwoFactorSetupPage() {
  const { isLoading: authLoading } = useProtectedRoute({ requireAuth: true });
  const { toast } = useToast();

  const [loading, setLoading] = useState(true);
  const [setupLoading, setSetupLoading] = useState(false);
  const [verifyLoading, setVerifyLoading] = useState(false);
  const [disableLoading, setDisableLoading] = useState(false);
  
  const [is2FAEnabled, setIs2FAEnabled] = useState(false);
  const [backupCodesRemaining, setBackupCodesRemaining] = useState(0);
  
  const [setupData, setSetupData] = useState<{
    qrCode: string;
    secret: string;
    backupCodes: string[];
  } | null>(null);
  
  const [verificationCode, setVerificationCode] = useState('');
  const [disablePassword, setDisablePassword] = useState('');
  const [copiedSecret, setCopiedSecret] = useState(false);
  const [copiedBackupCodes, setCopiedBackupCodes] = useState(false);

  useEffect(() => {
    if (!authLoading) {
      fetchStatus();
    }
  }, [authLoading]);

  const fetchStatus = async () => {
    try {
      const { data } = await apiClient.get('/2fa/status');
      if (data.success) {
        setIs2FAEnabled(data.data.enabled);
        setBackupCodesRemaining(data.data.backupCodesRemaining);
      }
    } catch (error) {
      console.error('Failed to fetch 2FA status:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleStartSetup = async () => {
    setSetupLoading(true);
    try {
      const { data } = await apiClient.post('/2fa/setup');
      
      if (data.success) {
        setSetupData(data.data);
      } else {
        toast({
          title: 'Hata',
          description: data.message || '2FA kurulumu başlatılamadı',
          variant: 'error',
        });
      }
    } catch (error: any) {
      toast({
        title: 'Hata',
        description: error.message || '2FA kurulumu başlatılamadı',
        variant: 'error',
      });
    } finally {
      setSetupLoading(false);
    }
  };

  const handleVerify = async () => {
    if (verificationCode.length !== 6) {
      toast({
        title: 'Hata',
        description: 'Lütfen 6 haneli doğrulama kodunu girin',
        variant: 'error',
      });
      return;
    }

    setVerifyLoading(true);
    try {
      const response = await api.twoFactor.verify(verificationCode);
      const data = response.data as any;
      
      if (data.success) {
        setIs2FAEnabled(true);
        setSetupData(null);
        toast({
          title: 'Başarılı',
          description: 'İki faktörlü doğrulama etkinleştirildi',
          variant: 'success',
        });
        fetchStatus();
      } else {
        toast({
          title: 'Hata',
          description: data.message || 'Doğrulama başarısız',
          variant: 'error',
        });
      }
    } catch (error: any) {
      toast({
        title: 'Hata',
        description: error.message || 'Doğrulama başarısız',
        variant: 'error',
      });
    } finally {
      setVerifyLoading(false);
    }
  };

  const handleDisable = async () => {
    if (!disablePassword) {
      toast({
        title: 'Hata',
        description: 'Lütfen şifrenizi girin',
        variant: 'error',
      });
      return;
    }

    setDisableLoading(true);
    try {
      const response = await api.twoFactor.disable(disablePassword);
      const data = response.data as any;
      
      if (data.success) {
        setIs2FAEnabled(false);
        setDisablePassword('');
        toast({
          title: 'Başarılı',
          description: 'İki faktörlü doğrulama devre dışı bırakıldı',
          variant: 'success',
        });
      } else {
        toast({
          title: 'Hata',
          description: data.message || 'İşlem başarısız',
          variant: 'error',
        });
      }
    } catch (error: any) {
      toast({
        title: 'Hata',
        description: error.message || 'İşlem başarısız',
        variant: 'error',
      });
    } finally {
      setDisableLoading(false);
    }
  };

  const copyToClipboard = async (text: string, type: 'secret' | 'backup') => {
    await navigator.clipboard.writeText(text);
    if (type === 'secret') {
      setCopiedSecret(true);
      setTimeout(() => setCopiedSecret(false), 2000);
    } else {
      setCopiedBackupCodes(true);
      setTimeout(() => setCopiedBackupCodes(false), 2000);
    }
  };

  if (authLoading || loading) {
    return (
      <PageLayout>
        <div className="flex items-center justify-center min-h-screen">
          <Loader2 className="w-8 h-8 animate-spin text-primary" />
        </div>
      </PageLayout>
    );
  }

  return (
    <PageLayout>
      <div className="container max-w-2xl py-10 mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <Link href="/settings" className="inline-flex items-center text-sm text-muted-foreground hover:text-foreground mb-6">
            <ArrowLeft className="w-4 h-4 mr-2" />
            Ayarlara Dön
          </Link>

          <div className="flex items-center gap-4 mb-8">
            <div className="p-3 rounded-xl bg-primary/10">
              <Shield className="w-8 h-8 text-primary" />
            </div>
            <div>
              <h1 className="text-2xl font-bold">İki Faktörlü Doğrulama</h1>
              <p className="text-muted-foreground">Hesabınızı ekstra güvenlik katmanı ile koruyun</p>
            </div>
          </div>

          {is2FAEnabled ? (
            // 2FA Enabled State
            <div className="space-y-6">
              <Card className="border-green-500/50 bg-green-500/5">
                <CardContent className="flex items-center gap-4 p-6">
                  <div className="p-2 rounded-full bg-green-500/20">
                    <Check className="w-6 h-6 text-green-500" />
                  </div>
                  <div>
                    <p className="font-medium text-green-500">2FA Aktif</p>
                    <p className="text-sm text-muted-foreground">
                      Hesabınız iki faktörlü doğrulama ile korunuyor
                    </p>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Yedek Kodlar</CardTitle>
                  <CardDescription>
                    Kalan yedek kod sayısı: {backupCodesRemaining}
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  {backupCodesRemaining < 3 && (
                    <div className="flex items-center gap-2 p-3 mb-4 rounded-lg bg-yellow-500/10 text-yellow-500">
                      <AlertTriangle className="w-5 h-5" />
                      <p className="text-sm">Yedek kodlarınız azaldı. Yeni kodlar oluşturmanızı öneririz.</p>
                    </div>
                  )}
                  <Button variant="outline" className="w-full">
                    <RefreshCw className="w-4 h-4 mr-2" />
                    Yeni Yedek Kodlar Oluştur
                  </Button>
                </CardContent>
              </Card>

              <Card className="border-red-500/30">
                <CardHeader>
                  <CardTitle className="text-red-500">2FA'yı Devre Dışı Bırak</CardTitle>
                  <CardDescription>
                    Bu işlem hesabınızın güvenliğini azaltacaktır
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="disablePassword">Şifrenizi Girin</Label>
                    <Input
                      id="disablePassword"
                      type="password"
                      value={disablePassword}
                      onChange={(e) => setDisablePassword(e.target.value)}
                      placeholder="Mevcut şifreniz"
                    />
                  </div>
                  <Button 
                    variant="destructive" 
                    onClick={handleDisable}
                    disabled={disableLoading}
                  >
                    {disableLoading ? (
                      <>
                        <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                        İşleniyor...
                      </>
                    ) : (
                      '2FA\'yı Devre Dışı Bırak'
                    )}
                  </Button>
                </CardContent>
              </Card>
            </div>
          ) : setupData ? (
            // Setup in Progress
            <div className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Smartphone className="w-5 h-5" />
                    Adım 1: QR Kodu Taratın
                  </CardTitle>
                  <CardDescription>
                    Google Authenticator veya benzeri bir uygulama ile QR kodu taratın
                  </CardDescription>
                </CardHeader>
                <CardContent className="flex flex-col items-center">
                  <div className="p-4 bg-white rounded-xl mb-4">
                    <img src={setupData.qrCode} alt="2FA QR Code" className="w-48 h-48" />
                  </div>
                  <div className="w-full space-y-2">
                    <Label>Manuel Giriş Kodu</Label>
                    <div className="flex gap-2">
                      <Input value={setupData.secret} readOnly className="font-mono text-sm" />
                      <Button
                        variant="outline"
                        size="icon"
                        onClick={() => copyToClipboard(setupData.secret, 'secret')}
                      >
                        {copiedSecret ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Adım 2: Yedek Kodları Kaydedin</CardTitle>
                  <CardDescription>
                    Bu kodları güvenli bir yerde saklayın. Telefonunuza erişemezseniz bu kodları kullanabilirsiniz.
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-2 gap-2 p-4 bg-muted rounded-lg font-mono text-sm mb-4">
                    {setupData.backupCodes.map((code, index) => (
                      <div key={index} className="p-2 bg-background rounded">
                        {code}
                      </div>
                    ))}
                  </div>
                  <Button
                    variant="outline"
                    className="w-full"
                    onClick={() => copyToClipboard(setupData.backupCodes.join('\n'), 'backup')}
                  >
                    {copiedBackupCodes ? (
                      <>
                        <Check className="w-4 h-4 mr-2" />
                        Kopyalandı!
                      </>
                    ) : (
                      <>
                        <Copy className="w-4 h-4 mr-2" />
                        Tüm Kodları Kopyala
                      </>
                    )}
                  </Button>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Adım 3: Doğrulama Kodunu Girin</CardTitle>
                  <CardDescription>
                    Authenticator uygulamanızdaki 6 haneli kodu girin
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <Input
                    type="text"
                    maxLength={6}
                    value={verificationCode}
                    onChange={(e) => setVerificationCode(e.target.value.replace(/\D/g, ''))}
                    placeholder="000000"
                    className="text-center text-2xl font-mono tracking-widest"
                  />
                  <Button 
                    className="w-full" 
                    onClick={handleVerify}
                    disabled={verifyLoading || verificationCode.length !== 6}
                  >
                    {verifyLoading ? (
                      <>
                        <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                        Doğrulanıyor...
                      </>
                    ) : (
                      'Doğrula ve Etkinleştir'
                    )}
                  </Button>
                </CardContent>
              </Card>
            </div>
          ) : (
            // Initial State - Not Enabled
            <Card>
              <CardHeader>
                <CardTitle>2FA Etkinleştir</CardTitle>
                <CardDescription>
                  İki faktörlü doğrulama, hesabınıza giriş yaparken şifrenize ek olarak 
                  telefonunuzdaki bir uygulama tarafından oluşturulan kod girmenizi gerektirir.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="p-4 rounded-lg bg-muted space-y-2">
                  <p className="font-medium">Gereksinimler:</p>
                  <ul className="text-sm text-muted-foreground space-y-1">
                    <li>• Google Authenticator, Authy veya benzeri bir uygulama</li>
                    <li>• Yedek kodları güvenli bir yerde saklama imkanı</li>
                  </ul>
                </div>
                <Button 
                  className="w-full" 
                  onClick={handleStartSetup}
                  disabled={setupLoading}
                >
                  {setupLoading ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      Hazırlanıyor...
                    </>
                  ) : (
                    <>
                      <Shield className="w-4 h-4 mr-2" />
                      2FA Kurulumunu Başlat
                    </>
                  )}
                </Button>
              </CardContent>
            </Card>
          )}
        </motion.div>
      </div>
    </PageLayout>
  );
}
