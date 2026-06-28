import React from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider } from "./contexts/AuthContext";
import { ToastProvider } from "./contexts/ToastContext";

// Import Pages
import { LandingPage } from "./pages/LandingPage";
import { LoginPage } from "./pages/LoginPage";
import { RegisterPage } from "./pages/RegisterPage";
import { CitizenDashboard } from "./pages/CitizenDashboard";
import { ReportIssuePage } from "./pages/ReportIssuePage";
import { IssueDetailsPage } from "./pages/IssueDetailsPage";
import { CommunityVerificationPage } from "./pages/CommunityVerificationPage";
import { MapViewPage } from "./pages/MapViewPage";
import { LeaderboardPage } from "./pages/LeaderboardPage";
import { DeptDashboard } from "./pages/DeptDashboard";
import { CollectorDashboard } from "./pages/CollectorDashboard";
import { SuperAdminDashboard } from "./pages/SuperAdminDashboard";
import { NotificationsPage } from "./pages/NotificationsPage";
import { ProfilePage } from "./pages/ProfilePage";
import { SettingsPage } from "./pages/SettingsPage";
import { HelpPage } from "./pages/HelpPage";

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <ToastProvider>
          <Routes>
            {/* Public Views */}
            <Route path="/" element={<LandingPage />} />
            <Route path="/auth/login" element={<LoginPage />} />
            <Route path="/auth/register" element={<RegisterPage />} />
            <Route path="/help" element={<HelpPage />} />

            {/* Citizen Views */}
            <Route path="/dashboard" element={<CitizenDashboard />} />
            <Route path="/report" element={<ReportIssuePage />} />
            <Route path="/issues/:id" element={<IssueDetailsPage />} />
            <Route path="/community" element={<CommunityVerificationPage />} />
            <Route path="/map" element={<MapViewPage />} />
            <Route path="/leaderboard" element={<LeaderboardPage />} />
            <Route path="/notifications" element={<NotificationsPage />} />
            <Route path="/profile" element={<ProfilePage />} />
            <Route path="/settings" element={<SettingsPage />} />

            {/* Department Official Views */}
            <Route path="/dept" element={<DeptDashboard />} />

            {/* Field Staff Views */}
            <Route path="/collector" element={<CollectorDashboard />} />

            {/* Super Admin Control Room */}
            <Route path="/admin" element={<SuperAdminDashboard />} />

            {/* Fallback route */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </ToastProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}
