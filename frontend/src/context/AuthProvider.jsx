import { useState, useEffect, useCallback } from "react";
import { AuthContext } from "./AuthContext";
import { authApi } from "../api/axios";
import toast from "react-hot-toast";

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const setAuthenticatedUser = (profile) => {
    setUser(profile);
    setLoading(false);
  };

  const checkAuth = useCallback(async (signal) => {
    try {
      const { data } = await authApi.get("/me", { signal });
      if (!signal?.aborted) setAuthenticatedUser(data);
      return data;
    } catch (error) {
      if (signal?.aborted) return;
      setAuthenticatedUser(null);
      if (error.response?.status !== 401) toast.error("Could not verify your session.");
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    const timer = setTimeout(() => checkAuth(controller.signal), 0);
    const expire = () => {
      setUser(null);
      toast.error("Please sign in again.", { id: "session" });
    };
    window.addEventListener("session-expired", expire);
    return () => {
      clearTimeout(timer);
      controller.abort();
      window.removeEventListener("session-expired", expire);
    };
  }, [checkAuth]);

  return (
    <AuthContext.Provider value={{ user, setUser, loading, checkAuth, setAuthenticatedUser }}>
      {children}
    </AuthContext.Provider>
  );
};
