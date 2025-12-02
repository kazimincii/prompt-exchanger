"use client";

import React, { useState, useEffect } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  Sparkles, ArrowLeft, Settings, Share2, Heart, Image as ImageIcon,
  Layers, Calendar, MapPin, Link as LinkIcon, Twitter, Github,
  Grid, List, Filter, MoreHorizontal, UserPlus, MessageCircle, Ban
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Separator } from "@/components/ui/separator";
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem,
  DropdownMenuSeparator, DropdownMenuTrigger
} from "@/components/ui/dropdown-menu";
import { cn } from "@/lib/utils";
import { useAuthStore } from "@/store/auth";

interface UserProfile {
  id: string;
  username: string;
  name: string;
  bio: string;
  avatar?: string;
  location?: string;
  website?: string;
  twitter?: string;
  github?: string;
  isPublic: boolean;
  createdAt: string;
  stats: { prompts: number; collections: number; likes: number; followers: number; following: number };
}

interface PromptItem {
  id: string;
  title: string;
  preview: string;
  likes: number;
  createdAt: string;
}

// Mock data
const MOCK_USER: UserProfile = {
  id: "1",
  username: "johndoe",
  name: "John Doe",
  bio: "AI görsel sanatçısı ve prompt mühendisi. Midjourney ve DALL-E ile çalışıyorum.",
  avatar: "",
  location: "İstanbul, Türkiye",
  website: "https://johndoe.com",
  twitter: "johndoe",
  github: "johndoe",
  isPublic: true,
  createdAt: "2024-01-15",
  stats: { prompts: 156, collections: 12, likes: 2340, followers: 1250, following: 89 }
};

const MOCK_PROMPTS: PromptItem[] = Array.from({ length: 12 }, (_, i) => ({
  id: `prompt-${i}`,
  title: `Prompt ${i + 1}`,
  preview: `https://picsum.photos/seed/${i}/400/400`,
  likes: Math.floor(Math.random() * 500),
  createdAt: new Date(Date.now() - Math.random() * 30 * 24 * 60 * 60 * 1000).toISOString()
}));

