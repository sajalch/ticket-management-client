import { createContext, useContext, useEffect, useState } from "react";
import type { ReactNode } from "react";
import type { User } from "../types";
import * as auth from "../services/auth";
type Value = {
  user: User | null;
  loading: boolean;
  signIn: (e: string, p: string) => Promise<void>;
  signOut: () => Promise<void>;
};
const C = createContext<Value | null>(null);
export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null),
    [loading, setLoading] = useState(true);
  useEffect(() => {
    auth
      .getMe()
      .then(setUser)
      .catch(() => setUser(null))
      .finally(() => setLoading(false));
  }, []);
  async function signIn(e: string, p: string) {
    setUser(await auth.login(e, p));
  }
  async function signOut() {
    try {
      await auth.logout();
    } finally {
      setUser(null);
    }
  }
  return (
    <C.Provider value={{ user, loading, signIn, signOut }}>
      {children}
    </C.Provider>
  );
}
export function useAuth() {
  const v = useContext(C);
  if (!v) throw Error("AuthProvider missing");
  return v;
}
