import React from "react";
import "@/App.css";
import { BrowserRouter, Routes, Route, useLocation } from "react-router-dom";
import { AuthProvider } from "./lib/auth";
import { I18nProvider } from "./lib/i18n";
import { Toaster } from "./components/ui/sonner";
import { ProtectedRoute } from "./components/ProtectedRoute";

import Landing from "./pages/Landing";
import Auth from "./pages/Auth";
import AuthCallback from "./pages/AuthCallback";
import Onboarding from "./pages/Onboarding";
import Dashboard from "./pages/Dashboard";
import PostJob from "./pages/PostJob";
import OwnerJobs from "./pages/OwnerJobs";
import JobDetail from "./pages/JobDetail";
import FindWork from "./pages/FindWork";
import PartnerProposals from "./pages/PartnerProposals";
import Contracts from "./pages/Contracts";
import Messages from "./pages/Messages";
import Payments from "./pages/Payments";
import Profile from "./pages/Profile";
import Settings from "./pages/Settings";
import Notifications from "./pages/Notifications";
import Saved from "./pages/Saved";
import Admin from "./pages/Admin";
import Talent from "./pages/Talent";
import TalentDetail from "./pages/TalentDetail";
import HireMe from "./pages/HireMe";
import ChatbotWidget from "./components/ChatbotWidget";

function AppRouter() {
    const location = useLocation();
    // CRITICAL: session_id arrives via URL hash after Emergent OAuth.
    // Handle synchronously before other routes/ProtectedRoute to avoid race.
    if (location.hash?.includes("session_id=")) return <AuthCallback />;

    return (
        <Routes>
            <Route path="/" element={<Landing />} />
            <Route path="/auth" element={<Auth />} />
            <Route path="/auth/callback" element={<AuthCallback />} />

            <Route path="/onboarding" element={
                <ProtectedRoute><Onboarding /></ProtectedRoute>
            } />

            <Route path="/dashboard" element={
                <ProtectedRoute><Dashboard /></ProtectedRoute>
            } />

            {/* Farm Owner */}
            <Route path="/owner/post" element={
                <ProtectedRoute roles={["farm_owner", "admin"]}><PostJob /></ProtectedRoute>
            } />
            <Route path="/owner/jobs" element={
                <ProtectedRoute roles={["farm_owner", "admin"]}><OwnerJobs /></ProtectedRoute>
            } />
            <Route path="/owner/jobs/:jobId" element={
                <ProtectedRoute><JobDetail mode="owner" /></ProtectedRoute>
            } />

            {/* Farm Partner */}
            <Route path="/partner/find" element={
                <ProtectedRoute><FindWork /></ProtectedRoute>
            } />
            <Route path="/partner/jobs/:jobId" element={
                <ProtectedRoute><JobDetail mode="partner" /></ProtectedRoute>
            } />
            <Route path="/partner/proposals" element={
                <ProtectedRoute roles={["farm_partner", "admin"]}><PartnerProposals /></ProtectedRoute>
            } />

            {/* Shared */}
            <Route path="/contracts" element={<ProtectedRoute><Contracts /></ProtectedRoute>} />
            <Route path="/messages" element={<ProtectedRoute><Messages /></ProtectedRoute>} />
            <Route path="/payments" element={<ProtectedRoute><Payments /></ProtectedRoute>} />
            <Route path="/profile" element={<ProtectedRoute><Profile /></ProtectedRoute>} />
            <Route path="/settings" element={<ProtectedRoute><Settings /></ProtectedRoute>} />
            <Route path="/notifications" element={<ProtectedRoute><Notifications /></ProtectedRoute>} />
            <Route path="/saved" element={<ProtectedRoute><Saved /></ProtectedRoute>} />

            {/* Talent marketplace */}
            <Route path="/talent" element={<ProtectedRoute><Talent /></ProtectedRoute>} />
            <Route path="/talent/:workerId" element={<ProtectedRoute><TalentDetail /></ProtectedRoute>} />
            <Route path="/partner/hire-me" element={<ProtectedRoute roles={["farm_partner", "admin"]}><HireMe /></ProtectedRoute>} />

            {/* Admin */}
            <Route path="/admin" element={<ProtectedRoute roles={["admin"]}><Admin /></ProtectedRoute>} />
            <Route path="/admin/users" element={<ProtectedRoute roles={["admin"]}><Admin /></ProtectedRoute>} />
            <Route path="/admin/jobs" element={<ProtectedRoute roles={["admin"]}><Admin /></ProtectedRoute>} />
            <Route path="/admin/analytics" element={<ProtectedRoute roles={["admin"]}><Admin /></ProtectedRoute>} />
        </Routes>
    );
}

function App() {
    return (
        <div className="App">
            <BrowserRouter>
                <I18nProvider>
                    <AuthProvider>
                        <AppRouter />
                        <ChatbotWidget />
                        <Toaster position="top-center" richColors />
                    </AuthProvider>
                </I18nProvider>
            </BrowserRouter>
        </div>
    );
}

export default App;
