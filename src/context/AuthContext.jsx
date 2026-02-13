// context/AuthContext.jsx
import React, { createContext, useState, useContext, useEffect } from 'react';

export const AuthContext = createContext();

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  useEffect(() => {
    // Check if user is logged in on app start
    const storedToken = localStorage.getItem('token');
    const storedUser = localStorage.getItem('user');
    
    if (storedToken && storedUser) {
      try {
        const userData = JSON.parse(storedUser);
        setToken(storedToken);
        setUser(userData);
        setIsAuthenticated(true);
      } catch (error) {
        console.error('Error parsing stored user data:', error);
        // Clear invalid data
        localStorage.removeItem('token');
        localStorage.removeItem('user');
      }
    }
    setLoading(false);
  }, []);

  const login = (userData, authToken) => {
    // Store in localStorage
    localStorage.setItem('token', authToken);
    localStorage.setItem('user', JSON.stringify(userData));
    
    // Update state
    setToken(authToken);
    setUser(userData);
    setIsAuthenticated(true);
  };

  const logout = () => {
    // Clear localStorage
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    sessionStorage.clear(); // Clear any session storage as well
    
    // Update state
    setToken(null);
    setUser(null);
    setIsAuthenticated(false);
  };

  // Helper function to check if user has a specific role
  const hasRole = (role) => {
    return user?.role === role;
  };

  // Role-specific helper functions
  const isDelivery = () => hasRole('delivery');
  const isAdmin = () => hasRole('admin');
  const isSuperAdmin = () => hasRole('super_admin');
  const isCashier = () => hasRole('cashier');

  // Check if user can access delivery portal
  const canAccessDeliveryPortal = () => {
    return isDelivery();
  };

  // Check if user can access admin portal
  const canAccessAdminPortal = () => {
    return isAdmin() || isSuperAdmin() || isCashier();
  };

  // Get user's display name
  const getDisplayName = () => {
    return user?.name || 'مستخدم';
  };

  // Get user's role in Arabic
  const getRoleInArabic = () => {
    switch (user?.role) {
      case 'super_admin':
        return 'مدير عام';
      case 'admin':
        return 'مدير';
      case 'cashier':
        return 'كاشير';
      case 'delivery':
        return 'موظف توصيل';
      default:
        return 'مستخدم';
    }
  };

  const value = {
    // State
    user,
    token,
    loading,
    isAuthenticated,
    
    // Actions
    login,
    logout,
    
    // Role checking
    hasRole,
    isDelivery,
    isAdmin,
    isSuperAdmin,
    isCashier,
    
    // Access control
    canAccessDeliveryPortal,
    canAccessAdminPortal,
    
    // User info helpers
    getDisplayName,
    getRoleInArabic,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};

export default AuthProvider;