export default function ProfilePage() {
  const params = useParams();
  const username = params.username as string;
  const { user: currentUser, isAuthenticated } = useAuthStore();
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [prompts, setPrompts] = useState<PromptItem[]>([]);
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
  const [isFollowing, setIsFollowing] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  const isOwnProfile = currentUser?.username === username;

  useEffect(() => {
    // Simulate API call
    setTimeout(() => {
      setProfile({ ...MOCK_USER, username });
      setPrompts(MOCK_PROMPTS);
      setIsLoading(false);
    }, 500);
  }, [username]);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-[var(--background)] flex items-center justify-center">
        <div className="w-12 h-12 border-4 border-indigo-500/30 border-t-indigo-500 rounded-full animate-spin" />
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="min-h-screen bg-[var(--background)] flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-[var(--foreground)] mb-2">Kullanıcı Bulunamadı</h1>
          <p className="text-[var(--muted-foreground)] mb-4">@{username} kullanıcısı mevcut değil.</p>
          <Link href="/explore"><Button>Keşfet</Button></Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[var(--background)]">
      {/* Header */}
      <header className="sticky top-0 z-50 bg-[var(--card)]/80 backdrop-blur-xl border-b border-[var(--border)]">
        <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Link href="/explore">
              <Button variant="ghost" size="icon"><ArrowLeft className="w-5 h-5" /></Button>
            </Link>
            <div>
              <h1 className="font-semibold text-[var(--foreground)]">{profile.name}</h1>
              <p className="text-xs text-[var(--muted-foreground)]">{profile.stats.prompts} prompt</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="ghost" size="icon"><Share2 className="w-5 h-5" /></Button>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon"><MoreHorizontal className="w-5 h-5" /></Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="bg-[var(--card)] border-[var(--border)]">
                <DropdownMenuItem>Paylaş</DropdownMenuItem>
                {!isOwnProfile && (
                  <>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem className="text-red-400"><Ban className="w-4 h-4 mr-2" />Engelle</DropdownMenuItem>
                  </>
                )}
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 py-8">
        {/* Profile Header */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="mb-8">
          <div className="flex flex-col md:flex-row gap-6 items-start">
            {/* Avatar */}
            <Avatar className="w-32 h-32 border-4 border-[var(--border)]">
              <AvatarImage src={profile.avatar} />
              <AvatarFallback className="bg-gradient-to-br from-indigo-500 to-purple-600 text-white text-3xl">
                {profile.name.split(" ").map(n => n[0]).join("")}
              </AvatarFallback>
            </Avatar>

            {/* Info */}
            <div className="flex-1">
              <div className="flex items-center gap-3 mb-2">
                <h1 className="text-2xl font-bold text-[var(--foreground)]">{profile.name}</h1>
                {!profile.isPublic && <Badge variant="outline">Gizli</Badge>}
              </div>
              <p className="text-[var(--muted-foreground)] mb-1">@{profile.username}</p>
              {profile.bio && <p className="text-[var(--foreground)] mb-4 max-w-xl">{profile.bio}</p>}

              {/* Meta */}
              <div className="flex flex-wrap gap-4 text-sm text-[var(--muted-foreground)] mb-4">
                {profile.location && (
                  <span className="flex items-center gap-1"><MapPin className="w-4 h-4" />{profile.location}</span>
                )}
                {profile.website && (
                  <a href={profile.website} target="_blank" className="flex items-center gap-1 hover:text-indigo-400">
                    <LinkIcon className="w-4 h-4" />{profile.website.replace(/https?:\/\//, "")}
                  </a>
                )}
                {profile.twitter && (
                  <a href={`https://twitter.com/${profile.twitter}`} target="_blank" className="flex items-center gap-1 hover:text-indigo-400">
                    <Twitter className="w-4 h-4" />@{profile.twitter}
                  </a>
                )}
                <span className="flex items-center gap-1">
                  <Calendar className="w-4 h-4" />{new Date(profile.createdAt).toLocaleDateString("tr-TR", { month: "long", year: "numeric" })} tarihinde katıldı
                </span>
              </div>

              {/* Stats */}
              <div className="flex gap-6 text-sm">
                <span><strong className="text-[var(--foreground)]">{profile.stats.followers.toLocaleString()}</strong> <span className="text-[var(--muted-foreground)]">takipçi</span></span>
                <span><strong className="text-[var(--foreground)]">{profile.stats.following.toLocaleString()}</strong> <span className="text-[var(--muted-foreground)]">takip</span></span>
                <span><strong className="text-[var(--foreground)]">{profile.stats.likes.toLocaleString()}</strong> <span className="text-[var(--muted-foreground)]">beğeni</span></span>
              </div>
            </div>

            {/* Actions */}
            <div className="flex gap-2">
              {isOwnProfile ? (
                <Link href="/settings"><Button variant="outline"><Settings className="w-4 h-4 mr-2" />Düzenle</Button></Link>
              ) : (
                <>
                  <Button onClick={() => setIsFollowing(!isFollowing)} className={isFollowing ? "bg-[var(--secondary)]" : "bg-indigo-500"}>
                    <UserPlus className="w-4 h-4 mr-2" />{isFollowing ? "Takipten Çık" : "Takip Et"}
                  </Button>
                  <Button variant="outline"><MessageCircle className="w-4 h-4" /></Button>
                </>
              )}
            </div>
          </div>
        </motion.div>

        <Separator className="bg-[var(--border)] mb-6" />

        {/* Content Tabs */}
        <Tabs defaultValue="prompts" className="w-full">
          <div className="flex items-center justify-between mb-6">
            <TabsList className="bg-[var(--secondary)]">
              <TabsTrigger value="prompts"><ImageIcon className="w-4 h-4 mr-2" />Promptlar</TabsTrigger>
              <TabsTrigger value="collections"><Layers className="w-4 h-4 mr-2" />Koleksiyonlar</TabsTrigger>
              <TabsTrigger value="likes"><Heart className="w-4 h-4 mr-2" />Beğenilenler</TabsTrigger>
            </TabsList>
            <div className="flex items-center gap-2">
              <Button variant="ghost" size="icon" onClick={() => setViewMode("grid")} className={viewMode === "grid" ? "text-indigo-400" : ""}>
                <Grid className="w-4 h-4" />
              </Button>
              <Button variant="ghost" size="icon" onClick={() => setViewMode("list")} className={viewMode === "list" ? "text-indigo-400" : ""}>
                <List className="w-4 h-4" />
              </Button>
            </div>
          </div>

          <TabsContent value="prompts">
            <div className={cn("grid gap-4", viewMode === "grid" ? "grid-cols-2 md:grid-cols-3 lg:grid-cols-4" : "grid-cols-1")}>
              {prompts.map((prompt, index) => (
                <motion.div key={prompt.id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: index * 0.05 }}>
                  <Card className="bg-[var(--card)] border-[var(--border)] overflow-hidden group cursor-pointer hover:border-[var(--ring)] transition-all">
                    <div className="aspect-square relative">
                      <img src={prompt.preview} alt={prompt.title} className="w-full h-full object-cover" />
                      <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                        <Button variant="secondary" size="sm">Görüntüle</Button>
                      </div>
                    </div>
                    <CardContent className="p-3">
                      <h3 className="font-medium text-[var(--foreground)] truncate">{prompt.title}</h3>
                      <div className="flex items-center gap-2 text-xs text-[var(--muted-foreground)] mt-1">
                        <Heart className="w-3 h-3" />{prompt.likes}
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
              ))}
            </div>
          </TabsContent>

          <TabsContent value="collections">
            <div className="text-center py-12">
              <Layers className="w-12 h-12 text-[var(--muted-foreground)] mx-auto mb-4" />
              <h3 className="text-lg font-medium text-[var(--foreground)] mb-2">Henüz koleksiyon yok</h3>
              <p className="text-[var(--muted-foreground)]">Bu kullanıcı henüz koleksiyon oluşturmamış.</p>
            </div>
          </TabsContent>

          <TabsContent value="likes">
            <div className="text-center py-12">
              <Heart className="w-12 h-12 text-[var(--muted-foreground)] mx-auto mb-4" />
              <h3 className="text-lg font-medium text-[var(--foreground)] mb-2">Beğeniler gizli</h3>
              <p className="text-[var(--muted-foreground)]">Bu kullanıcının beğenileri gizli.</p>
            </div>
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );
}
