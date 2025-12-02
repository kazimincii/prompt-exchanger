"use client";

import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { 
  Sparkles, 
  Users, 
  FileText, 
  Settings, 
  BarChart3,
  Layers,
  Home,
  LogOut,
  Bell,
  Search,
  Plus,
  MoreHorizontal,
  TrendingUp,
  Eye,
  Trash2,
  Edit,
  Shield,
  Ban,
  CheckCircle,
  XCircle,
  RefreshCw,
  Download,
  AlertTriangle
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { cn } from "@/lib/utils";
import { useAuthStore } from "@/store/auth";
import { useAdminStore, AdminUser, AdminTemplate } from "@/store/auth";

const SIDEBAR_ITEMS = [
  { id: "dashboard", label: "Dashboard", icon: BarChart3 },
  { id: "users", label: "Kullanıcılar", icon: Users },
  { id: "templates", label: "Şablonlar", icon: Layers },
  { id: "prompts", label: "Promptlar", icon: FileText },
  { id: "settings", label: "Ayarlar", icon: Settings },
];

export default function AdminPage() {
  const router = useRouter();
  const { user, isAuthenticated, logout } = useAuthStore();
  const { 
    stats, 
    users, 
    templates, 
    isLoading,
    fetchStats, 
    fetchUsers, 
    fetchTemplates,
    updateUserStatus,
    updateUserRole,
    deleteUser,
    updateTemplateStatus,
    deleteTemplate
  } = useAdminStore();
  
  const [activeSection, setActiveSection] = useState("dashboard");
  const [searchQuery, setSearchQuery] = useState("");

  // Admin kontrolü
  useEffect(() => {
    if (!isAuthenticated) {
      router.push("/login");
      return;
    }
    
    if (user?.role !== "admin") {
      router.push("/");
      return;
    }
    
    // Verileri yükle
    fetchStats();
    fetchUsers();
    fetchTemplates();
  }, [isAuthenticated, user, router, fetchStats, fetchUsers, fetchTemplates]);

  const handleLogout = () => {
    logout();
    router.push("/login");
  };

  // Arama filtreleme
  const filteredUsers = users.filter(u => 
    u.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    u.email.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const filteredTemplates = templates.filter(t =>
    t.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    t.category.toLowerCase().includes(searchQuery.toLowerCase())
  );

  if (!isAuthenticated || user?.role !== "admin") {
    return (
      <div className="min-h-screen bg-[#09090b] flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-indigo-500/30 border-t-indigo-500 rounded-full animate-spin mx-auto mb-4" />
          <p className="text-zinc-400">Yetki kontrol ediliyor...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#09090b] flex">
      {/* Sidebar */}
      <aside className="w-64 bg-zinc-900/50 border-r border-zinc-800 flex flex-col">
        {/* Logo */}
        <div className="p-4 border-b border-zinc-800">
          <Link href="/" className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center">
              <Sparkles className="w-5 h-5 text-white" />
            </div>
            <div>
              <h1 className="text-lg font-bold text-white">Admin Panel</h1>
              <p className="text-xs text-zinc-500">Prompt Builder</p>
            </div>
          </Link>
        </div>

        {/* Navigation */}
        <nav className="flex-1 p-3 space-y-1">
          {SIDEBAR_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activeSection === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveSection(item.id)}
                className={cn(
                  "w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all",
                  isActive
                    ? "bg-indigo-500/20 text-indigo-300 border border-indigo-500/30"
                    : "text-zinc-400 hover:bg-zinc-800/50 hover:text-white"
                )}
              >
                <Icon className="w-5 h-5" />
                <span className="font-medium">{item.label}</span>
              </button>
            );
          })}
        </nav>

        {/* Bottom Links */}
        <div className="p-4 border-t border-zinc-800 space-y-2">
          <Link
            href="/"
            className="flex items-center gap-3 px-4 py-2 text-zinc-400 hover:text-white transition-colors"
          >
            <Home className="w-4 h-4" />
            <span className="text-sm">Ana Sayfaya Dön</span>
          </Link>
          <button 
            onClick={handleLogout}
            className="flex items-center gap-3 px-4 py-2 text-red-400 hover:text-red-300 transition-colors w-full"
          >
            <LogOut className="w-4 h-4" />
            <span className="text-sm">Çıkış Yap</span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col">
        {/* Header */}
        <header className="h-16 border-b border-zinc-800 flex items-center justify-between px-6">
          <div className="flex items-center gap-4">
            <h2 className="text-xl font-semibold text-white">
              {SIDEBAR_ITEMS.find((i) => i.id === activeSection)?.label}
            </h2>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => {
                fetchStats();
                fetchUsers();
                fetchTemplates();
              }}
              disabled={isLoading}
              className="text-zinc-400 hover:text-white"
            >
              <RefreshCw className={cn("w-4 h-4", isLoading && "animate-spin")} />
            </Button>
          </div>
          
          <div className="flex items-center gap-4">
            {/* Search */}
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500" />
              <Input
                placeholder="Ara..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-64 pl-10 bg-zinc-800/50 border-zinc-700 text-white placeholder:text-zinc-500"
              />
            </div>

            {/* Notifications */}
            <Button variant="outline" size="icon" className="bg-zinc-800/50 border-zinc-700 text-zinc-400 hover:text-white relative">
              <Bell className="w-4 h-4" />
              <span className="absolute -top-1 -right-1 w-3 h-3 bg-red-500 rounded-full text-[10px] flex items-center justify-center text-white">
                3
              </span>
            </Button>

            {/* User Menu */}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" className="flex items-center gap-2">
                  <Avatar className="w-8 h-8">
                    <AvatarFallback className="bg-gradient-to-br from-indigo-500 to-purple-600 text-white text-xs">
                      {user?.name?.split(" ").map(n => n[0]).join("") || "AD"}
                    </AvatarFallback>
                  </Avatar>
                  <span className="text-sm text-white">{user?.name || "Admin"}</span>
                  <Badge variant="outline" className="bg-indigo-500/20 text-indigo-300 border-indigo-500/30 text-xs">
                    Admin
                  </Badge>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-48 bg-zinc-900 border-zinc-800">
                <DropdownMenuItem className="text-zinc-300 focus:text-white focus:bg-zinc-800">
                  <Settings className="w-4 h-4 mr-2" /> Profil Ayarları
                </DropdownMenuItem>
                <DropdownMenuSeparator className="bg-zinc-800" />
                <DropdownMenuItem 
                  onClick={handleLogout}
                  className="text-red-400 focus:text-red-300 focus:bg-zinc-800"
                >
                  <LogOut className="w-4 h-4 mr-2" /> Çıkış
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </header>

        {/* Content */}
        <main className="flex-1 overflow-y-auto p-6">
          <AnimatePresence mode="wait">
            {/* Dashboard */}
            {activeSection === "dashboard" && (
              <DashboardSection stats={stats} users={users} templates={templates} />
            )}

            {/* Users */}
            {activeSection === "users" && (
              <UsersSection 
                users={filteredUsers}
                onUpdateStatus={updateUserStatus}
                onUpdateRole={updateUserRole}
                onDelete={deleteUser}
              />
            )}

            {/* Templates */}
            {activeSection === "templates" && (
              <TemplatesSection 
                templates={filteredTemplates}
                onUpdateStatus={updateTemplateStatus}
                onDelete={deleteTemplate}
              />
            )}

            {/* Prompts */}
            {activeSection === "prompts" && <PromptsSection />}

            {/* Settings */}
            {activeSection === "settings" && <SettingsSection />}
          </AnimatePresence>
        </main>
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════
// DASHBOARD SECTION
// ═══════════════════════════════════════════════════════════════════

