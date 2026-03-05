import React, { createContext, useContext, useState, useEffect } from 'react';
import type { ReactNode } from 'react';
import { authApi, adminAuthApi } from '@/lib/api/client';
import apiClient from '@/lib/api/client';

interface User {
  id: string;
  fullName: string;
  email: string;
  medium: 'gu' | 'en';
  stream: 'science_a' | 'science_b' | 'science_ab' | 'commerce' | 'arts';
  role: 'student' | 'teacher' | 'admin';
}

interface AuthContextType {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  isAdmin: boolean;
  login: (email: string, password: string) => Promise<void>;
  adminLogin: (email: string, password: string) => Promise<void>;
  register: (data: RegisterData) => Promise<void>;
  logout: () => void;
  adminLogout: () => void;
  setUser: (user: User | null) => void;
}

interface RegisterData {
  fullName: string;
  email: string;
  password: string;
  medium: 'gu' | 'en';
  stream: 'science_a' | 'science_b' | 'science_ab' | 'commerce' | 'arts';
  mobile?: string;
  schoolName?: string;
  district?: string;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('token');
    const adminToken = localStorage.getItem('adminToken');

    if (token || adminToken) {
      // Verify token is still valid with server
      apiClient.get('/auth/me')
        .then((response) => {
          setUser(response.data.user);
        })
        .catch(() => {
          localStorage.removeItem('token');
          localStorage.removeItem('adminToken');
          localStorage.removeItem('user');
          localStorage.removeItem('isAdmin');
        })
        .finally(() => setIsLoading(false));
    } else {
      setIsLoading(false);
    }
  }, []);

  const login = async (email: string, password: string) => {
    const response = await authApi.login(email, password);
    const { user: userData, token } = response.data;

    localStorage.setItem('token', token);
    localStorage.setItem('user', JSON.stringify(userData));
    setUser(userData);
  };

  const register = async (data: RegisterData) => {
    await authApi.register(data);
  };

  const logout = () => {
    authApi.logout().catch(() => { });
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setUser(null);
  };

  const adminLogin = async (email: string, password: string) => {
    const response = await adminAuthApi.login(email, password);
    const { user: userData, token } = response.data;

    localStorage.setItem('adminToken', token);
    localStorage.setItem('user', JSON.stringify(userData));
    localStorage.setItem('isAdmin', 'true');
    setUser(userData);
  };

  const adminLogout = () => {
    adminAuthApi.logout().catch(() => { });
    localStorage.removeItem('adminToken');
    localStorage.removeItem('isAdmin');
    localStorage.removeItem('user');
    localStorage.removeItem('token');
    setUser(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: !!user,
        isLoading,
        isAdmin: localStorage.getItem('isAdmin') === 'true',
        login,
        adminLogin,
        register,
        logout,
        adminLogout,
        setUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
