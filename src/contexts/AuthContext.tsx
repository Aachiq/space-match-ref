"use client"

import { createContext, useContext, useEffect, useState } from "react";
import {
  requestAuthOtp,
  verifyAuthOtp,
  clearLegacyAiRoomOtpSession,
  AiRoomError,
} from "@/services/aiRoom.service";

// localStorage Wrapper to prevent call Loclastore in render run
const safeLocalStorage = {
  getItem: (key: string) => {
    if (typeof window === "undefined") return null; // server-side: return null
    return localStorage.getItem(key);
  },
  setItem: (key: string, value: string) => {
    if (typeof window !== "undefined") localStorage.setItem(key, value);
  },
  removeItem: (key: string) => {
    if (typeof window !== "undefined") localStorage.removeItem(key);
  },
};

interface User {
  id: string;
  email: string;
  has_password?: boolean;
  password_set_at?: string | null;
  user_metadata?: {
    first_name?: string;
    last_name?: string;
    phone?: string;
  };
}

interface AuthContextType {
  user: User | null;
  loading: boolean;
  signIn: (email: string, password: string) => Promise<{ error?: string; success?: boolean }>;
  signUp: (
    email: string,
    password: string,
    userData: any
  ) => Promise<{ error?: string }>;
  signInWithGoogle: () => Promise<{ error?: string }>;
  signOut: () => Promise<void>;
  isAuthenticated: boolean;
  checkAuth: () => Promise<User | null>;
  /** Send a 6-digit passwordless-login code to the email. Throws AiRoomError on failure. */
  requestEmailOtp: (email: string, opts?: { fullName?: string; phone?: string }) => Promise<void>;
  /** Verify the 6-digit code; on success the user is fully signed in. Throws AiRoomError on failure. */
  verifyEmailOtp: (email: string, code: string) => Promise<{ user: User }>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [isInitialized, setIsInitialized] = useState(false);
  const [authToken, setAuthToken] = useState<string | null>(null);

  // Keep environment variable but add fallback
  const API_BACKEND_URL = process.env.NEXT_PUBLIC_BACKEND_URL || '';

  // Helper function to clear all auth data
  const clearAuthData = () => {
    safeLocalStorage.removeItem("access_token");
    safeLocalStorage.removeItem("user");
    setUser(null);
    setAuthToken(null);
  };

    // Check if user is authenticated
  const checkAuth = async (): Promise<User | null> => {
    const token = safeLocalStorage.getItem("access_token");
    try {
      // If no token, immediately clear everything and stop loading
      if (!token) {
        clearAuthData();
        setLoading(false);
        setIsInitialized(true);
        return null;
      }

      const response = await fetch(`${API_BACKEND_URL}/api/auth/me`, {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      });

      // Guard against clobbering a fresher session: only apply the response
      // if the token we validated still matches what's in storage. Otherwise
      // a stale /me check could overwrite a session created mid-flight by
      // OTP verify or another sign-in.
      const currentToken = safeLocalStorage.getItem("access_token");
      if (currentToken !== token) {
        return null;
      }

      if (response.ok) {
        const data = await response.json();
        const fresh: User = data.user || data.data;
        setUser(fresh);
        setAuthToken(token); // keep isAuthenticated in sync with the validated token
        return fresh ?? null;
      } else {
        clearAuthData();
        return null;
      }
    } catch (error) {
      console.error("Auth check failed:", error);
      // Only clear if the token we tried to validate is still the current one.
      const currentToken = safeLocalStorage.getItem("access_token");
      if (currentToken === token) {
        clearAuthData();
      }
      return null;
    } finally {
      setLoading(false);
      setIsInitialized(true);
    }
  };

  // Initialize authToken from localStorage
  useEffect(() => {
    const token = safeLocalStorage.getItem("access_token");
    setAuthToken(token);
  }, []);

  // Initial auth check
  useEffect(() => {
    checkAuth();
  }, []);

  // One-shot cleanup of stale AI-Room-only OTP tokens left in sessionStorage
  // by the pre-unified-auth release. Safe to run on every boot.
  useEffect(() => {
    clearLegacyAiRoomOtpSession();
  }, []);

  // Listen for localStorage changes to detect manual token deletion
  useEffect(() => {
    const handleStorageChange = (e: StorageEvent) => {
      
      if (e.key === 'access_token') {
        if (e.oldValue && !e.newValue) {
          // Token was removed
          setUser(null);
          setAuthToken(null);
        } else if (!e.oldValue && e.newValue) {
          // Token was added
          checkAuth();
        }
      }
    };

    // Listen for storage changes from other tabs
    window.addEventListener('storage', handleStorageChange);

    // Also create a custom event for same-tab changes
    const handleCustomStorageChange = (e: CustomEvent) => {
      handleStorageChange(e.detail);
    };

    window.addEventListener('localStorageChange', handleCustomStorageChange as EventListener);

    return () => {
      window.removeEventListener('storage', handleStorageChange);
      window.removeEventListener('localStorageChange', handleCustomStorageChange as EventListener);
    };
  }, []);

  // Override localStorage.removeItem to trigger custom event
  useEffect(() => {
    const originalRemoveItem = safeLocalStorage.removeItem;
    
    safeLocalStorage.removeItem = function(key: string) {
      const oldValue = safeLocalStorage.getItem(key);
      originalRemoveItem.call(this, key);
      
      // Dispatch custom event for same-tab detection
      window.dispatchEvent(new CustomEvent('localStorageChange', {
        detail: { key, oldValue, newValue: null }
      }));
    };

    return () => {
      safeLocalStorage.removeItem = originalRemoveItem;
    };
  }, []);

