import logger from '../utils/logger';
// src/context/UserProvider.jsx
import { createContext, useEffect, useState } from 'react';
import API from '../api/api';

export const UserContext = createContext();

export default function UserProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    API.get('/api/auth/me', { withCredentials: true })
      .then((res) => {
        setUser(res.data);
      })
      .catch((err) => {
        logger.warn("❌ Failed to load user:", err.response?.data || err.message);
        setUser(null);
      })
      .finally(() => setLoading(false));
  }, []);

  return (
    <UserContext.Provider value={{ user, setUser, loading }}>
      {children}
    </UserContext.Provider>
  );
}
