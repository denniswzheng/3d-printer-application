export type UserRole = 'requester' | 'printer_owner' | 'both';

export interface User {
  id: string;
  email: string;
  display_name: string;
  role: UserRole;
  zip_code: string;
  created_at: string;
  updated_at: string;
}

export interface AuthResponse {
  user: User;
  access_token: string;
  refresh_token: string;
}

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface RegisterCredentials {
  email: string;
  password: string;
  display_name: string;
  role: UserRole;
  zip_code: string;
}

export interface ProfileUpdate {
  display_name?: string;
  role?: UserRole;
  zip_code?: string;
}
