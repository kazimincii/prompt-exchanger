'use client';

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { 
  User, 
  Bell, 
  Shield, 
  Key, 
  Save,
  Loader2,
  ChevronRight
} from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useToast } from '@/components/ui/use-toast';
import { useAuth } from '@/contexts/AuthContext';
import { useProtectedRoute } from '@/hooks/useProtectedRoute';
import { PageLayout } from '@/components/layout';
import { apiClient } from '@/lib/api-client';
import { preferencesService } from '@/lib/api';
import Link from 'next/link';

export default function SettingsPage() {
  const { isLoading: authLoading, user } = useProtectedRoute({ requireAuth: true });
  const { updateUser } = useAuth();
  const { toast } = useToast();

  const [saving, setSaving] = useState(false);
  const [profile, setProfile] = useState({
    firstName: '',
    lastName: '',
    username: '',
    email: '',
  });
  const [notifications, setNotifications] = useState({
    emailNotifications: true,
    pushNotifications: true,
    jobCompleted: true,
    lowCredits: true,
    newFollower: true,
    newComment: true,
  });
  const [passwordForm, setPasswordForm] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });
  const [changingPassword, setChangingPassword] = useState(false);

  useEffect(() => {
    if (user) {
      setProfile({
        firstName: (user as any).firstName || '',
        lastName: (user as any).lastName || '',
        username: user.username || '',
        email: user.email || '',
      });
      // Fetch user preferences
      fetchPreferences();
    }
  }, [user]);

  const fetchPreferences = async () => {
    try {
      const prefs = await preferencesService.getPreferences();
      setNotifications({
        emailNotifications: prefs.emailNotifications,
        pushNotifications: prefs.pushNotifications,
        jobCompleted: prefs.notificationTypes.jobCompleted,
        lowCredits: prefs.notificationTypes.lowCredits,
        newFollower: prefs.notificationTypes.newFollower,
        newComment: prefs.notificationTypes.newComment,
      });
    } catch (error) {
      // Use defaults
    }
  };

  const handleSaveProfile = async () => {
    setSaving(true);
    try {
      const { data } = await apiClient.patch('/profiles/me', {
        firstName: profile.firstName,
        lastName: profile.lastName,
        username: profile.username,
      });
      
      if (data.user) {
        updateUser(data.user);
      }
      
      toast({
        title: 'Başarılı',
        description: 'Profil bilgileri güncellendi.',
        variant: 'success',
      });
    } catch (error: any) {
      toast({
        title: 'Hata',
        description: error.message || 'Profil güncellenemedi.',
        variant: 'error',
      });
    } finally {
      setSaving(false);
    }
  };

  const handleSaveNotifications = async () => {
    setSaving(true);
    try {
      await preferencesService.updatePreferences({
        emailNotifications: notifications.emailNotifications,
        pushNotifications: notifications.pushNotifications,
        notificationTypes: {
          jobCompleted: notifications.jobCompleted,
          lowCredits: notifications.lowCredits,
          newFollower: notifications.newFollower,
          newComment: notifications.newComment,
        },
      });
      toast({
        title: 'Başarılı',
        description: 'Bildirim tercihleri güncellendi.',
        variant: 'success',
      });
    } catch (error: any) {
      toast({
        title: 'Hata',
        description: error.message || 'Bildirim tercihleri güncellenemedi.',
        variant: 'error',
      });
    } finally {
      setSaving(false);
    }
  };

  const handleChangePassword = async () => {
    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      toast({
        title: 'Hata',
        description: 'Yeni şifreler eşleşmiyor.',
        variant: 'error',
      });
      return;
    }

    if (passwordForm.newPassword.length < 8) {
      toast({
        title: 'Hata',
        description: 'Şifre en az 8 karakter olmalıdır.',
        variant: 'error',
      });
      return;
    }

    setChangingPassword(true);
    try {
      await apiClient.post('/auth/change-password', {
        currentPassword: passwordForm.currentPassword,
        newPassword: passwordForm.newPassword,
      });
      
      setPasswordForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
      toast({
        title: 'Başarılı',
        description: 'Şifreniz güncellendi.',
        variant: 'success',
      });
    } catch (error: any) {
      toast({
        title: 'Hata',
        description: error.message || 'Şifre güncellenemedi.',
        variant: 'error',
      });
    } finally {
      setChangingPassword(false);
    }
  };

  if (authLoading) {
    return (
      <PageLayout>
        <div className="flex items-center justify-center min-h-screen">
          <Loader2 className="w-8 h-8 animate-spin text-primary" />
        </div>
      </PageLayout>
    );
  }

  const settingsLinks = [
    { href: '/settings/2fa', icon: Shield, label: 'İki Faktörlü Doğrulama', description: 'Hesabınızı ekstra güvenlik ile koruyun' },
    { href: '/settings/api-keys', icon: Key, label: 'API Anahtarları', description: 'API erişimi için anahtarlarınızı yönetin' },
  ];

  return (
    <PageLayout>
      <div className="container max-w-4xl py-10 mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <h1 className="text-3xl font-bold tracking-tight mb-2">Ayarlar</h1>
          <p className="text-muted-foreground">Hesap ve uygulama ayarlarınızı yönetin</p>
        </motion.div>

        <Tabs defaultValue="profile" className="space-y-6">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="profile" className="flex items-center gap-2">
              <User className="w-4 h-4" />
              Profil
            </TabsTrigger>
            <TabsTrigger value="notifications" className="flex items-center gap-2">
              <Bell className="w-4 h-4" />
              Bildirimler
            </TabsTrigger>
            <TabsTrigger value="security" className="flex items-center gap-2">
              <Shield className="w-4 h-4" />
              Güvenlik
            </TabsTrigger>
          </TabsList>

          {/* Profile Tab */}
          <TabsContent value="profile">
            <Card>
              <CardHeader>
                <CardTitle>Profil Bilgileri</CardTitle>
                <CardDescription>Kişisel bilgilerinizi güncelleyin</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="firstName">Ad</Label>
                    <Input
                      id="firstName"
                      value={profile.firstName}
                      onChange={(e) => setProfile({ ...profile, firstName: e.target.value })}
                      placeholder="Adınız"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="lastName">Soyad</Label>
                    <Input
                      id="lastName"
                      value={profile.lastName}
                      onChange={(e) => setProfile({ ...profile, lastName: e.target.value })}
                      placeholder="Soyadınız"
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="username">Kullanıcı Adı</Label>
                  <Input
                    id="username"
                    value={profile.username}
                    onChange={(e) => setProfile({ ...profile, username: e.target.value })}
                    placeholder="kullanici_adi"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="email">E-posta</Label>
                  <Input
                    id="email"
                    type="email"
                    value={profile.email}
                    disabled
                    className="bg-muted"
                  />
                  <p className="text-xs text-muted-foreground">E-posta adresi değiştirilemez</p>
                </div>
                <Button onClick={handleSaveProfile} disabled={saving}>
                  {saving ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      Kaydediliyor...
                    </>
                  ) : (
                    <>
                      <Save className="w-4 h-4 mr-2" />
                      Kaydet
                    </>
                  )}
                </Button>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Notifications Tab */}
          <TabsContent value="notifications">
            <Card>
              <CardHeader>
                <CardTitle>Bildirim Tercihleri</CardTitle>
                <CardDescription>Hangi bildirimleri almak istediğinizi seçin</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-medium">E-posta Bildirimleri</p>
                    <p className="text-sm text-muted-foreground">Önemli güncellemeler için e-posta alın</p>
                  </div>
                  <Switch
                    checked={notifications.emailNotifications}
                    onCheckedChange={(checked) => setNotifications({ ...notifications, emailNotifications: checked })}
                  />
                </div>
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-medium">Push Bildirimleri</p>
                    <p className="text-sm text-muted-foreground">Tarayıcı bildirimleri alın</p>
                  </div>
                  <Switch
                    checked={notifications.pushNotifications}
                    onCheckedChange={(checked) => setNotifications({ ...notifications, pushNotifications: checked })}
                  />
                </div>
                <div className="border-t pt-4 space-y-4">
                  <p className="font-medium text-sm text-muted-foreground">Bildirim Türleri</p>
                  <div className="flex items-center justify-between">
                    <p className="text-sm">İş tamamlandığında</p>
                    <Switch
                      checked={notifications.jobCompleted}
                      onCheckedChange={(checked) => setNotifications({ ...notifications, jobCompleted: checked })}
                    />
                  </div>
                  <div className="flex items-center justify-between">
                    <p className="text-sm">Düşük kredi uyarısı</p>
                    <Switch
                      checked={notifications.lowCredits}
                      onCheckedChange={(checked) => setNotifications({ ...notifications, lowCredits: checked })}
                    />
                  </div>
                  <div className="flex items-center justify-between">
                    <p className="text-sm">Yeni takipçi</p>
                    <Switch
                      checked={notifications.newFollower}
                      onCheckedChange={(checked) => setNotifications({ ...notifications, newFollower: checked })}
                    />
                  </div>
                  <div className="flex items-center justify-between">
                    <p className="text-sm">Yeni yorum</p>
                    <Switch
                      checked={notifications.newComment}
                      onCheckedChange={(checked) => setNotifications({ ...notifications, newComment: checked })}
                    />
                  </div>
                </div>
                <Button onClick={handleSaveNotifications} disabled={saving}>
                  {saving ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      Kaydediliyor...
                    </>
                  ) : (
                    <>
                      <Save className="w-4 h-4 mr-2" />
                      Kaydet
                    </>
                  )}
                </Button>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Security Tab */}
          <TabsContent value="security">
            <div className="space-y-4">
              {settingsLinks.map((link) => (
                <Link key={link.href} href={link.href}>
                  <Card className="hover:bg-accent/50 transition-colors cursor-pointer">
                    <CardContent className="flex items-center justify-between p-6">
                      <div className="flex items-center gap-4">
                        <div className="p-2 rounded-lg bg-primary/10">
                          <link.icon className="w-5 h-5 text-primary" />
                        </div>
                        <div>
                          <p className="font-medium">{link.label}</p>
                          <p className="text-sm text-muted-foreground">{link.description}</p>
                        </div>
                      </div>
                      <ChevronRight className="w-5 h-5 text-muted-foreground" />
                    </CardContent>
                  </Card>
                </Link>
              ))}

              <Card>
                <CardHeader>
                  <CardTitle>Şifre Değiştir</CardTitle>
                  <CardDescription>Hesap şifrenizi güncelleyin</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="currentPassword">Mevcut Şifre</Label>
                    <Input 
                      id="currentPassword" 
                      type="password"
                      value={passwordForm.currentPassword}
                      onChange={(e) => setPasswordForm({ ...passwordForm, currentPassword: e.target.value })}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="newPassword">Yeni Şifre</Label>
                    <Input 
                      id="newPassword" 
                      type="password"
                      value={passwordForm.newPassword}
                      onChange={(e) => setPasswordForm({ ...passwordForm, newPassword: e.target.value })}
                    />
                    <p className="text-xs text-muted-foreground">En az 8 karakter</p>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="confirmPassword">Yeni Şifre (Tekrar)</Label>
                    <Input 
                      id="confirmPassword" 
                      type="password"
                      value={passwordForm.confirmPassword}
                      onChange={(e) => setPasswordForm({ ...passwordForm, confirmPassword: e.target.value })}
                    />
                  </div>
                  <Button 
                    onClick={handleChangePassword} 
                    disabled={changingPassword || !passwordForm.currentPassword || !passwordForm.newPassword}
                  >
                    {changingPassword ? (
                      <>
                        <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                        Güncelleniyor...
                      </>
                    ) : (
                      'Şifreyi Güncelle'
                    )}
                  </Button>
                </CardContent>
              </Card>
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </PageLayout>
  );
}
