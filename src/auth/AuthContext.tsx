import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";

import { ApiError, getMe, login } from "../api/client";
import type { PrivateUser } from "../api/types";

const TOKEN_STORAGE_KEY = "hbnb.token";
const UNAUTHORIZED = 401;

type AuthState = {
  user: PrivateUser | null;
  token: string | null;
  logIn: (email: string, password: string) => Promise<void>;
  logOut: () => void;
};

const AuthContext = createContext<AuthState | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [token, setToken] = useState(readStoredToken);
  const [user, setUser] = useState<PrivateUser | null>(null);

  const logOut = useCallback(() => {
    storeToken(null);
    setToken(null);
    setUser(null);
  }, []);

  const logIn = useCallback(async (email: string, password: string) => {
    const newToken = await login(email, password);
    storeToken(newToken);
    setToken(newToken);
  }, []);

  useEffect(() => {
    if (!token) return;
    let isCurrent = true;
    getMe(token)
      .then((me) => isCurrent && setUser(me))
      .catch((error: unknown) => {
        // Only a rejected token logs you out; a sleeping or unreachable server shouldn't.
        if (isCurrent && error instanceof ApiError && error.status === UNAUTHORIZED) logOut();
      });
    return () => {
      isCurrent = false;
    };
  }, [token, logOut]);

  const value = useMemo(() => ({ user, token, logIn, logOut }), [user, token, logIn, logOut]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthState {
  const auth = useContext(AuthContext);
  if (!auth) throw new Error("useAuth must be used inside <AuthProvider>");
  return auth;
}

// Storage can throw in private browsing, so failures fall back to "not logged in".
function readStoredToken(): string | null {
  try {
    return localStorage.getItem(TOKEN_STORAGE_KEY);
  } catch {
    return null;
  }
}

function storeToken(token: string | null) {
  try {
    if (token) localStorage.setItem(TOKEN_STORAGE_KEY, token);
    else localStorage.removeItem(TOKEN_STORAGE_KEY);
  } catch {
    // The session still works in memory; it just won't survive a reload.
  }
}
