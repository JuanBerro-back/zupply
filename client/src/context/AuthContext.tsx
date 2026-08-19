import React, { createContext, useState, useEffect, ReactNode } from 'react';
import { User } from '../types';
import { api } from '../lib/api';

interface AuthContextType {
  user: User | null;
  token: string | null;
  isLoading: boolean;
  login: (username: string, password?: string) => Promise<void>;
  logout: () => void;
  switchUser: (username: string) => Promise<void>;
}

export const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(localStorage.getItem('zupply_token'));
  const [isLoading, setIsLoading] = useState<boolean>(true);

  // Restore user from localStorage or API
  useEffect(() => {
    async function loadUser() {
      const savedToken = localStorage.getItem('zupply_token');
      if (savedToken) {
        try {
          const userData = await api.get<User>('/auth/me');
          setUser(userData);
        } catch {
          // If token expired, clear
          localStorage.removeItem('zupply_token');
          localStorage.removeItem('zupply_user');
          setToken(null);
          setUser(null);
        }
      }
      setIsLoading(false);
    }

    loadUser();

    // Listen for auth expired event
    const handleAuthExpired = () => {
      setUser(null);
      setToken(null);
    };

    window.addEventListener('zupply_auth_expired', handleAuthExpired);
    return () => window.removeEventListener('zupply_auth_expired', handleAuthExpired);
  }, []);

  const login = async (username: string, password = 'demo123') => {
    setIsLoading(true);
    try {
      const res = await api.post<{ token: string; user: User }>('/auth/login', { username, password });
      localStorage.setItem('zupply_token', res.token);
      localStorage.setItem('zupply_user', JSON.stringify(res.user));
      setToken(res.token);
      setUser(res.user);
    } catch (error) {
      console.error('Error al iniciar sesión:', error);
      throw error;
    } finally {
      setIsLoading(false);
    }
  };

  const logout = () => {
    localStorage.removeItem('zupply_token');
    localStorage.removeItem('zupply_user');
    setToken(null);
    setUser(null);
  };

  const switchUser = async (username: string) => {
    await login(username, 'demo123');
  };

  return (
    <AuthContext.Provider value={{ user, token, isLoading, login, logout, switchUser }}>
      {children}
    </AuthContext.Provider>
  );
};
