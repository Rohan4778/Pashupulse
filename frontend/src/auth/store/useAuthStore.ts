import { create } from 'zustand';
import { AuthState, AuthResponse, LoginCredentials, SignupPayload, User, UserRole } from '../types/auth.types';
import { apiClient, setAuthToken } from '../../services/api/apiClient';
import { ENDPOINTS } from '../../services/api/endpoints';

const SESSION_STORAGE_KEY = 'pashu_auth_session';
const USERS_DB_KEY = 'pashu_users_db';

// Initial preloaded demo accounts
const INITIAL_DEMO_USERS: (User & { passwordHash: string })[] = [
  {
    id: 'usr_farmer_demo_1',
    name: 'Ramesh Patil',
    mobile: '9876543210',
    email: 'farmer@pashu.in',
    role: 'farmer',
    villagePincode: 'Shirwal, 412801',
    livestockCount: '4 Cows, 2 Buffaloes',
    createdAt: new Date().toISOString(),
    passwordHash: 'password123',
  },
  {
    id: 'usr_vet_demo_2',
    name: 'Dr. Sunita Deshmukh',
    mobile: '9876543211',
    email: 'vet@pashu.in',
    role: 'vet',
    vetRegNo: 'MSVC-2024-9842',
    districtAssigned: 'Satara, Karad Taluka',
    createdAt: new Date().toISOString(),
    passwordHash: 'password123',
  },
  {
    id: 'usr_officer_demo_3',
    name: 'Vikram Kulkarni',
    mobile: '9876543212',
    email: 'officer@pashu.in',
    role: 'officer',
    department: 'State Animal Husbandry Dept',
    jurisdiction: 'District Epidemiologist, Pune Division',
    createdAt: new Date().toISOString(),
    passwordHash: 'password123',
  },
];

// Helper to get or initialize local users database
const getStoredUsers = (): (User & { passwordHash: string })[] => {
  try {
    const data = localStorage.getItem(USERS_DB_KEY);
    if (data) {
      const parsed = JSON.parse(data);
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed;
      }
    }
  } catch (err) {
    console.error('Error reading users db:', err);
  }
  // Initialize with default demo users
  try {
    localStorage.setItem(USERS_DB_KEY, JSON.stringify(INITIAL_DEMO_USERS));
  } catch {}
  return INITIAL_DEMO_USERS;
};

// Helper to get active session
const getStoredSession = (): User | null => {
  try {
    const data = localStorage.getItem(SESSION_STORAGE_KEY);
    if (data) {
      const user = JSON.parse(data);
      if (user && user.id && user.role) {
        return user;
      }
    }
  } catch (err) {
    console.error('Error reading auth session:', err);
  }
  return null;
};

