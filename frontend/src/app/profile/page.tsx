"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";
import apiClient from "@/lib/api-client";

export default function ProfileRedirectPage() {
  const router = useRouter();

  useEffect(() => {
    const checkAuthAndRedirect = async () => {
      try {
        // Try to get current user
        const response = await apiClient.get('/auth/me');
        const user = response.data;
        
        if (user && user.username) {
          router.replace(`/profile/${user.username}`);
        } else {
          router.replace('/login');
        }
      } catch (error) {
        // Not logged in or error
        router.replace('/login');
      }
    };

    checkAuthAndRedirect();
  }, [router]);

  return (
    <div className="flex items-center justify-center min-h-screen">
      <Loader2 className="w-8 h-8 animate-spin" />
    </div>
  );
}
