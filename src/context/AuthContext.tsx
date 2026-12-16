import { createContext, useContext, useEffect, useState, ReactNode } from "react";
import type { ApiMe } from "@/api/types";
import {
  clearAccessToken,
  loginRequest,
  logoutRequest,
  meRequest,
  refreshAccessToken,
  registerRequest,
  setAccessToken,
  setUnauthorizedHandler,
} from "@/api/client";

interface AuthContextType {
  user: ApiMe | null;
  loading: boolean;
  signIn: (email: string, password: string) => Promise<void>;
  signUp: (email: string, password: string) => Promise<void>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<ApiMe | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    setUnauthorizedHandler(() => {
      if (active) setUser(null);
    });

    const restoreSession = async () => {
      try {
        // O access token vive só em memória; ao recarregar, renovamos pelo cookie httpOnly.
        const token = await refreshAccessToken();
        if (token) {
          const me = await meRequest();
          if (active) setUser(me);
        }
      } catch {
        clearAccessToken();
        if (active) setUser(null);
      } finally {
        if (active) setLoading(false);
      }
    };

    restoreSession();

    return () => {
      active = false;
      setUnauthorizedHandler(null);
    };
  }, []);

  const signIn = async (email: string, password: string) => {
    const response = await loginRequest(email, password);
    setAccessToken(response.token ?? null);
    const me = await meRequest();
    setUser(me);
  };

  const signUp = async (email: string, password: string) => {
    const response = await registerRequest(email, password);
    setAccessToken(response.token ?? null);
    const me = await meRequest();
    setUser(me);
  };

  const signOut = async () => {
    try {
      await logoutRequest();
    } catch {
      // mesmo se a rede falhar, limpamos a sessão local
    } finally {
      clearAccessToken();
      setUser(null);
    }
  };

  return (
    <AuthContext.Provider value={{ user, loading, signIn, signUp, signOut }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
