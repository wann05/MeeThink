import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AuthContext } from "./authContext.js";
import { apiRequest } from "./api.js";

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const tokenRef = useRef(null);

  const simpanSession = useCallback((data) => {
    tokenRef.current = data?.accessToken ?? null;
    setUser(data?.user ?? null);
  }, []);

  const bersihkanSession = useCallback(() => {
    tokenRef.current = null;
    setUser(null);
  }, []);

  const refreshSession = useCallback(async () => {
    try {
      const data = await apiRequest("/auth/refresh", { method: "POST" });
      simpanSession(data);
      return data;
    } catch {
      bersihkanSession();
      return null;
    }
  }, [simpanSession, bersihkanSession]);

  useEffect(() => {
    let aktif = true;

    async function muatSesi() {
      await refreshSession();
      if (aktif) setLoading(false);
    }

    muatSesi();

    return () => {
      aktif = false;
    };
  }, [refreshSession]);

  const authFetch = useCallback(
    async (path, options = {}) => {
      try {
        return await apiRequest(path, { ...options, token: tokenRef.current });
      } catch (err) {
        if (err.status !== 401) throw err;
        const data = await refreshSession();
        if (!data) throw err;
        return apiRequest(path, { ...options, token: tokenRef.current });
      }
    },
    [refreshSession],
  );

  const login = useCallback(
    async (email, password) => {
      const data = await apiRequest("/auth/login", {
        method: "POST",
        body: { email, password },
      });
      simpanSession(data);
      return data;
    },
    [simpanSession],
  );

  const loginGoogle = useCallback(
    async (accessToken) => {
      const data = await apiRequest("/auth/google", {
        method: "POST",
        body: { accessToken },
      });
      simpanSession(data);
      return data;
    },
    [simpanSession],
  );

  const register = useCallback(
    (payload) =>
      apiRequest("/auth/register", { method: "POST", body: payload }),
    [],
  );

  const sendOtp = useCallback(
    (email) =>
      apiRequest("/auth/send-otp", { method: "POST", body: { email } }),
    [],
  );

  const verifyOtp = useCallback(
    async ({ email, otp }) => {
      const data = await apiRequest("/auth/verify-otp", {
        method: "POST",
        body: { email, otp },
      });
      if (data?.accessToken) simpanSession(data);
      return data;
    },
    [simpanSession],
  );

  const forgotPassword = useCallback(
    (email) =>
      apiRequest("/auth/forgot-password", {
        method: "POST",
        body: { email },
      }),
    [],
  );

  const verifyResetOtp = useCallback(
    ({ email, otp }) =>
      apiRequest("/auth/verify-reset-otp", {
        method: "POST",
        body: { email, otp },
      }),
    [],
  );

  const resetPassword = useCallback(
    ({ email, otp, password }) =>
      apiRequest("/auth/reset-password", {
        method: "POST",
        body: { email, otp, password },
      }),
    [],
  );

  const logout = useCallback(async () => {
    await apiRequest("/auth/logout", { method: "POST" }).catch(() => null);
    bersihkanSession();
  }, [bersihkanSession]);

  const value = useMemo(
    () => ({
      user,
      loading,
      login,
      loginGoogle,
      register,
      sendOtp,
      verifyOtp,
      forgotPassword,
      verifyResetOtp,
      resetPassword,
      logout,
      authFetch,
      refreshSession,
    }),
    [
      user,
      loading,
      login,
      loginGoogle,
      register,
      sendOtp,
      verifyOtp,
      forgotPassword,
      verifyResetOtp,
      resetPassword,
      logout,
      authFetch,
      refreshSession,
    ],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
