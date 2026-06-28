import React, { useState } from "react";
import { useAuth } from "../contexts/AuthContext";
import { useToast } from "../contexts/ToastContext";
import { Layout } from "../components/Layout";
import { api } from "../utils/api";
import { 
  User as UserIcon, 
  Award, 
  MapPin, 
  Phone, 
  Mail, 
  ShieldCheck, 
  Lock, 
  Bell, 
  CheckCircle,
  Clock,
  Sparkles
} from "lucide-react";

export const ProfilePage: React.FC = () => {
  const { user, login } = useAuth(); // We can fetch / re-sync user info
  const toast = useToast();

  // Form states
  const [name, setName] = useState(user?.name || "");
  const [phone, setPhone] = useState(user?.phone || "");
  const [city, setCity] = useState(user?.city || "San Francisco");
  
  const [oldPassword, setOldPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState<string | null>(null);

  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setSuccess(null);
    try {
      await api.put("/users/profile", { name, phone, city });
      const successMsg = "Profile information successfully synchronized with city directories.";
      setSuccess(successMsg);
      toast.success(successMsg);
      
      // Update local storage credentials
      if (user) {
        const updated = { ...user, name, phone, city };
        localStorage.setItem("user", JSON.stringify(updated));
      }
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
    setSuccess(null);
    try {
      await api.put("/users/password", { oldPassword, newPassword });
      const successMsg = "Account security credentials updated successfully.";
      setSuccess(successMsg);
      toast.success(successMsg);
      setOldPassword("");
      setNewPassword("");
    } catch (err: any) {
      toast.error(err.message || "Password update failed.");
    } finally {
      setLoading(false);
    }
  };

  const badgesList = [
    { name: "Asphalt Hero", desc: "Reported 3 roads or pothole complaints.", pointsNeeded: 100, icon: "🛣️", color: "from-[#2563EB] to-blue-400" },
    { name: "Light Bringer", desc: "Reported 2 electricity hazards.", pointsNeeded: 150, icon: "💡", color: "from-[#D97706] to-amber-400" },
    { name: "City Warden", desc: "Earned more than 500 total honor points.", pointsNeeded: 500, icon: "🛡️", color: "from-[#7C3AED] to-violet-400" },
    { name: "Clean Streets Marshal", desc: "Reported 3 sanitation failures.", pointsNeeded: 200, icon: "🗑️", color: "from-[#E11D48] to-rose-400" },
    { name: "Integrity Pioneer", desc: "Completed 5 cross-examinations.", pointsNeeded: 300, icon: "🤝", color: "from-[#059669] to-emerald-400" },
    { name: "First Responder", desc: "Verified a critical warning issue.", pointsNeeded: 50, icon: "🚨", color: "from-orange-500 to-red-400" }
  ];

  return (
    <Layout>
      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-10 space-y-8" id="profile-ledger">
        
        {/* Profile Card Header */}
        <div className="bg-white border border-[#E5E7EB] rounded-3xl p-6 sm:p-8 shadow-sm flex flex-col sm:flex-row items-center justify-between gap-6">
          <div className="flex flex-col sm:flex-row items-center gap-4 text-center sm:text-left">
            <img 
              src={user?.avatarUrl || "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80"} 
              alt={user?.name} 
              className="w-20 h-20 rounded-full border-4 border-[#2563EB]/10 object-cover"
            />
            <div className="space-y-1">
              <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
                <h1 className="font-sans font-extrabold text-xl text-[#111827]">{user?.name}</h1>
                <span className="px-2.5 py-0.5 bg-[#F5F3FF] text-[#7C3AED] font-extrabold text-[10px] uppercase rounded-full">
                  Level {Math.floor((user?.points || 0) / 150) + 1} Citizen
                </span>
                <span className="px-2.5 py-0.5 bg-blue-50 text-[#2563EB] border border-blue-100 font-bold text-[9px] uppercase rounded-lg">
                  {user?.role}
                </span>
              </div>
              <p className="text-xs text-[#6B7280]">Registered District: {user?.city || "San Francisco"}</p>
              <p className="text-[10px] text-[#9CA3AF] font-mono"><Clock className="w-3 h-3 inline mr-0.5" /> Factual Contributor since 2026</p>
            </div>
          </div>

          <div className="text-center sm:text-right bg-[#FAFAF8] p-4 rounded-2xl border min-w-[150px]">
            <span className="block text-[10px] font-extrabold text-[#6B7280] uppercase tracking-wider">Honor Points Ledger</span>
            <span className="block font-mono text-3xl font-extrabold text-[#7C3AED] mt-1">{user?.points || 0}</span>
            <span className="block text-[9px] text-[#6B7280] mt-0.5">Top 5% contributor</span>
          </div>
        </div>

        {/* Success Alert Banner */}
        {success && (
          <div className="p-3.5 bg-[#ECFDF5] border border-emerald-200 text-[#059669] rounded-xl flex items-center gap-2 text-xs font-semibold animate-in fade-in duration-200">
            <CheckCircle className="w-5 h-5 flex-shrink-0 text-[#059669]" />
            <span>{success}</span>
          </div>
        )}

        {/* Double Column settings Forms */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          
          {/* Column 1: Profile info */}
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

          {/* Column 2: Password security */}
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

            {/* Notification preferences checks */}
            <div className="space-y-3 pt-4 border-t">
              <span className="block text-xs font-bold text-[#6B7280] uppercase tracking-wider flex items-center gap-1.5">
                <Bell className="w-4 h-4 text-[#2563EB]" /> Alert Preferences
              </span>
              <div className="space-y-2 text-xs">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input type="checkbox" defaultChecked className="accent-[#2563EB]" />
                  <span className="text-[#374151] font-semibold">Notify me on upvote progression</span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input type="checkbox" defaultChecked className="accent-[#2563EB]" />
                  <span className="text-[#374151] font-semibold">Notify me on field worker dispatch</span>
                </label>
              </div>
            </div>
          </div>

        </div>

        {/* Achievements section */}
        <div className="bg-white border border-[#E5E7EB] rounded-3xl p-6 sm:p-8 space-y-6">
          <div className="flex gap-2 items-center">
            <Award className="w-6 h-6 text-[#7C3AED]" />
            <h3 className="font-sans font-extrabold text-[#111827] text-lg">Civic Badges Showcase</h3>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {badgesList.map((badge, idx) => {
              const isUnlocked = (user?.points || 0) >= badge.pointsNeeded;

              return (
                <div 
                  key={idx}
                  className={`p-4 border rounded-2xl flex items-center gap-3.5 transition-all ${
                    isUnlocked 
                      ? "border-amber-200 bg-amber-50/20" 
                      : "border-[#E5E7EB] bg-white opacity-55"
                  }`}
                >
                  <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${badge.color} text-white flex items-center justify-center text-2xl shadow-sm flex-shrink-0 relative`}>
                    <span>{badge.icon}</span>
                    {isUnlocked && (
                      <span className="absolute -top-1 -right-1 bg-amber-500 text-white rounded-full p-0.5 text-[8px]">
                        <Sparkles className="w-2.5 h-2.5 fill-current" />
                      </span>
                    )}
                  </div>
                  <div className="space-y-1">
                    <p className="font-bold text-xs text-[#111827] flex items-center gap-1.5">
                      {badge.name}
                      {isUnlocked ? (
                        <span className="text-[9px] text-[#059669] font-extrabold uppercase">Earned</span>
                      ) : (
                        <span className="text-[9px] text-[#9CA3AF] font-bold">Locked</span>
                      )}
                    </p>
                    <p className="text-[10px] text-[#6B7280] leading-relaxed">{badge.desc}</p>
                    <p className="text-[9px] font-mono text-[#9CA3AF]">Unlocks at {badge.pointsNeeded} pts</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

      </div>
    </Layout>
  );
};
