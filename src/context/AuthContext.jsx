
import React, { createContext, useContext, useState, useEffect } from 'react';
import apiClient from '../services/api';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const checkSession = async () => {
      const token = localStorage.getItem('jfmc_auth_token');

      if (!token) {
        setUser(null);
        setLoading(false);
        return;
      }

      try {
        const response = await apiClient.get('/auth/me');
        setUser(response.data.data.user);
      } catch (error) {
        setUser(null);
        localStorage.removeItem('jfmc_user');
        localStorage.removeItem('jfmc_auth_token');
      } finally {
        setLoading(false);
      }
    };

    checkSession();
  }, []);

  const login = (userData, token) => {
    localStorage.setItem('jfmc_auth_token', token);
    localStorage.setItem('jfmc_user', JSON.stringify(userData));
    setUser(userData);
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('jfmc_user');
    localStorage.removeItem('jfmc_auth_token');
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: !!user,
        loading,
        login,
        logout
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
