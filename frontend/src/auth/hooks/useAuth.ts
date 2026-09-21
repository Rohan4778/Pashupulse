import { useAuthStore } from '../store/useAuthStore';

export const useAuth = () => {
  const user = useAuthStore((state) => state.user);
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const isLoading = useAuthStore((state) => state.isLoading);
  const error = useAuthStore((state) => state.error);
  const login = useAuthStore((state) => state.login);
  const signup = useAuthStore((state) => state.signup);
  const logout = useAuthStore((state) => state.logout);
  const clearError = useAuthStore((state) => state.clearError);
  const quickDemoLogin = useAuthStore((state) => state.quickDemoLogin);

  return {
    user,
    role: user?.role,
    isAuthenticated,
    isLoading,
    error,
    login,
    signup,
    logout,
    clearError,
    quickDemoLogin,
  };
};