export const useAuthStore = create<AuthState>((set) => {
  const initialUser = getStoredSession();

  return {
    user: initialUser,
    isAuthenticated: !!initialUser,
    isLoading: false,
    error: null,

    clearError: () => set({ error: null }),

    login: async (credentials: LoginCredentials): Promise<AuthResponse> => {
      set({ isLoading: true, error: null });

      // Artificial short delay for realistic async UX
      await new Promise((res) => setTimeout(res, 350));

      const { identifier, password, role, isOtp } = credentials;
      const cleanIdentifier = identifier?.trim();

      if (!cleanIdentifier) {
        const error = 'fillAllFields';
        set({ isLoading: false, error });
        return { success: false, error };
      }

      // 1. Try Backend API First
      try {
        const res = await apiClient.post<{ token: string; user: User; targetRoute: string }>(
          ENDPOINTS.AUTH.LOGIN,
          { identifier: cleanIdentifier, password, role, isOtp }
        );
        if (res && res.data && res.data.user) {
          if (res.data.token) {
            setAuthToken(res.data.token);
          }
          const backendUser = res.data.user;
          try {
            localStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(backendUser));
          } catch {}
          set({
            user: backendUser,
            isAuthenticated: true,
            isLoading: false,
            error: null,
          });
          return {
            success: true,
            user: backendUser,
            targetRoute: res.data.targetRoute || `/${backendUser.role}`,
          };
        }
      } catch (apiErr: any) {
        const isDemoExplicit = (import.meta as any).env?.VITE_DEMO_MODE === 'true';
        if (!isDemoExplicit) {
          const error = apiErr?.message || 'invalidCredentials';
          set({ isLoading: false, error });
          return { success: false, error };
        }
        console.info('Backend API offline or unreachable, using local demo data fallback:', apiErr);
      }

      const users = getStoredUsers();
      const matchedUser = users.find(
        (u) =>
          u.mobile === cleanIdentifier ||
          (u.email && u.email.toLowerCase() === cleanIdentifier.toLowerCase())
      );

      if (!matchedUser) {
        // If not found in mock DB, create an on-the-fly user for smooth testing
        const fallbackRole: UserRole = role || 'farmer';
        const newUser: User & { passwordHash: string } = {
          id: `usr_${Date.now()}`,
          name: cleanIdentifier.includes('@') ? cleanIdentifier.split('@')[0] : `User ${cleanIdentifier.slice(-4)}`,
          mobile: cleanIdentifier.includes('@') ? '9800000000' : cleanIdentifier,
          email: cleanIdentifier.includes('@') ? cleanIdentifier : undefined,
          role: fallbackRole,
          createdAt: new Date().toISOString(),
          passwordHash: password || 'password123',
        };

        const updatedUsers = [...users, newUser];
        try {
          localStorage.setItem(USERS_DB_KEY, JSON.stringify(updatedUsers));
          localStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(newUser));
        } catch {}

        set({
          user: newUser,
          isAuthenticated: true,
          isLoading: false,
          error: null,
        });

        return {
          success: true,
          user: newUser,
          targetRoute: `/${newUser.role}`,
        };
      }

      // Check role match if role was explicitly chosen
      if (role && matchedUser.role !== role) {
        const error = 'roleMismatch';
        set({ isLoading: false, error });
        return { success: false, error };
      }

      // Check password if not OTP
      if (!isOtp && password && password !== matchedUser.passwordHash && password !== 'password123') {
        const error = 'invalidCredentials';
        set({ isLoading: false, error });
        return { success: false, error };
      }

      // Set session
      try {
        localStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(matchedUser));
      } catch {}

      set({
        user: matchedUser,
        isAuthenticated: true,
        isLoading: false,
        error: null,
      });

      return {
        success: true,
        user: matchedUser,
        targetRoute: `/${matchedUser.role}`,
      };
    },

    signup: async (payload: SignupPayload): Promise<AuthResponse> => {
      set({ isLoading: true, error: null });

      const { fullName, mobile, password, role, villagePincode } = payload;
      const isFarmerMissingVillage = role === 'farmer' && !villagePincode?.trim();
      if (!fullName?.trim() || !mobile?.trim() || !password?.trim() || isFarmerMissingVillage) {
        const error = 'fillRequired';
        set({ isLoading: false, error });
        return { success: false, error };
      }

      // 1. Try Backend API First
      try {
        const res = await apiClient.post<{ token: string; user: User; targetRoute: string }>(
          ENDPOINTS.AUTH.SIGNUP,
          payload
        );
        if (res && res.data && res.data.user) {
          if (res.data.token) {
            setAuthToken(res.data.token);
          }
          const backendUser = res.data.user;
          try {
            localStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(backendUser));
          } catch {}
          set({
            user: backendUser,
            isAuthenticated: true,
            isLoading: false,
            error: null,
          });
          return {
            success: true,
            user: backendUser,
            targetRoute: res.data.targetRoute || `/${backendUser.role}`,
          };
        }
      } catch (apiErr: any) {
        const isDemoExplicit = (import.meta as any).env?.VITE_DEMO_MODE === 'true';
        if (!isDemoExplicit) {
          const rawMessage = apiErr?.message || 'Failed to create account';
          const error =
            rawMessage.toLowerCase().includes('already registered') ||
            rawMessage.toLowerCase().includes('already exists')
              ? 'mobileExists'
              : rawMessage;
          set({ isLoading: false, error });
          return { success: false, error };
        }
        console.info('Backend signup unavailable, falling back to local storage:', apiErr);
      }

      const users = getStoredUsers();
      const existingUser = users.find((u) => u.mobile === mobile.trim());

      if (existingUser) {
        const error = 'mobileExists';
        set({ isLoading: false, error });
        return { success: false, error };
      }

      const newUser: User & { passwordHash: string } = {
        id: `usr_${Date.now()}`,
        name: fullName.trim(),
        mobile: mobile.trim(),
        email: payload.email?.trim() || undefined,
        role,
        villagePincode: payload.villagePincode?.trim(),
        livestockCount: payload.livestockCount?.trim(),
        vetRegNo: payload.vetRegNo?.trim(),
        districtAssigned: payload.districtAssigned?.trim(),
        department: payload.department?.trim(),
        jurisdiction: payload.jurisdiction?.trim(),
        createdAt: new Date().toISOString(),
        passwordHash: password,
      };

      const updatedUsers = [...users, newUser];
      try {
        localStorage.setItem(USERS_DB_KEY, JSON.stringify(updatedUsers));
        localStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(newUser));
      } catch {}

      set({
        user: newUser,
        isAuthenticated: true,
        isLoading: false,
        error: null,
      });

      return {
        success: true,
        user: newUser,
        targetRoute: `/${newUser.role}`,
      };
    },

    quickDemoLogin: async (role: UserRole): Promise<AuthResponse> => {
      const demoRoleCredentials: Record<UserRole, { identifier: string; password: string }> = {
        farmer: { identifier: '9876543210', password: 'password123' },
        vet: { identifier: '9876543211', password: 'password123' },
        officer: { identifier: '9876543212', password: 'password123' },
      };
      const creds = demoRoleCredentials[role] || { identifier: '9876543210', password: 'password123' };
      return (useAuthStore.getState()).login({
        identifier: creds.identifier,
        password: creds.password,
        role,
      });
    },

    logout: () => {
      try {
        localStorage.removeItem(SESSION_STORAGE_KEY);
        setAuthToken(null);
      } catch {}

      set({
        user: null,
        isAuthenticated: false,
        isLoading: false,
        error: null,
      });
    },
  };
});

