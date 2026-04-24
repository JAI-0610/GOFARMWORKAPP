import React, { createContext, useContext, useEffect, useState, useCallback } from "react";
import { api } from "./api";

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    const checkAuth = useCallback(async () => {
        try {
            const { data } = await api.get("/auth/me");
            setUser(data);
        } catch (e) {
            // Anonymous state is expected — don't log as error
            setUser(null);
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        // CRITICAL: If returning from OAuth callback, skip the /me check.
        // AuthCallback will exchange the session_id and establish the session first.
        if (window.location.hash?.includes("session_id=")) {
            setLoading(false);
            return;
        }
        checkAuth();
    }, [checkAuth]);

    const login = async (email, password) => {
        const { data } = await api.post("/auth/login", { email, password });
        localStorage.setItem("gfw_token", data.token);
        setUser(data.user);
        return data.user;
    };

    const signup = async (email, password, full_name) => {
        const { data } = await api.post("/auth/signup", { email, password, full_name });
        localStorage.setItem("gfw_token", data.token);
        setUser(data.user);
        return data.user;
    };

    const logout = async () => {
        try {
            await api.post("/auth/logout");
        } catch (e) {}
        localStorage.removeItem("gfw_token");
        setUser(null);
    };

    const setRole = async (role) => {
        const { data } = await api.patch("/auth/role", { role });
        setUser(data);
        return data;
    };

    const completeOnboarding = async (payload) => {
        const { data } = await api.post("/auth/onboarding", payload);
        setUser(data);
        return data;
    };

    const refreshUser = async () => {
        await checkAuth();
    };

    return (
        <AuthContext.Provider
            value={{
                user, loading, login, signup, logout, setRole, completeOnboarding, refreshUser, setUser,
            }}
        >
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => useContext(AuthContext);
