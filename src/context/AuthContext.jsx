import { createContext, useContext, useMemo, useState } from 'react';

const AUTH_STORAGE_KEY = 'argon-dashboard-auth';
const TOKEN_STORAGE_KEY = 'argon-dashboard-token';
// const API_BASE_URL = import.meta.env.VITE_API_BASE_URL?.replace(/\/+$/, '');
// const API_KEY = import.meta.env.VITE_API_KEY;
const LOCAL_AUTH_TOKEN = 'local-dashboard-session';

const AuthContext = createContext(null);

const readStoredUser = () => {
  if (typeof window === 'undefined') {
    return null;
  }

  const storedUser = window.localStorage.getItem(AUTH_STORAGE_KEY);

  if (!storedUser) {
    return null;
  }

  try {
    const parsedUser = JSON.parse(storedUser);

    if (parsedUser?.username) {
      return parsedUser;
    }

    if (parsedUser?.email) {
      return {
        username: parsedUser.email.split('@')[0],
      };
    }

    return null;
  } catch (error) {
    window.localStorage.removeItem(AUTH_STORAGE_KEY);
    return null;
  }
};

const readStoredToken = () => {
  if (typeof window === 'undefined') {
    return null;
  }

  return window.localStorage.getItem(TOKEN_STORAGE_KEY);
};

export function AuthProvider({ children }) {
  const [user, setUser] = useState(readStoredUser);
  const [token, setToken] = useState(readStoredToken);

  const login = async ({ username = '' } = {}) => {
    const normalizedUsername = username.trim() || 'admin';
    const previousUser = readStoredUser();
    const nextUser = previousUser?.username === normalizedUsername
      ? {
          ...previousUser,
          username: normalizedUsername,
        }
      : {
          username: normalizedUsername,
          email: `${normalizedUsername}@example.com`,
        };

    // API login is disabled so the dashboard can be opened without a password.
    // try {
    //   const response = await fetch(`${API_BASE_URL}/auth/login`, {
    //     method: 'POST',
    //     headers: {
    //       'Content-Type': 'application/json',
    //       'x-api-key': API_KEY,
    //     },
    //     body: JSON.stringify({ username: normalizedUsername, password }),
    //   });
    //
    //   const data = await response.json();
    //
    //   if (!response.ok || !data?.token) {
    //     return {
    //       success: false,
    //       message: data?.message || 'Invalid credentials',
    //     };
    //   }
    // } catch (error) {
    //   console.log('Login error:', error);
    //
    //   return {
    //     success: false,
    //     message: 'Unable to log in right now. Please try again.',
    //   };
    // }

    setUser(nextUser);
    setToken(LOCAL_AUTH_TOKEN);
    window.localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(nextUser));
    window.localStorage.setItem(TOKEN_STORAGE_KEY, LOCAL_AUTH_TOKEN);

    return { success: true };
  };

  const updateProfile = async (profileData) => {
    const normalizedUsername = profileData?.username?.trim();
    const normalizedEmail = profileData?.email?.trim();

    if (!normalizedUsername) {
      return {
        success: false,
        message: 'Username is required.',
      };
    }

    if (!normalizedEmail) {
      return {
        success: false,
        message: 'Email address is required.',
      };
    }

    const nextUser = {
      ...(user || {}),
      ...profileData,
      username: normalizedUsername,
      email: normalizedEmail,
    };

    setUser(nextUser);
    window.localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(nextUser));

    return {
      success: true,
      user: nextUser,
    };
  };

  const logout = () => {
    setUser(null);
    setToken(null);
    window.localStorage.removeItem(AUTH_STORAGE_KEY);
    window.localStorage.removeItem(TOKEN_STORAGE_KEY);
  };

  const value = useMemo(
    () => ({
      isAuthenticated: Boolean(user && token),
      login,
      logout,
      token,
      updateProfile,
      user,
    }),
    [token, user],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }

  return context;
}
