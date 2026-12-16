import React, { createContext, useContext } from 'react';

// Versión sin Base44: no hay cuentas de usuario. Todo funciona sin iniciar sesión.
const valor = {
  user: null,
  isAuthenticated: false,
  isLoadingAuth: false,
  isLoadingPublicSettings: false,
  authError: null,
  appPublicSettings: null,
  authChecked: true,
  logout: () => {},
  navigateToLogin: () => {},
  checkUserAuth: async () => {},
  checkAppState: async () => {},
};

const AuthContext = createContext(valor);

export const AuthProvider = ({ children }) => (
  <AuthContext.Provider value={valor}>{children}</AuthContext.Provider>
);

export const useAuth = () => useContext(AuthContext);
