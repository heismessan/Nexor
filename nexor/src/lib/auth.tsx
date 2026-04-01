"use client";

import {
  createContext, useContext, useEffect,
  useState, useCallback, type ReactNode,
} from "react";
import { useRouter } from "next/navigation";
import { useLocale } from "next-intl";
import { authApi } from "@/lib/api";

interface User {
  id: string;
  email: string;
  name: string;
  avatar?: string;
  plan: "free" | "starter" | "pro";
  trial_ends_at?: string;
  is_verified: boolean;
  created_at: string;
  access_status?: "trial" | "active" | "free";
}

interface AuthContext {
  user: User | null;
  loading: boolean;
  login: (email: string, password: string, redirectAfter?: string) => Promise<void>;
  signup: (name: string, email: string, password: string, redirectAfter?: string) => Promise<void>;
  logout: () => Promise<void>;
  loginWithGoogle: () => void;
}

const Ctx = createContext<AuthContext | null>(null);
const STORAGE_KEY = "nexor_user";

export function AuthProvider({ children }: { children: ReactNode }) {
  const router = useRouter();
  const locale = useLocale();
  const [user, setUser]       = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  // Rehydrate depuis localStorage au montage
  useEffect(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        const parsed = JSON.parse(stored);
        setUser(parsed);
        // Vérifier que le token est encore valide
        authApi.me()
          .then((data: any) => {
            setUser(data);
            localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
          })
          .catch(() => {
            localStorage.removeItem(STORAGE_KEY);
            setUser(null);
          })
          .finally(() => setLoading(false));
      } else {
        setLoading(false);
      }
    } catch {
      setLoading(false);
    }
  }, []);

  const login = useCallback(async (email: string, password: string, redirectAfter?: string) => {
    const data: any = await authApi.login(email, password);
    setUser(data.user);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data.user));
    router.refresh();
    router.push(redirectAfter ?? `/${locale}/dashboard`);
  }, [locale, router]);

  const signup = useCallback(async (name: string, email: string, password: string, redirectAfter?: string) => {
    const data: any = await authApi.signup(name, email, password);
    setUser(data.user);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data.user));
    router.push(`/${locale}/auth/check-email?email=${encodeURIComponent(email)}`);
  }, [locale, router]);

  const logout = useCallback(async () => {
    await authApi.logout().catch(() => {});
    localStorage.removeItem(STORAGE_KEY);
    setUser(null);
    router.push(`/${locale}/auth`);
  }, [locale, router]);

  const loginWithGoogle = useCallback(() => {
    const clientId = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID ?? "";
    const redirectUri = `${window.location.origin}/${locale}/auth/google/callback`;
    const url = new URL("https://accounts.google.com/o/oauth2/v2/auth");
    url.searchParams.set("client_id", clientId);
    url.searchParams.set("redirect_uri", redirectUri);
    url.searchParams.set("response_type", "code");
    url.searchParams.set("scope", "openid email profile");
    window.location.href = url.toString();
  }, [locale]);

  return (
    <Ctx.Provider value={{ user, loading, login, signup, logout, loginWithGoogle }}>
      {children}
    </Ctx.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error("useAuth must be used inside AuthProvider");
  return ctx;
}