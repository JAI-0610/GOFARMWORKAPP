import React, { useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { api } from "../lib/api";
import { useAuth } from "../lib/auth";
import { Logo } from "../components/Logo";

export default function AuthCallback() {
    const navigate = useNavigate();
    const { setUser } = useAuth();
    const hasProcessed = useRef(false);

    useEffect(() => {
        if (hasProcessed.current) return;
        hasProcessed.current = true;

        const hash = window.location.hash || "";
        const match = hash.match(/session_id=([^&]+)/);
        const sessionId = match ? decodeURIComponent(match[1]) : null;
        if (!sessionId) {
            navigate("/auth", { replace: true });
            return;
        }

        (async () => {
            try {
                const { data } = await api.post("/auth/google/session", { session_id: sessionId });
                if (data?.session_token) {
                    localStorage.setItem("gfw_token", data.session_token);
                }
                setUser(data.user);
                // Clear hash and navigate
                window.history.replaceState(null, "", window.location.pathname);
                if (!data.user.onboarded) {
                    navigate("/onboarding", { replace: true, state: { user: data.user } });
                } else {
                    navigate("/dashboard", { replace: true, state: { user: data.user } });
                }
            } catch (e) {
                navigate("/auth", { replace: true });
            }
        })();
    }, [navigate, setUser]);

    return (
        <div className="min-h-screen flex items-center justify-center">
            <div className="text-center">
                <Logo size={48} />
                <div className="mt-6 text-sm text-muted-foreground">Signing you in...</div>
            </div>
        </div>
    );
}
