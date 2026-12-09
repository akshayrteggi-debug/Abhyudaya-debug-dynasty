import { createContext, useContext, useEffect, useState } from 'react';
import {
  subscribeToAuth,
  loginCitizen,
  registerCitizen,
  loginAdmin,
  loginWithGoogle,
  logoutUser,
  resetPassword,
} from '../services/authService';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = subscribeToAuth((currentUser) => {
      setUser(currentUser);
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  const handleCitizenRegister = async (payload) => {
    const loggedIn = await registerCitizen(payload);
    setUser(loggedIn);
    return loggedIn;
  };

  const handleCitizenLogin = async (payload) => {
    const loggedIn = await loginCitizen(payload);
    setUser(loggedIn);
    return loggedIn;
  };

  const handleAdminLogin = async (payload) => {
    const loggedIn = await loginAdmin(payload);
    setUser(loggedIn);
    return loggedIn;
  };

  const handleGoogleLogin = async (payload) => {
    const loggedIn = await loginWithGoogle(payload);
    setUser(loggedIn);
    return loggedIn;
  };

  const handleLogout = async () => {
    await logoutUser();
    setUser(null);
  };

  const value = {
    user,
    loading,
    isCitizen: user?.role === 'citizen',
    isAdmin: user?.role === 'admin',
    registerCitizen: handleCitizenRegister,
    loginCitizen: handleCitizenLogin,
    loginAdmin: handleAdminLogin,
    loginWithGoogle: handleGoogleLogin,
    logout: handleLogout,
    resetPassword,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return ctx;
}
