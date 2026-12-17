'use client';
import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { api } from '@/lib/api';

export const useAuth = create(persist((set) => ({
  user: null,
  setUser: (user) => set({ user }),

  refresh: async () => {
    try { const { user } = await api.get('/auth/me'); set({ user }); }
    catch { set({ user: null }); }
  },

  login: async (payload) => {
    const { user } = await api.post('/auth/login', payload);
    set({ user });
    return user;
  },

  signup: async (payload) => {
    const { user } = await api.post('/auth/signup', payload);
    set({ user });
    return user;
  },

  logout: async () => {
    try { await api.post('/auth/logout'); } catch {}
    set({ user: null });
  }
}), { name: 'auth-v1' }));
