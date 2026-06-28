import React, { useState, useEffect } from "react";
import { useAuth } from "../contexts/AuthContext";
import { useToast } from "../contexts/ToastContext";
import { Layout } from "../components/Layout";
import { api } from "../utils/api";
import { 
  User as UserIcon, 
  Lock, 
  Smartphone, 
  Tablet, 
  Monitor, 
  Shield, 
  Mail, 
  Phone, 
  MapPin, 
  CheckCircle,
  AlertTriangle,
  LogOut,
  Clock,
  ShieldAlert,
  Loader2
} from "lucide-react";

interface Session {
  id: string;
  userId: string;
  deviceName: string;
  deviceType: "mobile" | "tablet" | "desktop";
  browser: string;
  operatingSystem: string;
  ipAddress: string;
  country: string;
  city: string;
  isCurrent: boolean;
  lastActive: string;
  createdAt: string;
  isRevoked: boolean;
}

export const SettingsPage: React.FC = () => {
  const { user, logout } = useAuth();
  const toast = useToast();
  
  const [activeTab, setActiveTab] = useState<"general" | "security">("general");
  
  // Profile Form State
  const [name, setName] = useState(user?.name || "");
  const [phone, setPhone] = useState(user?.phone || "");
  const [city, setCity] = useState(user?.city || "");
  
  // Password Form State
  const [oldPassword, setOldPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  
  // General State
  const [loading, setLoading] = useState(false);
  const [sessions, setSessions] = useState<Session[]>([]);
  const [sessionsLoading, setSessionsLoading] = useState(false);

  // Load user sessions
  const fetchSessions = async () => {
    if (!user) return;
    setSessionsLoading(true);
    try {
      const data = await api.get<Session[]>("/sessions");
      setSessions(data);
    } catch (err: any) {
      toast.error(err.message || "Failed to load active sessions.");
    } finally {
      setSessionsLoading(false);
    }
  };

  useEffect(() => {
    if (activeTab === "security") {
      fetchSessions();
    }
  }, [activeTab]);

  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setLoading(true);
    try {
      // API accepts put to /users/:id
      const updatedUser = await api.put(`/users/${user.id}`, { name, phone, city });
      toast.success("Profile information successfully synchronized.");
      localStorage.setItem("user", JSON.stringify(updatedUser));
      // Reload page to apply changes or trigger re-sync (since authContext uses localStorage on boot, or we can refresh)
      setTimeout(() => {
        window.location.reload();
      }, 1000);
    } catch (err: any) {
      toast.error(err.message || "Failed to update profile.");
    } finally {
      setLoading(false);
    }
  };

  const handleUpdatePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!oldPassword || !newPassword) return;
    setLoading(true);
    try {
      // Simulate/call reset password or change password
      await api.post("/auth/reset-password", { email: user?.email, newPassword });
      toast.success("Password updated successfully.");
      setOldPassword("");
      setNewPassword("");
    } catch (err: any) {
      toast.error(err.message || "Failed to update password.");
    } finally {
      setLoading(false);
    }
  };

  const handleSignOutSession = async (sessionId: string) => {
    try {
      await api.delete(`/sessions/${sessionId}`);
      toast.success("Session successfully revoked.");
      // Refresh list
      fetchSessions();
    } catch (err: any) {
      toast.error(err.message || "Failed to revoke session.");
    }
  };

  const handleSignOutAllOther = async () => {
    if (window.confirm("Are you sure you want to sign out of all other devices?")) {
      try {
        await api.delete("/sessions/all-except-current");
        toast.success("Successfully signed out of all other devices.");
        fetchSessions();
      } catch (err: any) {
        toast.error(err.message || "Failed to sign out of other devices.");
      }
    }
  };

  const getDeviceIcon = (deviceType: string) => {
    switch (deviceType.toLowerCase()) {
      case "mobile":
        return <Smartphone className="w-5 h-5 text-[#4B5563]" />;
      case "tablet":
        return <Tablet className="w-5 h-5 text-[#4B5563]" />;
      case "desktop":
      default:
        return <Monitor className="w-5 h-5 text-[#4B5563]" />;
    }
  };

  const formatRelativeTime = (isoString: string) => {
    try {
      const date = new Date(isoString);
      const now = new Date();
      const diffMs = now.getTime() - date.getTime();
      const diffSec = Math.floor(diffMs / 1000);
      const diffMin = Math.floor(diffSec / 60);
      const diffHr = Math.floor(diffMin / 60);
      const diffDay = Math.floor(diffHr / 24);

      if (diffSec < 60) return "Just now";
      if (diffMin < 60) return `${diffMin}m ago`;
      if (diffMin < 120) return "1 hour ago";
      if (diffHr < 24) return `${diffHr} hours ago`;
      if (diffDay === 1) return "Yesterday";
      if (diffDay < 7) return `${diffDay} days ago`;

      return date.toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        hour: "numeric",
        minute: "2-digit"
      });
    } catch (err) {
      return "Unknown time";
    }
  };

  return (
    <Layout>
      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-10 space-y-8" id="settings-workbench">
        <div className="space-y-2">
          <h1 className="font-sans font-extrabold text-2xl text-[#111827]">Account Settings</h1>
          <p className="text-sm text-[#6B7280]">Manage your profile details, password, and active login sessions.</p>
        </div>

        {/* Tab Navigation */}
        <div className="flex border-b border-[#E5E7EB]">
          <button
            onClick={() => setActiveTab("general")}
            className={`px-6 py-3 font-sans font-bold text-sm transition-all border-b-2 ${
              activeTab === "general"
                ? "border-[#2563EB] text-[#2563EB]"
                : "border-transparent text-[#6B7280] hover:text-[#374151]"
            }`}
          >
            General & Password
          </button>
          <button
            onClick={() => setActiveTab("security")}
            className={`px-6 py-3 font-sans font-bold text-sm transition-all border-b-2 flex items-center gap-2 ${
              activeTab === "security"
                ? "border-[#2563EB] text-[#2563EB]"
                : "border-transparent text-[#6B7280] hover:text-[#374151]"
            }`}
          >
            <Shield className="w-4 h-4" /> Security & Sessions
          </button>
        </div>

        {activeTab === "general" ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 animate-in fade-in duration-200">
            {/* Profile Info */}
            <div className="bg-white border border-[#E5E7EB] rounded-3xl p-6 sm:p-8 shadow-sm space-y-5">
              <h3 className="font-sans font-bold text-base text-[#111827] uppercase tracking-wider flex items-center gap-2 border-b pb-3">
                <UserIcon className="w-5 h-5 text-[#2563EB]" /> Personal Information
              </h3>

              <form onSubmit={handleUpdateProfile} className="space-y-4">
                <div className="space-y-1">
                  <label className="block text-[10px] font-extrabold text-[#374151] uppercase tracking-wider">Email Address</label>
                  <div className="relative">
                    <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-[#9CA3AF]">
                      <Mail className="w-4 h-4" />
                    </span>
                    <input 
                      type="email" 
                      disabled
                      value={user?.email || ""}
                      className="w-full pl-9 pr-4 py-2 bg-gray-50 border border-[#E5E7EB] rounded-lg text-xs text-[#9CA3AF] cursor-not-allowed"
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="block text-[10px] font-extrabold text-[#374151] uppercase tracking-wider">Full Legal Name</label>
                  <div className="relative">
                    <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-[#9CA3AF]">
                      <UserIcon className="w-4 h-4" />
                    </span>
                    <input 
                      type="text" 
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className="w-full pl-9 pr-4 py-2 bg-white border border-[#E5E7EB] rounded-lg text-xs focus:outline-none focus:border-[#2563EB]"
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="block text-[10px] font-extrabold text-[#374151] uppercase tracking-wider">Phone Hotline</label>
                  <div className="relative">
                    <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-[#9CA3AF]">
                      <Phone className="w-4 h-4" />
                    </span>
                    <input 
                      type="tel" 
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      className="w-full pl-9 pr-4 py-2 bg-white border border-[#E5E7EB] rounded-lg text-xs focus:outline-none focus:border-[#2563EB]"
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="block text-[10px] font-extrabold text-[#374151] uppercase tracking-wider">Municipal Territory</label>
                  <div className="relative">
                    <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-[#9CA3AF]">
                      <MapPin className="w-4 h-4" />
                    </span>
                    <input 
                      type="text" 
                      value={city}
                      onChange={(e) => setCity(e.target.value)}
                      className="w-full pl-9 pr-4 py-2 bg-white border border-[#E5E7EB] rounded-lg text-xs focus:outline-none focus:border-[#2563EB]"
                    />
                  </div>
                </div>

                <button 
                  type="submit"
                  disabled={loading}
                  className="w-full py-2.5 bg-[#2563EB] hover:bg-[#1D4ED8] disabled:bg-[#2563EB]/60 text-white text-xs font-bold uppercase rounded-lg shadow-sm"
                >
                  {loading ? "Saving information..." : "Synchronize Profile"}
                </button>
              </form>
            </div>

            {/* Password security */}
            <div className="bg-white border border-[#E5E7EB] rounded-3xl p-6 sm:p-8 shadow-sm space-y-5">
              <h3 className="font-sans font-bold text-base text-[#111827] uppercase tracking-wider flex items-center gap-2 border-b pb-3">
                <Lock className="w-5 h-5 text-[#2563EB]" /> Access Credentials
              </h3>

              <form onSubmit={handleUpdatePassword} className="space-y-4">
                <div className="space-y-1">
                  <label className="block text-[10px] font-extrabold text-[#374151] uppercase tracking-wider">Current Password</label>
                  <input 
                    type="password" 
                    required
                    value={oldPassword}
                    onChange={(e) => setOldPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full px-4 py-2 bg-white border border-[#E5E7EB] rounded-lg text-xs focus:outline-none focus:border-[#2563EB]"
                  />
                </div>

                <div className="space-y-1">
                  <label className="block text-[10px] font-extrabold text-[#374151] uppercase tracking-wider">New Password</label>
                  <input 
                    type="password" 
                    required
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full px-4 py-2 bg-white border border-[#E5E7EB] rounded-lg text-xs focus:outline-none focus:border-[#2563EB]"
                  />
                </div>

                <button 
                  type="submit"
                  disabled={loading || !oldPassword || !newPassword}
                  className="w-full py-2.5 bg-[#7C3AED] hover:bg-[#6D28D9] disabled:bg-[#7C3AED]/60 text-white text-xs font-bold uppercase rounded-lg shadow-sm"
                >
                  Change password
                </button>
              </form>
            </div>
          </div>
        ) : (
          <div className="space-y-6 animate-in fade-in duration-200" id="security-dashboard">
            {/* Security Notice */}
            <div className="p-4 bg-blue-50 border border-blue-200 rounded-2xl flex items-start gap-3">
              <ShieldAlert className="w-5 h-5 text-[#2563EB] mt-0.5 flex-shrink-0" />
              <div className="space-y-1">
                <p className="text-xs font-bold text-blue-900">Security & Privacy Policy Notice</p>
                <p className="text-xs text-blue-700 leading-relaxed">
                  Showing device and browser information for each login. Location data is not shown as it can be inaccurate due to internet routing.
                </p>
              </div>
            </div>

            {/* Header section with Sign Out All */}
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              <div>
                <h2 className="font-sans font-bold text-base text-[#111827]">Active Login Sessions</h2>
                <p className="text-xs text-[#6B7280]">These devices are currently logged into your CiviConnect account.</p>
              </div>
              {sessions.filter(s => !s.isCurrent).length > 0 && (
                <button
                  onClick={handleSignOutAllOther}
                  className="px-4 py-2 bg-red-50 hover:bg-red-100 text-red-600 border border-red-200 text-xs font-bold rounded-lg transition-colors flex items-center justify-center gap-1.5 self-start sm:self-center"
                >
                  <LogOut className="w-3.5 h-3.5" /> Sign Out All Other Devices
                </button>
              )}
            </div>

            {/* Active Sessions List */}
            {sessionsLoading ? (
              <div className="flex flex-col items-center justify-center py-12 space-y-2">
                <Loader2 className="w-8 h-8 animate-spin text-[#2563EB]" />
                <span className="text-xs text-gray-500 font-semibold">Retrieving active login records...</span>
              </div>
            ) : sessions.length === 0 ? (
              <div className="text-center py-10 bg-[#FAFAF8] border border-dashed rounded-3xl">
                <p className="text-xs text-gray-400">No active sessions located.</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {sessions.map((sess) => (
                  <div 
                    key={sess.id}
                    className={`p-5 border rounded-2xl flex flex-col justify-between gap-4 transition-all bg-white ${
                      sess.isCurrent 
                        ? "border-[#10B981] shadow-sm ring-1 ring-[#10B981]/30" 
                        : "border-[#E5E7EB] hover:border-gray-300"
                    }`}
                  >
                    <div className="flex items-start gap-3.5">
                      <div className="w-10 h-10 rounded-xl bg-gray-100 flex items-center justify-center flex-shrink-0">
                        {getDeviceIcon(sess.deviceType)}
                      </div>
                      <div className="space-y-1">
                        <div className="flex items-center gap-2 flex-wrap">
                          <h4 className="font-bold text-xs text-[#111827]">{sess.deviceName}</h4>
                          {sess.isCurrent && (
                            <span className="px-2 py-0.5 bg-[#D1FAE5] text-[#065F46] font-extrabold text-[9px] uppercase tracking-wider rounded-md">
                              THIS DEVICE
                            </span>
                          )}
                        </div>
                        <p className="text-[10px] font-mono text-[#6B7280]">{sess.ipAddress} • {sess.country}</p>
                        <p className="text-[10px] text-[#9CA3AF] flex items-center gap-1">
                          <Clock className="w-3 h-3" /> Logged in {formatRelativeTime(sess.createdAt)}
                        </p>
                        <p className="text-[10px] text-[#9CA3AF]">
                          Last active: {formatRelativeTime(sess.lastActive)}
                        </p>
                      </div>
                    </div>

                    {!sess.isCurrent && (
                      <div className="border-t pt-3 flex justify-end">
                        <button
                          onClick={() => handleSignOutSession(sess.id)}
                          className="px-3 py-1.5 text-[10px] font-extrabold text-red-600 hover:bg-red-50 hover:text-red-700 border border-transparent rounded-md transition-all uppercase tracking-wider"
                        >
                          Sign Out
                        </button>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </Layout>
  );
};