function DashboardSection({ stats, users, templates }: { 
  stats: ReturnType<typeof useAdminStore.getState>["stats"] | null;
  users: AdminUser[];
  templates: AdminTemplate[];
}) {
  if (!stats) return null;

  const STATS = [
    { label: "Toplam Kullanıcı", value: stats.totalUsers.toLocaleString(), change: `+${stats.weeklyGrowth.users.toFixed(1)}%`, icon: Users, color: "indigo" },
    { label: "Oluşturulan Prompt", value: stats.totalPrompts.toLocaleString(), change: `+${stats.weeklyGrowth.prompts.toFixed(1)}%`, icon: FileText, color: "purple" },
    { label: "Aktif Şablon", value: stats.totalTemplates.toLocaleString(), change: `+${stats.weeklyGrowth.templates.toFixed(1)}%`, icon: Layers, color: "pink" },
    { label: "Günlük Kullanım", value: stats.dailyActiveUsers.toLocaleString(), change: "+15.7%", icon: TrendingUp, color: "emerald" },
  ];

  return (
    <motion.div
      key="dashboard"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      className="space-y-6"
    >
      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {STATS.map((stat) => (
          <Card key={stat.label} className="bg-zinc-900/50 border-zinc-800">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div className={cn(
                  "w-12 h-12 rounded-xl flex items-center justify-center",
                  stat.color === "indigo" && "bg-indigo-500/20",
                  stat.color === "purple" && "bg-purple-500/20",
                  stat.color === "pink" && "bg-pink-500/20",
                  stat.color === "emerald" && "bg-emerald-500/20"
                )}>
                  <stat.icon className={cn(
                    "w-6 h-6",
                    stat.color === "indigo" && "text-indigo-400",
                    stat.color === "purple" && "text-purple-400",
                    stat.color === "pink" && "text-pink-400",
                    stat.color === "emerald" && "text-emerald-400"
                  )} />
                </div>
                <Badge variant="outline" className="bg-emerald-500/10 text-emerald-400 border-emerald-500/30">
                  {stat.change}
                </Badge>
              </div>
              <div className="mt-4">
                <h3 className="text-3xl font-bold text-white">{stat.value}</h3>
                <p className="text-sm text-zinc-500">{stat.label}</p>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Recent Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Users */}
        <Card className="bg-zinc-900/50 border-zinc-800">
          <CardHeader>
            <CardTitle className="text-white">Son Kullanıcılar</CardTitle>
            <CardDescription>Yeni kaydolan kullanıcılar</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {users.slice(0, 5).map((user) => (
                <div key={user.id} className="flex items-center gap-4">
                  <Avatar className="w-10 h-10">
                    <AvatarFallback className="bg-gradient-to-br from-indigo-500 to-purple-600 text-white text-xs">
                      {user.name.split(" ").map(n => n[0]).join("")}
                    </AvatarFallback>
                  </Avatar>
                  <div className="flex-1">
                    <h4 className="font-medium text-white">{user.name}</h4>
                    <p className="text-sm text-zinc-500">{user.email}</p>
                  </div>
                  <Badge variant="outline" className={cn(
                    user.role === "admin" 
                      ? "bg-amber-500/10 text-amber-400 border-amber-500/30"
                      : "bg-zinc-500/10 text-zinc-400 border-zinc-500/30"
                  )}>
                    {user.role}
                  </Badge>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Popular Templates */}
        <Card className="bg-zinc-900/50 border-zinc-800">
          <CardHeader>
            <CardTitle className="text-white">Popüler Şablonlar</CardTitle>
            <CardDescription>En çok kullanılan şablonlar</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {templates.slice(0, 5).map((template, index) => (
                <div key={template.id} className="flex items-center gap-4">
                  <span className="text-lg font-bold text-zinc-500 w-6">
                    {index + 1}
                  </span>
                  <div className="flex-1">
                    <h4 className="font-medium text-white">{template.name}</h4>
                    <p className="text-sm text-zinc-500">{template.category}</p>
                  </div>
                  <div className="text-right">
                    <p className="font-semibold text-white">{template.uses.toLocaleString()}</p>
                    <p className="text-xs text-zinc-500">kullanım</p>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </motion.div>
  );
}

// ═══════════════════════════════════════════════════════════════════
// USERS SECTION
// ═══════════════════════════════════════════════════════════════════

function UsersSection({ 
  users, 
  onUpdateStatus, 
  onUpdateRole,
  onDelete 
}: {
  users: AdminUser[];
  onUpdateStatus: (id: string, status: AdminUser["status"]) => void;
  onUpdateRole: (id: string, role: AdminUser["role"]) => void;
  onDelete: (id: string) => void;
}) {
  return (
    <motion.div
      key="users"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
    >
      <Card className="bg-zinc-900/50 border-zinc-800">
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
            <CardTitle className="text-white">Kullanıcı Yönetimi</CardTitle>
            <CardDescription>{users.length} kayıtlı kullanıcı</CardDescription>
          </div>
          <Button className="bg-gradient-to-r from-indigo-500 to-purple-600">
            <Plus className="w-4 h-4 mr-2" />
            Kullanıcı Ekle
          </Button>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-zinc-800">
                  <th className="text-left py-3 px-4 text-sm font-medium text-zinc-500">Kullanıcı</th>
                  <th className="text-left py-3 px-4 text-sm font-medium text-zinc-500">Rol</th>
                  <th className="text-left py-3 px-4 text-sm font-medium text-zinc-500">Durum</th>
                  <th className="text-left py-3 px-4 text-sm font-medium text-zinc-500">Promptlar</th>
                  <th className="text-left py-3 px-4 text-sm font-medium text-zinc-500">Kayıt Tarihi</th>
                  <th className="text-right py-3 px-4 text-sm font-medium text-zinc-500">İşlemler</th>
                </tr>
              </thead>
              <tbody>
                {users.map((user) => (
                  <tr key={user.id} className="border-b border-zinc-800/50 hover:bg-zinc-800/30">
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-3">
                        <Avatar className="w-8 h-8">
                          <AvatarFallback className="bg-gradient-to-br from-indigo-500 to-purple-600 text-white text-xs">
                            {user.name.split(" ").map(n => n[0]).join("")}
                          </AvatarFallback>
                        </Avatar>
                        <div>
                          <span className="font-medium text-white">{user.name}</span>
                          <p className="text-xs text-zinc-500">{user.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="py-3 px-4">
                      <Badge variant="outline" className={cn(
                        user.role === "admin"
                          ? "bg-amber-500/10 text-amber-400 border-amber-500/30"
                          : "bg-zinc-500/10 text-zinc-400 border-zinc-500/30"
                      )}>
                        {user.role === "admin" && <Shield className="w-3 h-3 mr-1" />}
                        {user.role}
                      </Badge>
                    </td>
                    <td className="py-3 px-4">
                      <Badge variant="outline" className={cn(
                        user.status === "active" && "bg-emerald-500/10 text-emerald-400 border-emerald-500/30",
                        user.status === "inactive" && "bg-zinc-500/10 text-zinc-400 border-zinc-500/30",
                        user.status === "banned" && "bg-red-500/10 text-red-400 border-red-500/30"
                      )}>
                        {user.status === "active" && <CheckCircle className="w-3 h-3 mr-1" />}
                        {user.status === "inactive" && <XCircle className="w-3 h-3 mr-1" />}
                        {user.status === "banned" && <Ban className="w-3 h-3 mr-1" />}
                        {user.status}
                      </Badge>
                    </td>
                    <td className="py-3 px-4">
                      <span className="text-white">{user.promptCount}</span>
                    </td>
                    <td className="py-3 px-4 text-zinc-500">
                      {new Date(user.createdAt).toLocaleDateString("tr-TR")}
                    </td>
                    <td className="py-3 px-4 text-right">
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="icon" className="text-zinc-400 hover:text-white">
                            <MoreHorizontal className="w-4 h-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end" className="bg-zinc-900 border-zinc-800">
                          <DropdownMenuItem className="text-zinc-300 focus:text-white focus:bg-zinc-800">
                            <Eye className="w-4 h-4 mr-2" /> Görüntüle
                          </DropdownMenuItem>
                          <DropdownMenuItem className="text-zinc-300 focus:text-white focus:bg-zinc-800">
                            <Edit className="w-4 h-4 mr-2" /> Düzenle
                          </DropdownMenuItem>
                          <DropdownMenuSeparator className="bg-zinc-800" />
                          {user.role !== "admin" && (
                            <DropdownMenuItem 
                              onClick={() => onUpdateRole(user.id, "admin")}
                              className="text-amber-400 focus:text-amber-300 focus:bg-zinc-800"
                            >
                              <Shield className="w-4 h-4 mr-2" /> Admin Yap
                            </DropdownMenuItem>
                          )}
                          {user.status !== "banned" ? (
                            <DropdownMenuItem 
                              onClick={() => onUpdateStatus(user.id, "banned")}
                              className="text-orange-400 focus:text-orange-300 focus:bg-zinc-800"
                            >
                              <Ban className="w-4 h-4 mr-2" /> Yasakla
                            </DropdownMenuItem>
                          ) : (
                            <DropdownMenuItem 
                              onClick={() => onUpdateStatus(user.id, "active")}
                              className="text-emerald-400 focus:text-emerald-300 focus:bg-zinc-800"
                            >
                              <CheckCircle className="w-4 h-4 mr-2" /> Yasağı Kaldır
                            </DropdownMenuItem>
                          )}
                          <DropdownMenuSeparator className="bg-zinc-800" />
                          <DropdownMenuItem 
                            onClick={() => {
                              if (confirm(`${user.name} kullanıcısını silmek istediğinize emin misiniz?`)) {
                                onDelete(user.id);
                              }
                            }}
                            className="text-red-400 focus:text-red-300 focus:bg-zinc-800"
                          >
                            <Trash2 className="w-4 h-4 mr-2" /> Sil
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}

// ═══════════════════════════════════════════════════════════════════
// TEMPLATES SECTION
// ═══════════════════════════════════════════════════════════════════

function TemplatesSection({ 
  templates,
  onUpdateStatus,
  onDelete
}: {
  templates: AdminTemplate[];
  onUpdateStatus: (id: string, status: AdminTemplate["status"]) => void;
  onDelete: (id: string) => void;
}) {
  return (
    <motion.div
      key="templates"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
    >
      <Card className="bg-zinc-900/50 border-zinc-800">
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
            <CardTitle className="text-white">Şablon Yönetimi</CardTitle>
            <CardDescription>{templates.length} şablon</CardDescription>
          </div>
          <Button className="bg-gradient-to-r from-indigo-500 to-purple-600">
            <Plus className="w-4 h-4 mr-2" />
            Şablon Ekle
          </Button>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {templates.map((template) => (
              <Card key={template.id} className="bg-zinc-800/50 border-zinc-700">
                <CardContent className="p-4">
                  <div className="flex items-start justify-between mb-3">
                    <div>
                      <h3 className="font-semibold text-white">{template.name}</h3>
                      <p className="text-sm text-zinc-500">{template.category}</p>
                    </div>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon" className="text-zinc-400 hover:text-white h-8 w-8">
                          <MoreHorizontal className="w-4 h-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end" className="bg-zinc-900 border-zinc-800">
                        <DropdownMenuItem className="text-zinc-300 focus:text-white focus:bg-zinc-800">
                          <Edit className="w-4 h-4 mr-2" /> Düzenle
                        </DropdownMenuItem>
                        {template.status === "published" ? (
                          <DropdownMenuItem 
                            onClick={() => onUpdateStatus(template.id, "archived")}
                            className="text-amber-400 focus:text-amber-300 focus:bg-zinc-800"
                          >
                            <XCircle className="w-4 h-4 mr-2" /> Arşivle
                          </DropdownMenuItem>
                        ) : (
                          <DropdownMenuItem 
                            onClick={() => onUpdateStatus(template.id, "published")}
                            className="text-emerald-400 focus:text-emerald-300 focus:bg-zinc-800"
                          >
                            <CheckCircle className="w-4 h-4 mr-2" /> Yayınla
                          </DropdownMenuItem>
                        )}
                        <DropdownMenuSeparator className="bg-zinc-800" />
                        <DropdownMenuItem 
                          onClick={() => {
                            if (confirm(`${template.name} şablonunu silmek istediğinize emin misiniz?`)) {
                              onDelete(template.id);
                            }
                          }}
                          className="text-red-400 focus:text-red-300 focus:bg-zinc-800"
                        >
                          <Trash2 className="w-4 h-4 mr-2" /> Sil
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </div>
                  
                  <div className="flex items-center gap-2 mb-3">
                    <Badge variant="outline" className={cn(
                      template.status === "published" && "bg-emerald-500/10 text-emerald-400 border-emerald-500/30",
                      template.status === "draft" && "bg-amber-500/10 text-amber-400 border-amber-500/30",
                      template.status === "archived" && "bg-zinc-500/10 text-zinc-400 border-zinc-500/30"
                    )}>
                      {template.status}
                    </Badge>
                    <span className="text-xs text-zinc-500">{template.uses.toLocaleString()} kullanım</span>
                  </div>
                  
                  <div className="text-xs text-zinc-500">
                    <span>Oluşturan: {template.author}</span>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}

// ═══════════════════════════════════════════════════════════════════
// PROMPTS SECTION
// ═══════════════════════════════════════════════════════════════════

function PromptsSection() {
  return (
    <motion.div
      key="prompts"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      className="space-y-6"
    >
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="bg-zinc-900/50 border-zinc-800">
          <CardContent className="p-6 text-center">
            <div className="w-12 h-12 rounded-xl bg-indigo-500/20 flex items-center justify-center mx-auto mb-4">
              <FileText className="w-6 h-6 text-indigo-400" />
            </div>
            <h3 className="text-2xl font-bold text-white">48,392</h3>
            <p className="text-sm text-zinc-500">Toplam Prompt</p>
          </CardContent>
        </Card>
        
        <Card className="bg-zinc-900/50 border-zinc-800">
          <CardContent className="p-6 text-center">
            <div className="w-12 h-12 rounded-xl bg-emerald-500/20 flex items-center justify-center mx-auto mb-4">
              <TrendingUp className="w-6 h-6 text-emerald-400" />
            </div>
            <h3 className="text-2xl font-bold text-white">1,234</h3>
            <p className="text-sm text-zinc-500">Bugün Oluşturulan</p>
          </CardContent>
        </Card>
        
        <Card className="bg-zinc-900/50 border-zinc-800">
          <CardContent className="p-6 text-center">
            <div className="w-12 h-12 rounded-xl bg-purple-500/20 flex items-center justify-center mx-auto mb-4">
              <Download className="w-6 h-6 text-purple-400" />
            </div>
            <h3 className="text-2xl font-bold text-white">23,847</h3>
            <p className="text-sm text-zinc-500">Kopyalanan</p>
          </CardContent>
        </Card>
      </div>

      <Card className="bg-zinc-900/50 border-zinc-800">
        <CardHeader>
          <CardTitle className="text-white">Prompt Kategorileri</CardTitle>
          <CardDescription>Kategori bazlı dağılım</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {[
              { name: "Portrait", count: 12453, percentage: 26 },
              { name: "Landscape", count: 9876, percentage: 20 },
              { name: "Product", count: 7654, percentage: 16 },
              { name: "Architecture", count: 6543, percentage: 14 },
              { name: "Abstract", count: 5432, percentage: 11 },
              { name: "Other", count: 6434, percentage: 13 },
            ].map((cat) => (
              <div key={cat.name} className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-white">{cat.name}</span>
                  <span className="text-sm text-zinc-500">{cat.count.toLocaleString()} ({cat.percentage}%)</span>
                </div>
                <div className="h-2 bg-zinc-800 rounded-full overflow-hidden">
                  <div 
                    className="h-full bg-gradient-to-r from-indigo-500 to-purple-600 rounded-full transition-all duration-500"
                    style={{ width: `${cat.percentage}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}

// ═══════════════════════════════════════════════════════════════════
// SETTINGS SECTION
// ═══════════════════════════════════════════════════════════════════

function SettingsSection() {
  const [apiKey, setApiKey] = useState("");
  const [siteName, setSiteName] = useState("Prompt Builder");
  
  return (
    <motion.div
      key="settings"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
    >
      <Card className="bg-zinc-900/50 border-zinc-800">
        <CardHeader>
          <CardTitle className="text-white">Sistem Ayarları</CardTitle>
          <CardDescription>Uygulama ayarlarını yapılandırın</CardDescription>
        </CardHeader>
        <CardContent>
          <Tabs defaultValue="general" className="w-full">
            <TabsList className="bg-zinc-800/50 mb-6">
              <TabsTrigger value="general">Genel</TabsTrigger>
              <TabsTrigger value="api">API</TabsTrigger>
              <TabsTrigger value="security">Güvenlik</TabsTrigger>
            </TabsList>
            
            <TabsContent value="general" className="space-y-6">
              <div className="space-y-2">
                <label className="text-sm font-medium text-zinc-300">Site Adı</label>
                <Input
                  value={siteName}
                  onChange={(e) => setSiteName(e.target.value)}
                  className="bg-zinc-800/50 border-zinc-700 text-white"
                />
              </div>
              
              <div className="space-y-2">
                <label className="text-sm font-medium text-zinc-300">Varsayılan Dil</label>
                <select className="w-full px-3 py-2 rounded-md bg-zinc-800/50 border border-zinc-700 text-white">
                  <option value="tr">Türkçe</option>
                  <option value="en">English</option>
                </select>
              </div>
              
              <Button className="bg-gradient-to-r from-indigo-500 to-purple-600">
                Kaydet
              </Button>
            </TabsContent>
            
            <TabsContent value="api" className="space-y-6">
              <div className="p-4 rounded-lg bg-amber-500/10 border border-amber-500/30 flex items-start gap-3">
                <AlertTriangle className="w-5 h-5 text-amber-400 flex-shrink-0 mt-0.5" />
                <div>
                  <p className="text-sm text-amber-200">API anahtarlarını güvenli bir yerde saklayın.</p>
                  <p className="text-xs text-amber-400/70 mt-1">Bu anahtarları paylaşmayın ve açıkta bırakmayın.</p>
                </div>
              </div>
              
              <div className="space-y-2">
                <label className="text-sm font-medium text-zinc-300">OpenAI API Key</label>
                <Input
                  type="password"
                  value={apiKey}
                  onChange={(e) => setApiKey(e.target.value)}
                  placeholder="sk-..."
                  className="bg-zinc-800/50 border-zinc-700 text-white"
                />
              </div>
              
              <Button className="bg-gradient-to-r from-indigo-500 to-purple-600">
                API Kaydet
              </Button>
            </TabsContent>
            
            <TabsContent value="security" className="space-y-6">
              <div className="space-y-4">
                <div className="flex items-center justify-between p-4 rounded-lg bg-zinc-800/50 border border-zinc-700">
                  <div>
                    <h4 className="font-medium text-white">İki Faktörlü Doğrulama</h4>
                    <p className="text-sm text-zinc-500">Hesap güvenliğini artırın</p>
                  </div>
                  <Button variant="outline" className="border-zinc-700 text-zinc-300">
                    Etkinleştir
                  </Button>
                </div>
                
                <div className="flex items-center justify-between p-4 rounded-lg bg-zinc-800/50 border border-zinc-700">
                  <div>
                    <h4 className="font-medium text-white">Oturum Yönetimi</h4>
                    <p className="text-sm text-zinc-500">Aktif oturumları görüntüle</p>
                  </div>
                  <Button variant="outline" className="border-zinc-700 text-zinc-300">
                    Görüntüle
                  </Button>
                </div>
                
                <div className="flex items-center justify-between p-4 rounded-lg bg-zinc-800/50 border border-zinc-700">
                  <div>
                    <h4 className="font-medium text-white">Şifre Değiştir</h4>
                    <p className="text-sm text-zinc-500">Admin şifrenizi güncelleyin</p>
                  </div>
                  <Button variant="outline" className="border-zinc-700 text-zinc-300">
                    Değiştir
                  </Button>
                </div>
              </div>
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>
    </motion.div>
  );
}
