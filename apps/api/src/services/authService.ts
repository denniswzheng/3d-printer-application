import { supabase } from '../config/supabase.js';
import type { RegisterCredentials, LoginCredentials, ProfileUpdate, User } from '@printconnect/shared';

export async function register(credentials: RegisterCredentials) {
  const { data: authData, error: authError } = await supabase.auth.admin.createUser({
    email: credentials.email,
    password: credentials.password,
    email_confirm: true,
  });

  if (authError) throw authError;

  const { data: profile, error: profileError } = await supabase
    .from('users')
    .insert({
      id: authData.user.id,
      email: credentials.email,
      display_name: credentials.display_name,
      role: credentials.role,
      zip_code: credentials.zip_code,
    })
    .select()
    .single();

  if (profileError) throw profileError;

  // Sign in to get tokens
  const { data: session, error: signInError } = await supabase.auth.signInWithPassword({
    email: credentials.email,
    password: credentials.password,
  });

  if (signInError) throw signInError;

  return {
    user: profile as User,
    access_token: session.session!.access_token,
    refresh_token: session.session!.refresh_token,
  };
}

export async function login(credentials: LoginCredentials) {
  const { data: session, error } = await supabase.auth.signInWithPassword({
    email: credentials.email,
    password: credentials.password,
  });

  if (error) throw error;

  const { data: profile } = await supabase
    .from('users')
    .select('*')
    .eq('id', session.user.id)
    .single();

  return {
    user: profile as User,
    access_token: session.session!.access_token,
    refresh_token: session.session!.refresh_token,
  };
}

export async function getProfile(userId: string) {
  const { data, error } = await supabase
    .from('users')
    .select('*')
    .eq('id', userId)
    .single();

  if (error) throw error;
  return data as User;
}

export async function updateProfile(userId: string, updates: ProfileUpdate) {
  const { data, error } = await supabase
    .from('users')
    .update({ ...updates, updated_at: new Date().toISOString() })
    .eq('id', userId)
    .select()
    .single();

  if (error) throw error;
  return data as User;
}