  const signUp = async (email: string, password: string, userData: any) => {
    try {
      const apiUrl = API_BACKEND_URL ? `${API_BACKEND_URL}/api/auth/signup` : '/api/auth/signup';

      const response = await fetch(apiUrl, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email,
          password,
          userData: {
            firstName: userData.firstName,
            lastName: userData.lastName,
            phone: userData.phone,
          },
        }),
        credentials: "include",
      });

      const data = await response.json();

      if (!response.ok) {
        return { error: data.error || "Failed to sign up" };
      }

      // Store token if provided
      if (data.token) {
        safeLocalStorage.setItem("access_token", data.token);
        safeLocalStorage.setItem("user", JSON.stringify(data.user));
        setAuthToken(data.token);
      }

      setUser(data.user);
      return {};
    } catch (error) {
      return { error: "Network error occurred" };
    }
  };

  const signIn = async (email: string, password: string) => {
    try {

      // Construct the full URL
      const apiUrl = API_BACKEND_URL ? `${API_BACKEND_URL}/api/auth/login` : '/api/auth/login';
      const response = await fetch(apiUrl, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ email, password }),
      });

      const result = await response.json();

      // Check if the API request failed
      if (!response.ok) {
        console.error(" AuthContext: API request failed");
        return {
          success: false,
          error: result.error || `HTTP ${response.status}: Request failed`,
        };
      }

      // Check if the API returned an error (even with 200 status)
      if (result.error) {
        console.error(" AuthContext: API returned error:", result.error);
        return {
          success: false,
          error: result.error,
        };
      }

      // Check if we have the required data - be flexible about field names
      const userData = result.user;
      const token = result.token || result.access_token;
      
      if (!userData || !token) {
        console.error(" AuthContext: Missing user or token in response");
        return {
          success: false,
          error: "Invalid response from server - missing user or token",
        };
      }

      // Store authentication data in localStorage
      safeLocalStorage.setItem("access_token", token);
      safeLocalStorage.setItem("user", JSON.stringify(userData));

      // Update auth context state
      setUser(userData);
      setAuthToken(token);

      // Return success format that SignInPage expects
      return {
        success: true,
        error: null, // Explicitly null for success
        user: userData,
        token: token,
      };

    } catch (error) {
      console.error(" AuthContext: Network/parsing error:", error);
      // console.error(" Error details:", {
      //   name: error.name,
      //   message: error.message,
      //   stack: error.stack,
      // });
      return {
        success: false,
        error: `Network error: ${error}`,
      };
    }
  };

  // Google OAuth - just initiates the flow, token gets saved in callback
  const signInWithGoogle = async () => {
    try {
      const apiUrl = API_BACKEND_URL ? `${API_BACKEND_URL}/api/auth/google` : '/api/auth/google';
      
      const response = await fetch(apiUrl, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          redirectTo: `${window.location.origin}/auth/callback`,
        }),
        credentials: "include",
      });

      const data = await response.json();

      if (!response.ok) {
        return { error: data.error || "Failed to initiate Google sign-in" };
      }

      if (data.url) {
        // Redirect to Google OAuth
        window.location.href = data.url;
        return {};
      } else {
        return { error: "No OAuth URL returned" };
      }
    } catch (error) {
      return { error: "Network error occurred" };
    }
  };

  const signOut = async ():  Promise<Response | undefined> => {
    try {
      const token = safeLocalStorage.getItem("access_token");

      if (token) {
        const apiUrl = API_BACKEND_URL ? `${API_BACKEND_URL}/api/auth/logout` : '/api/auth/logout';
        
        const signoutRes = await fetch(apiUrl, {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
          credentials: "include",
        });
        return signoutRes;
      }
    } catch (error) {
      console.error("Logout error:", error);
    } finally {
      clearAuthData();
    }
  };

  // Passwordless login: request a 6-digit code. Throws AiRoomError on failure
  // so callers (AiRoomGate, SignInForm) can render friendly messages via
  // `friendlyAiRoomMessage`.
  const requestEmailOtp = async (
    email: string,
    opts?: { fullName?: string; phone?: string }
  ) => {
    await requestAuthOtp(email, opts);
  };

  // Verify the code; on success store the returned token + user exactly like
  // `signIn` does so the rest of the app sees the user as logged in.
  const verifyEmailOtp = async (email: string, code: string) => {
    const { user: verifiedUser, token } = await verifyAuthOtp(email, code);
    if (!verifiedUser || !token) {
      throw new AiRoomError(
        "INTERNAL_ERROR",
        "Sign-in response missing user or token.",
        500
      );
    }
    safeLocalStorage.setItem("access_token", token);
    safeLocalStorage.setItem("user", JSON.stringify(verifiedUser));
    setUser(verifiedUser as User);
    setAuthToken(token);
    return { user: verifiedUser as User };
  };

  // isAuthenticated based on reactive state, not localStorage directly
  const isAuthenticated = !!authToken;

  const value = {
    user,
    loading,
    signIn,
    signUp,
    signInWithGoogle,
    signOut,
    isAuthenticated: isAuthenticated,
    // isAuthenticated: getIsAuthenticated(),
    checkAuth,
    requestEmailOtp,
    verifyEmailOtp,
  } as AuthContextType;

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};