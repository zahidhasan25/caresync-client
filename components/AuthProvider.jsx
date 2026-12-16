"use client";

import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import toast from "react-hot-toast";
import { apiFetch, saveToken, clearToken } from "@/lib/api";

const AuthContext = createContext(null);

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside AuthProvider");
  return ctx;
}

export default function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [wishlistIds, setWishlistIds] = useState([]);

  const wishlistSeq = useRef(0);
  const loadWishlist = useCallback(async (currentUser) => {
    const seq = ++wishlistSeq.current;
    if (!currentUser || currentUser.role !== "patient") {
      setWishlistIds([]);
      return;
    }
    try {
      const res = await apiFetch("/api/wishlist");
      // Ignore a slow response if the account changed in the meantime
      // (logout/login as a different role must not inherit wishlist ids).
      if (seq !== wishlistSeq.current) return;
      setWishlistIds((res.data || []).map((item) => item.doctorId));
    } catch {
      if (seq === wishlistSeq.current) setWishlistIds([]);
    }
  }, []);

  const refreshUser = useCallback(async () => {
    try {
      const res = await apiFetch("/api/auth/me");
      setUser(res.user);
      loadWishlist(res.user);
      return res.user;
    } catch (err) {
      // Stale/expired/suspended token: drop it so it cannot shadow a
      // fresh login later.
      if (err.status === 401 || err.status === 403) clearToken();
      setUser(null);
      setWishlistIds([]);
      return null;
    } finally {
      setLoading(false);
    }
  }, [loadWishlist]);

  useEffect(() => {
    refreshUser();
  }, [refreshUser]);

  useEffect(() => {
    const onUnauthorized = () => {
      clearToken();
      wishlistSeq.current += 1;
      setUser(null);
      setWishlistIds([]);
    };
    window.addEventListener("caresync:unauthorized", onUnauthorized);
    return () => window.removeEventListener("caresync:unauthorized", onUnauthorized);
  }, []);

  const login = async (email, password) => {
    const res = await apiFetch("/api/auth/login", { body: { email, password } });
    saveToken(res.token);
    setUser(res.user);
    loadWishlist(res.user);
    return res.user;
  };

  const register = async (payload) => {
    const res = await apiFetch("/api/auth/register", { body: payload });
    saveToken(res.token);
    setUser(res.user);
    loadWishlist(res.user);
    return res.user;
  };

  const logout = async () => {
    try {
      await apiFetch("/api/auth/logout", { method: "POST" });
    } catch {
      // Even if the server call fails, clear local state.
    }
    clearToken();
    wishlistSeq.current += 1;
    setUser(null);
    setWishlistIds([]);
    toast.success("Logged out successfully. Take care!");
  };

  const wishlistBusy = useRef(new Set());
  const toggleWishlist = async (doctor) => {
    if (wishlistBusy.current.has(doctor._id)) return false;
    wishlistBusy.current.add(doctor._id);
    try {
      return await toggleWishlistInner(doctor);
    } finally {
      wishlistBusy.current.delete(doctor._id);
    }
  };
  const toggleWishlistInner = async (doctor) => {
    if (!user) {
      toast.error("Please log in as a patient to save specialists.");
      return false;
    }
    if (user.role !== "patient") {
      toast.error("Only patients can save specialists to a wishlist.");
      return false;
    }
    const saved = wishlistIds.includes(doctor._id);
    try {
      if (saved) {
        await apiFetch(`/api/wishlist/${doctor._id}`, { method: "DELETE" });
        setWishlistIds((ids) => ids.filter((id) => id !== doctor._id));
        toast.success(`${doctor.name} removed from your saved specialists.`);
      } else {
        await apiFetch("/api/wishlist", { body: { doctorId: doctor._id } });
        setWishlistIds((ids) => [...ids, doctor._id]);
        toast.success(`${doctor.name} saved to your wishlist.`);
      }
      return true;
    } catch (err) {
      toast.error(err.message);
      return false;
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        setUser,
        loading,
        login,
        register,
        logout,
        refreshUser,
        wishlistIds,
        toggleWishlist,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}
