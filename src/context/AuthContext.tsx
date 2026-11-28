"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { apiGet, apiPatch, apiPost } from "@/api/httpClient";
import { ENDPOINTS } from "@/api/endpoints";
import type { AuthUser, UserPrefs } from "@/lib/types";

interface AuthContextValue {
  user: AuthUser | null;
  loading: boolean;
  signIn: (email: string, password: string) => Promise<AuthUser>;
  signUp: (email: string, username: string, password: string) => Promise<AuthUser>;
  signOut: () => Promise<void>;
  changePassword: (current: string, next: string) => Promise<void>;
  requestPasswordReset: (email: string) => Promise<{ devToken?: string }>;
  resetPassword: (token: string, password: string) => Promise<void>;
  updateProfile: (patch: {
    username?: string;
    bio?: string;
    avatarUrl?: string;
    isPublic?: boolean;
    prefs?: Partial<UserPrefs>;
  }) => Promise<AuthUser>;
  refresh: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    apiGet<{ user: AuthUser | null }>(ENDPOINTS.auth, { ttlMs: 0 })
      .then((res) => {
        if (!cancelled) setUser(res.user);
      })
      .catch(() => undefined)
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const signIn = useCallback(async (email: string, password: string) => {
    const res = await apiPost<{ user: AuthUser }>(ENDPOINTS.auth, {
      action: "signin",
      email,
      password,
    });
    setUser(res.user);
    return res.user;
  }, []);

  const signUp = useCallback(async (email: string, username: string, password: string) => {
    const res = await apiPost<{ user: AuthUser }>(ENDPOINTS.auth, {
      action: "signup",
      email,
      username,
      password,
    });
    setUser(res.user);
    return res.user;
  }, []);

  const signOut = useCallback(async () => {
    await apiPost(ENDPOINTS.auth, { action: "signout" });
    setUser(null);
  }, []);

  const changePassword = useCallback(async (current: string, next: string) => {
    await apiPost(ENDPOINTS.auth, { action: "password", current, next });
  }, []);

  const requestPasswordReset = useCallback(async (email: string) => {
    return apiPost<{ devToken?: string }>(ENDPOINTS.auth, { action: "forgot", email });
  }, []);

  const resetPassword = useCallback(async (token: string, password: string) => {
    await apiPost(ENDPOINTS.auth, { action: "reset", token, password });
  }, []);

  const updateProfile = useCallback(
    async (patch: {
      username?: string;
      bio?: string;
      avatarUrl?: string;
      isPublic?: boolean;
      prefs?: Partial<UserPrefs>;
    }) => {
      const res = await apiPatch<{ user: AuthUser }>(ENDPOINTS.profile, patch);
      setUser(res.user);
      return res.user;
    },
    [],
  );

  const refresh = useCallback(async () => {
    try {
      const res = await apiGet<{ user: AuthUser | null }>(ENDPOINTS.auth, { ttlMs: 0 });
      setUser(res.user);
    } catch {
      /* keep current state */
    }
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      loading,
      signIn,
      signUp,
      signOut,
      changePassword,
      requestPasswordReset,
      resetPassword,
      updateProfile,
      refresh,
    }),
    [
      user,
      loading,
      signIn,
      signUp,
      signOut,
      changePassword,
      requestPasswordReset,
      resetPassword,
      updateProfile,
      refresh,
    ],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside AuthProvider");
  return ctx;
}
