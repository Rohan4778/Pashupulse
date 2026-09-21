import { Language } from '../../types';

export type UserRole = 'farmer' | 'vet' | 'officer';

export interface User {
  id: string;
  name: string;
  mobile: string;
  email?: string;
  role: UserRole;
  language?: Language;
  villagePincode?: string;
  livestockCount?: string;
  vetRegNo?: string;
  districtAssigned?: string;
  department?: string;
  jurisdiction?: string;
  createdAt: string;
}

export interface LoginCredentials {
  identifier: string; // Mobile or Email
  password?: string;
  role?: UserRole;
  otp?: string;
  isOtp?: boolean;
}

export interface SignupPayload {
  fullName: string;
  mobile: string;
  email?: string;
  password?: string;
  role: UserRole;
  villagePincode?: string;
  livestockCount?: string;
  vetRegNo?: string;
  districtAssigned?: string;
  department?: string;
  jurisdiction?: string;
}

export interface AuthResponse {
  success: boolean;
  user?: User;
  error?: string;
  targetRoute?: string;
}

export interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;

  // Actions
  login: (credentials: LoginCredentials) => Promise<AuthResponse>;
  signup: (payload: SignupPayload) => Promise<AuthResponse>;
  logout: () => void;
  clearError: () => void;
  quickDemoLogin: (role: UserRole) => Promise<AuthResponse>;
}

