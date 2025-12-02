'use client';

import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Skeleton } from '@/components/ui/skeleton';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Image,
  Zap,
  TrendingUp,
  Clock,
  Star,
  Download,
  Eye,
  Heart,
  RefreshCw,
  Calendar,
  Globe,
} from 'lucide-react';
import { useDashboardStats, useRecentActivity, useUsageStats } from '@/hooks/useSWRQuery';
import { useTimezone, COMMON_TIMEZONES } from '@/hooks/useTimezone';
import { AreaChart } from '@/components/charts/AreaChart';
import { BarChart } from '@/components/charts/BarChart';
import { PieChart } from '@/components/charts/PieChart';

export default function DashboardPage() {
  const { timezone, setTimezone, formatDateTime, formatRelative } = useTimezone();
  const { stats, isLoading: statsLoading, refresh: refreshStats } = useDashboardStats();
  const { activities, isLoading: activitiesLoading, refresh: refreshActivities } = useRecentActivity(10);
  const { usage, isLoading: usageLoading } = useUsageStats(timezone);

  const [activeTab, setActiveTab] = useState('overview');

  const handleRefresh = () => {
    refreshStats();
    refreshActivities();
  };

  return (
    <div className="container mx-auto py-8 px-4 space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold">Dashboard</h1>
          <p className="text-text-muted">Hesap özeti ve istatistikleriniz</p>
        </div>
        <div className="flex items-center gap-3">
          {/* Timezone Selector */}
          <Select value={timezone} onValueChange={setTimezone}>
            <SelectTrigger className="w-[200px]">
              <Globe className="w-4 h-4 mr-2" />
              <SelectValue placeholder="Saat Dilimi" />
            </SelectTrigger>
            <SelectContent>
              {COMMON_TIMEZONES.map((tz) => (
                <SelectItem key={tz.value} value={tz.value}>{tz.label}</SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Button variant="outline" onClick={handleRefresh}>
            <RefreshCw className="w-4 h-4 mr-2" />
            Yenile
          </Button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatsCard
          title="Toplam Görsel"
          value={stats?.totalImages || 0}
          icon={Image}
          trend={stats?.imagesTrend}
          isLoading={statsLoading}
        />
        <StatsCard
          title="Kredi Bakiyesi"
          value={stats?.credits || 0}
          icon={Zap}
          suffix=" kredi"
          isLoading={statsLoading}
        />
        <StatsCard
          title="Bu Ay Kullanım"
          value={stats?.monthlyUsage || 0}
          icon={TrendingUp}
          trend={stats?.usageTrend}
          isLoading={statsLoading}
        />
        <StatsCard
          title="Ortalama Süre"
          value={stats?.avgGenerationTime || 0}
          icon={Clock}
          suffix="s"
          isLoading={statsLoading}
        />
      </div>

      {/* Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList>
          <TabsTrigger value="overview">Genel Bakış</TabsTrigger>
          <TabsTrigger value="usage">Kullanım</TabsTrigger>
          <TabsTrigger value="activity">Aktivite</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-6 mt-6">
          <div className="grid lg:grid-cols-2 gap-6">
            {/* Usage Chart */}
            <Card>
              <CardHeader>
                <CardTitle>Haftalık Kullanım</CardTitle>
                <CardDescription>Son 7 günlük görsel oluşturma</CardDescription>
              </CardHeader>
              <CardContent>
                {usageLoading ? (
                  <Skeleton className="h-64 w-full" />
                ) : (
                  <AreaChart
                    data={(usage?.weeklyData || []).map((d: any) => ({ label: d.date, value: d.count }))}
                    height={250}
                    width={500}
                  />
                )}
              </CardContent>
            </Card>

            {/* Model Distribution */}
            <Card>
              <CardHeader>
                <CardTitle>Model Dağılımı</CardTitle>
                <CardDescription>Kullanılan AI modelleri</CardDescription>
              </CardHeader>
              <CardContent>
                {usageLoading ? (
                  <Skeleton className="h-64 w-full" />
                ) : (
                  <PieChart
                    data={(usage?.modelDistribution || []).map((d: any, i: number) => ({
                      label: d.model,
                      value: d.count,
                      color: ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6'][i % 5],
                    }))}
                    size={250}
                    innerRadius={60}
                  />
                )}
              </CardContent>
            </Card>
          </div>

          {/* Quick Stats */}
          <div className="grid sm:grid-cols-3 gap-4">
            <Card>
              <CardContent className="pt-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-text-muted">Toplam Beğeni</p>
                    <p className="text-2xl font-bold">{stats?.totalLikes || 0}</p>
                  </div>
                  <Heart className="w-8 h-8 text-red-500" />
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="pt-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-text-muted">Toplam Görüntülenme</p>
                    <p className="text-2xl font-bold">{stats?.totalViews || 0}</p>
                  </div>
                  <Eye className="w-8 h-8 text-blue-500" />
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="pt-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-text-muted">İndirmeler</p>
                    <p className="text-2xl font-bold">{stats?.totalDownloads || 0}</p>
                  </div>
                  <Download className="w-8 h-8 text-green-500" />
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="usage" className="space-y-6 mt-6">
          <Card>
            <CardHeader>
              <CardTitle>Aylık Kullanım Trendi</CardTitle>
            </CardHeader>
            <CardContent>
              {usageLoading ? (
                <Skeleton className="h-80 w-full" />
              ) : (
                <BarChart
                  data={(usage?.monthlyData || []).map((d: any) => ({ label: d.month, value: d.count }))}
                  height={300}
                  width={600}
                  showValues
                />
              )}
            </CardContent>
          </Card>

          {/* Usage Breakdown */}
          <div className="grid sm:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Kredi Kullanımı</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span>Kullanılan</span>
                    <span>{usage?.creditsUsed || 0} / {usage?.creditsTotal || 0}</span>
                  </div>
                  <Progress value={((usage?.creditsUsed || 0) / (usage?.creditsTotal || 1)) * 100} />
                </div>
                <p className="text-sm text-text-muted">
                  Kalan: {(usage?.creditsTotal || 0) - (usage?.creditsUsed || 0)} kredi
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Depolama Kullanımı</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span>Kullanılan</span>
                    <span>{usage?.storageUsed || 0} MB / {usage?.storageTotal || 0} MB</span>
                  </div>
                  <Progress value={((usage?.storageUsed || 0) / (usage?.storageTotal || 1)) * 100} />
                </div>
                <p className="text-sm text-text-muted">
                  Kalan: {(usage?.storageTotal || 0) - (usage?.storageUsed || 0)} MB
                </p>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="activity" className="mt-6">
          <Card>
            <CardHeader>
              <CardTitle>Son Aktiviteler</CardTitle>
              <CardDescription>Hesabınızdaki son işlemler</CardDescription>
            </CardHeader>
            <CardContent>
              {activitiesLoading ? (
                <div className="space-y-4">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <div key={i} className="flex items-center gap-4">
                      <Skeleton className="w-10 h-10 rounded-full" />
                      <div className="flex-1 space-y-2">
                        <Skeleton className="h-4 w-3/4" />
                        <Skeleton className="h-3 w-1/2" />
                      </div>
                    </div>
                  ))}
                </div>
              ) : activities.length === 0 ? (
                <div className="text-center py-8 text-text-muted">
                  <Clock className="w-12 h-12 mx-auto mb-4 opacity-50" />
                  <p>Henüz aktivite yok</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {activities.map((activity: any) => (
                    <div key={activity.id} className="flex items-start gap-4 p-3 rounded-lg hover:bg-surface-1 transition-colors">
                      <div className={`p-2 rounded-full ${getActivityColor(activity.type)}`}>
                        {getActivityIcon(activity.type)}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-medium">{activity.title}</p>
                        <p className="text-sm text-text-muted truncate">{activity.description}</p>
                      </div>
                      <span className="text-xs text-text-muted whitespace-nowrap">
                        {formatRelative(activity.createdAt)}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}

// Stats Card Component
interface StatsCardProps {
  title: string;
  value: number;
  icon: React.ElementType;
  trend?: number;
  suffix?: string;
  isLoading?: boolean;
}

function StatsCard({ title, value, icon: Icon, trend, suffix = '', isLoading }: StatsCardProps) {
  if (isLoading) {
    return (
      <Card>
        <CardContent className="pt-6">
          <div className="flex items-center justify-between">
            <div className="space-y-2">
              <Skeleton className="h-4 w-24" />
              <Skeleton className="h-8 w-16" />
            </div>
            <Skeleton className="w-10 h-10 rounded-full" />
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardContent className="pt-6">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm text-text-muted">{title}</p>
            <p className="text-2xl font-bold">
              {value.toLocaleString()}{suffix}
            </p>
            {trend !== undefined && (
              <Badge variant={trend >= 0 ? 'default' : 'destructive'} className="mt-1">
                {trend >= 0 ? '+' : ''}{trend}%
              </Badge>
            )}
          </div>
          <div className="p-3 bg-primary/10 rounded-full">
            <Icon className="w-6 h-6 text-primary" />
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

// Helper functions
function getActivityIcon(type: string) {
  switch (type) {
    case 'generation': return <Image className="w-4 h-4 text-white" />;
    case 'like': return <Heart className="w-4 h-4 text-white" />;
    case 'download': return <Download className="w-4 h-4 text-white" />;
    case 'view': return <Eye className="w-4 h-4 text-white" />;
    default: return <Star className="w-4 h-4 text-white" />;
  }
}

function getActivityColor(type: string) {
  switch (type) {
    case 'generation': return 'bg-blue-500';
    case 'like': return 'bg-red-500';
    case 'download': return 'bg-green-500';
    case 'view': return 'bg-purple-500';
    default: return 'bg-gray-500';
  }
}
