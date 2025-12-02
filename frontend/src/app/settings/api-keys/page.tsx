'use client';

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { 
  Key, 
  Plus, 
  Copy, 
  Check, 
  Trash2,
  Loader2,
  ArrowLeft,
  AlertTriangle,
  RefreshCw,
  Shield,
  Clock,
  Eye,
  EyeOff
} from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { useToast } from '@/components/ui/use-toast';
import { useProtectedRoute } from '@/hooks/useProtectedRoute';
import { PageLayout } from '@/components/layout';
import Link from 'next/link';
import { apiKeysService, ApiKey, ApiKeyPermissions } from '@/lib/api';

// ApiKey type is imported from @/lib/api

export default function ApiKeysPage() {
  const { isLoading: authLoading } = useProtectedRoute({ requireAuth: true });
  const { toast } = useToast();

  const [loading, setLoading] = useState(true);
  const [apiKeys, setApiKeys] = useState<ApiKey[]>([]);
  const [createDialogOpen, setCreateDialogOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [selectedKey, setSelectedKey] = useState<ApiKey | null>(null);
  const [newKeyData, setNewKeyData] = useState<{ key: string } | null>(null);
  const [copiedKey, setCopiedKey] = useState(false);
  
  const [newKeyForm, setNewKeyForm] = useState({
    name: '',
    expiresInDays: 30,
    permissions: {
      imageGeneration: true,
      videoGeneration: false,
      marketplace: false,
      templates: true,
      analytics: false,
    },
  });

  const [creating, setCreating] = useState(false);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    if (!authLoading) {
      fetchApiKeys();
    }
  }, [authLoading]);

  const fetchApiKeys = async () => {
    try {
      const response = await apiKeysService.listApiKeys();
      setApiKeys(response.data || []);
    } catch (error) {
      console.error('Failed to fetch API keys:', error);
      toast({
        title: 'Hata',
        description: 'API anahtarları yüklenemedi',
        variant: 'error',
      });
    } finally {
      setLoading(false);
    }
  };

  const handleCreateKey = async () => {
    // Validate key name
    const nameValidation = apiKeysService.validateKeyName(newKeyForm.name);
    if (!nameValidation.valid) {
      toast({
        title: 'Hata',
        description: nameValidation.error || 'Geçersiz anahtar adı',
        variant: 'error',
      });
      return;
    }

    // Validate expiry days
    const expiryValidation = apiKeysService.validateExpiryDays(newKeyForm.expiresInDays);
    if (!expiryValidation.valid) {
      toast({
        title: 'Hata',
        description: expiryValidation.error || 'Geçersiz süre',
        variant: 'error',
      });
      return;
    }

    setCreating(true);
    try {
      const result = await apiKeysService.createApiKey(newKeyForm);
      
      if (result.key) {
        setNewKeyData({ key: result.key });
        fetchApiKeys();
        toast({
          title: 'Başarılı',
          description: 'API anahtarı oluşturuldu',
          variant: 'success',
        });
      }
    } catch (error: any) {
      toast({
        title: 'Hata',
        description: error.message || 'API anahtarı oluşturulamadı',
        variant: 'error',
      });
    } finally {
      setCreating(false);
    }
  };

  const handleDeleteKey = async () => {
    if (!selectedKey) return;

    setDeleting(true);
    try {
      await apiKeysService.revokeApiKey(selectedKey.id);
      
      setApiKeys(apiKeys.filter(k => k.id !== selectedKey.id));
      setDeleteDialogOpen(false);
      setSelectedKey(null);
      toast({
        title: 'Başarılı',
        description: 'API anahtarı silindi',
        variant: 'success',
      });
    } catch (error: any) {
      toast({
        title: 'Hata',
        description: error.message || 'API anahtarı silinemedi',
        variant: 'error',
      });
    } finally {
      setDeleting(false);
    }
  };

  const handleRotateKey = async (apiKey: ApiKey) => {
    try {
      const result = await apiKeysService.rotateApiKey(apiKey.id);
      if (result.key) {
        setNewKeyData({ key: result.key });
        fetchApiKeys();
        toast({
          title: 'Başarılı',
          description: 'API anahtarı yenilendi',
          variant: 'success',
        });
      }
    } catch (error: any) {
      toast({
        title: 'Hata',
        description: error.message || 'API anahtarı yenilenemedi',
        variant: 'error',
      });
    }
  };

  const copyToClipboard = async (text: string) => {
    const success = await apiKeysService.copyToClipboard(text);
    if (success) {
      setCopiedKey(true);
      setTimeout(() => setCopiedKey(false), 2000);
    }
  };

  const formatDate = (dateString: string | null) => {
    if (!dateString) return 'Hiç';
    return new Date(dateString).toLocaleDateString('tr-TR', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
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
      <div className="container max-w-4xl py-10 mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <Link href="/settings" className="inline-flex items-center text-sm text-muted-foreground hover:text-foreground mb-6">
            <ArrowLeft className="w-4 h-4 mr-2" />
            Ayarlara Dön
          </Link>

          <div className="flex items-center justify-between mb-8">
            <div className="flex items-center gap-4">
              <div className="p-3 rounded-xl bg-primary/10">
                <Key className="w-8 h-8 text-primary" />
              </div>
              <div>
                <h1 className="text-2xl font-bold">API Anahtarları</h1>
                <p className="text-muted-foreground">API erişimi için anahtarlarınızı yönetin</p>
              </div>
            </div>
            <Button onClick={() => setCreateDialogOpen(true)}>
              <Plus className="w-4 h-4 mr-2" />
              Yeni Anahtar
            </Button>
          </div>

          {apiKeys.length === 0 ? (
            <Card>
              <CardContent className="flex flex-col items-center justify-center py-12">
                <Key className="w-12 h-12 text-muted-foreground mb-4" />
                <h3 className="text-lg font-medium mb-2">Henüz API anahtarınız yok</h3>
                <p className="text-muted-foreground text-center mb-4">
                  API anahtarları, uygulamalarınızın FLUX AI Pro API'sine erişmesini sağlar.
                </p>
                <Button onClick={() => setCreateDialogOpen(true)}>
                  <Plus className="w-4 h-4 mr-2" />
                  İlk Anahtarınızı Oluşturun
                </Button>
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-4">
              {apiKeys.map((apiKey) => (
                <Card key={apiKey.id} className={apiKeysService.isExpired(apiKey) ? 'border-red-500/50 opacity-75' : apiKeysService.isExpiringSoon(apiKey) ? 'border-amber-500/50' : ''}>
                  <CardContent className="p-6">
                    <div className="flex items-start justify-between">
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <Key className="w-4 h-4 text-muted-foreground" />
                          <h3 className="font-medium">{apiKey.name}</h3>
                          <Badge variant={
                            apiKeysService.getExpiryStatusColor(apiKey) === 'red' ? 'destructive' :
                            apiKeysService.getExpiryStatusColor(apiKey) === 'orange' ? 'outline' : 'secondary'
                          }>
                            {apiKeysService.getExpiryStatusText(apiKey)}
                          </Badge>
                        </div>
                        <p className="text-sm text-muted-foreground">
                          Oluşturulma: {formatDate(apiKey.createdAt)}
                        </p>
                        <div className="flex items-center gap-2 text-sm text-muted-foreground">
                          <Clock className="w-3 h-3" />
                          <span>Son Kullanım: {apiKeysService.formatLastUsed(apiKey)}</span>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleRotateKey(apiKey)}
                          title="Anahtarı Yenile"
                        >
                          <RefreshCw className="w-4 h-4" />
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => {
                            setSelectedKey(apiKey);
                            setDeleteDialogOpen(true);
                          }}
                          title="Anahtarı Sil"
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    </div>
                    
                    {/* Permissions */}
                    <div className="mt-4 flex flex-wrap gap-2">
                      {apiKeysService.getEnabledPermissions(apiKey.permissions).map((permission) => (
                        <Badge key={permission} variant="secondary">
                          {permission}
                        </Badge>
                      ))}
                    </div>

                    {/* Expiry Warnings */}
                    {apiKeysService.isExpiringSoon(apiKey) && !apiKeysService.isExpired(apiKey) && (
                      <div className="mt-3 p-2 bg-amber-500/10 border border-amber-500/30 rounded text-sm flex items-center gap-2">
                        <AlertTriangle className="w-4 h-4 text-amber-500" />
                        <span className="text-amber-500">
                          Bu anahtar yakında sona erecek. Yenilemeyi düşünün.
                        </span>
                      </div>
                    )}
                    {apiKeysService.isExpired(apiKey) && (
                      <div className="mt-3 p-2 bg-red-500/10 border border-red-500/30 rounded text-sm flex items-center gap-2">
                        <AlertTriangle className="w-4 h-4 text-red-500" />
                        <span className="text-red-500">
                          Bu anahtarın süresi dolmuş ve artık geçerli değil.
                        </span>
                      </div>
                    )}
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </motion.div>

        {/* Create Dialog */}
        <Dialog open={createDialogOpen} onOpenChange={(open) => {
          setCreateDialogOpen(open);
          if (!open) {
            setNewKeyData(null);
            setNewKeyForm({
              name: '',
              expiresInDays: 30,
              permissions: {
                imageGeneration: true,
                videoGeneration: false,
                marketplace: false,
                templates: true,
                analytics: false,
              },
            });
          }
        }}>
          <DialogContent className="max-w-md">
            <DialogHeader>
              <DialogTitle>
                {newKeyData ? 'API Anahtarı Oluşturuldu' : 'Yeni API Anahtarı'}
              </DialogTitle>
              <DialogDescription>
                {newKeyData 
                  ? 'Bu anahtarı güvenli bir yerde saklayın. Tekrar gösterilmeyecektir.'
                  : 'API anahtarınız için bir isim ve izinler belirleyin.'
                }
              </DialogDescription>
            </DialogHeader>

            {newKeyData ? (
              <div className="space-y-4">
                <div className="p-4 bg-yellow-500/10 border border-yellow-500/30 rounded-lg">
                  <div className="flex items-center gap-2 text-yellow-500 mb-2">
                    <AlertTriangle className="w-4 h-4" />
                    <span className="font-medium">Önemli</span>
                  </div>
                  <p className="text-sm text-muted-foreground">
                    Bu anahtar sadece bir kez gösterilecektir. Lütfen güvenli bir yerde saklayın.
                  </p>
                </div>
                <div className="space-y-2">
                  <Label>API Anahtarı</Label>
                  <div className="flex gap-2">
                    <Input 
                      value={newKeyData.key} 
                      readOnly 
                      className="font-mono text-sm"
                    />
                    <Button
                      variant="outline"
                      size="icon"
                      onClick={() => copyToClipboard(newKeyData.key)}
                    >
                      {copiedKey ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                    </Button>
                  </div>
                </div>
                <Button className="w-full" onClick={() => setCreateDialogOpen(false)}>
                  Tamam
                </Button>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="keyName">Anahtar Adı</Label>
                  <Input
                    id="keyName"
                    value={newKeyForm.name}
                    onChange={(e) => setNewKeyForm({ ...newKeyForm, name: e.target.value })}
                    placeholder="Örn: Production API"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="expiresIn">Geçerlilik Süresi (Gün)</Label>
                  <Input
                    id="expiresIn"
                    type="number"
                    min={1}
                    max={365}
                    value={newKeyForm.expiresInDays}
                    onChange={(e) => setNewKeyForm({ ...newKeyForm, expiresInDays: parseInt(e.target.value) || 30 })}
                  />
                </div>
                <div className="space-y-3">
                  <Label>İzinler</Label>
                  {[
                    { key: 'imageGeneration', label: 'Görsel Üretimi' },
                    { key: 'videoGeneration', label: 'Video Üretimi' },
                    { key: 'marketplace', label: 'Marketplace' },
                    { key: 'templates', label: 'Şablonlar' },
                    { key: 'analytics', label: 'Analitik' },
                  ].map(({ key, label }) => (
                    <div key={key} className="flex items-center justify-between">
                      <span className="text-sm">{label}</span>
                      <Switch
                        checked={(newKeyForm.permissions as any)[key]}
                        onCheckedChange={(checked) => setNewKeyForm({
                          ...newKeyForm,
                          permissions: { ...newKeyForm.permissions, [key]: checked }
                        })}
                      />
                    </div>
                  ))}
                </div>
                <DialogFooter>
                  <Button variant="outline" onClick={() => setCreateDialogOpen(false)}>
                    İptal
                  </Button>
                  <Button onClick={handleCreateKey} disabled={creating}>
                    {creating ? (
                      <>
                        <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                        Oluşturuluyor...
                      </>
                    ) : (
                      'Oluştur'
                    )}
                  </Button>
                </DialogFooter>
              </div>
            )}
          </DialogContent>
        </Dialog>

        {/* Delete Dialog */}
        <Dialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>API Anahtarını Sil</DialogTitle>
              <DialogDescription>
                "{selectedKey?.name}" anahtarını silmek istediğinizden emin misiniz? 
                Bu işlem geri alınamaz ve bu anahtarı kullanan tüm uygulamalar çalışmayı durduracaktır.
              </DialogDescription>
            </DialogHeader>
            <DialogFooter>
              <Button variant="outline" onClick={() => setDeleteDialogOpen(false)}>
                İptal
              </Button>
              <Button variant="destructive" onClick={handleDeleteKey} disabled={deleting}>
                {deleting ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Siliniyor...
                  </>
                ) : (
                  'Sil'
                )}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </PageLayout>
  );
}
