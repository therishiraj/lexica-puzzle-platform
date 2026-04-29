import React, { createContext, useContext, useEffect, useState } from 'react';
import type { User } from '../types';
import { saveUser, getUser, clearUser, performSync } from '../lib/db';

interface AuthContextType {
  user: User | null;
  loading: boolean;
  signInWithGoogle: () => Promise<void>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType>({
  user: null,
  loading: true,
  signInWithGoogle: async () => {},
  signOut: async () => {},
});

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getUser().then(u => {
      setUser(u ?? null);
      setLoading(false);
    });
  }, []);

  // Mock Google OAuth — swap this block for real GIS integration
  const signInWithGoogle = async () => {
    setLoading(true);
    await new Promise(res => setTimeout(res, 800)); // Simulate OAuth round-trip
    const mockUser: User = {
      id: 'mock-user-001',
      name: 'Rishi Raj',
      email: 'rishi@example.com',
      avatar: `https://api.dicebear.com/7.x/initials/svg?seed=RishiRaj&backgroundColor=c9a84c&textColor=f5f0e8`,
    };
    await saveUser(mockUser);
    setUser(mockUser);
    setLoading(false);
  };

  const signOut = async () => {
    // Sync any pending items before logout
    await performSync();
    await clearUser();
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, loading, signInWithGoogle, signOut }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
