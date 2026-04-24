import React from "react";
import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "../lib/auth";

export const ProtectedRoute = ({ children, roles }) => {
    const { user, loading } = useAuth();
    const location = useLocation();

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <div className="skeleton h-4 w-32 rounded" />
            </div>
        );
    }
    if (!user) {
        return <Navigate to="/auth" replace state={{ from: location }} />;
    }
    if (!user.onboarded && location.pathname !== "/onboarding") {
        return <Navigate to="/onboarding" replace />;
    }
    if (roles && !roles.includes(user.role)) {
        return <Navigate to="/dashboard" replace />;
    }
    return children;
};

export default ProtectedRoute;
