import { useState, useEffect, useCallback } from 'react';
import * as SecureStore from 'expo-secure-store';
import type { User, LoginCredentials, RegisterCredentials } from '@printconnect/shared';
import api from '../lib/api';

let globalUser: User | null = null;
let listeners: Array<(user: User | null) => void> = [];

function notifyListeners(user: User | null) {
  globalUser = user;
  listeners.forEach((l) => l(user));
}

export function useAuth() {
  const [user, setUser] = useState<User | null>(globalUser);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    listeners.push(setUser);
    return () => {
      listeners = listeners.filter((l) => l !== setUser);
    };
  }, []);

  useEffect(() => {
    (async () => {
      const token = await SecureStore.getItemAsync('access_token');
      if (token) {
        try {
          const { data } = await api.get('/auth/me');
          notifyListeners(data.data);
        } catch {
          await SecureStore.deleteItemAsync('access_token');
          await SecureStore.deleteItemAsync('refresh_token');
        }
      }
      setLoading(false);
    })();
  }, []);

  const login = useCallback(async (credentials: LoginCredentials) => {
    const { data } = await api.post('/auth/login', credentials);
    await SecureStore.setItemAsync('access_token', data.data.access_token);
    await SecureStore.setItemAsync('refresh_token', data.data.refresh_token);
    notifyListeners(data.data.user);
  }, []);

  const register = useCallback(async (credentials: RegisterCredentials) => {
    const { data } = await api.post('/auth/register', credentials);
    await SecureStore.setItemAsync('access_token', data.data.access_token);
    await SecureStore.setItemAsync('refresh_token', data.data.refresh_token);
    notifyListeners(data.data.user);
  }, []);

  const logout = useCallback(async () => {
    await SecureStore.deleteItemAsync('access_token');
    await SecureStore.deleteItemAsync('refresh_token');
    notifyListeners(null);
  }, []);

  return { user, loading, login, register, logout };
}
