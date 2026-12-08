import { createContext, useContext, useState } from 'react';

const AuthContext = createContext(null);

const STORAGE_KEY = 'swiftparcel_auth';

function getStoredAuth() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function AuthProvider({ children }) {
  const stored = getStoredAuth();
  const [customer, setCustomer] = useState(stored ? stored.customer : null);
  const [token, setToken] = useState(stored ? stored.token : null);
  const [role, setRole] = useState(stored ? stored.role : null);

  function login(customerData, jwtToken) {
    const userRole = customerData ? customerData.role : null;
    setCustomer(customerData);
    setToken(jwtToken);
    setRole(userRole);
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({ customer: customerData, token: jwtToken, role: userRole })
    );
  }

  function logout() {
    setCustomer(null);
    setToken(null);
    setRole(null);
    localStorage.removeItem(STORAGE_KEY);
  }

  return (
    <AuthContext.Provider value={{ customer, token, role, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
