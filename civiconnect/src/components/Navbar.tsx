import React, { useState, useEffect } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";
import { api } from "../utils/api";
import { Notification } from "../types";
import { 
  ShieldAlert, 
  Menu, 
  X, 
  MapPin, 
  Award, 
  Bell, 
  LogOut, 
  User as UserIcon, 
  Settings as SettingsIcon, 
  PlusCircle, 
  LayoutDashboard,
  CheckSquare
} from "lucide-react";

export const Navbar: React.FC = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [profileDropdownOpen, setProfileDropdownOpen] = useState(false);
  const [notifDropdownOpen, setNotifDropdownOpen] = useState(false);
  const [notifications, setNotifications] = useState<Notification[]>([]);

  useEffect(() => {
    if (user) {
      loadNotifications();
    }
  }, [user, location.pathname]);

  const loadNotifications = async () => {
    try {
      const data = await api.get<Notification[]>("/notifications");
      setNotifications(data);
    } catch (err) {
      console.error("Failed to fetch notifications", err);
    }
  };

  const handleMarkAllRead = async () => {
    try {
      await api.put("/notifications/read-all");
      setNotifications(prev => prev.map(n => ({ ...n, isRead: true })));
    } catch (err) {
      console.error(err);
    }
  };

  const handleLogout = async () => {
    await logout();
    navigate("/");
    setProfileDropdownOpen(false);
  };

  const unreadCount = notifications.filter(n => !n.isRead).length;

  const getDashboardRoute = () => {
    if (!user) return "/dashboard";
    if (user.role === "admin") return "/admin";
    if (user.role === "department") return "/dept";
    if (user.role === "collector") return "/collector";
    return "/dashboard";
  };

  const isActive = (path: string) => location.pathname === path;

  return (
    <nav className="sticky top-0 z-50 bg-white/80 backdrop-blur-md border-b border-[#E5E7EB] transition-all" id="main-navbar">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16">
          {/* Logo */}
          <div className="flex items-center">
            <Link to="/" className="flex items-center gap-2 group">
              <div className="p-2 bg-[#2563EB] text-white rounded-xl shadow-md group-hover:scale-105 transition-transform">
                <ShieldAlert className="w-5 h-5" />
              </div>
              <span className="font-sans font-extrabold text-xl tracking-tight text-[#111827]">
                Civi<span className="text-[#2563EB]">Connect</span>
              </span>
            </Link>

            {/* Desktop Navigation */}
            <div className="hidden md:ml-8 md:flex md:space-x-1 lg:space-x-3">
              <Link 
                to="/" 
                className={`inline-flex items-center px-3 py-2 text-sm font-medium rounded-lg transition-colors ${isActive("/") ? "text-[#2563EB] bg-[#F0F9FF]" : "text-[#374151] hover:text-[#2563EB] hover:bg-[#FAFAF8]"}`}
              >
                Home
              </Link>
              <Link 
                to="/map" 
                className={`inline-flex items-center px-3 py-2 text-sm font-medium rounded-lg transition-colors ${isActive("/map") ? "text-[#2563EB] bg-[#F0F9FF]" : "text-[#374151] hover:text-[#2563EB] hover:bg-[#FAFAF8]"}`}
              >
                <MapPin className="w-4 h-4 mr-1" /> Live Map
              </Link>
              <Link 
                to="/community" 
                className={`inline-flex items-center px-3 py-2 text-sm font-medium rounded-lg transition-colors ${isActive("/community") ? "text-[#2563EB] bg-[#F0F9FF]" : "text-[#374151] hover:text-[#2563EB] hover:bg-[#FAFAF8]"}`}
              >
                <CheckSquare className="w-4 h-4 mr-1" /> Verify Issues
              </Link>
              <Link 
                to="/leaderboard" 
                className={`inline-flex items-center px-3 py-2 text-sm font-medium rounded-lg transition-colors ${isActive("/leaderboard") ? "text-[#2563EB] bg-[#F0F9FF]" : "text-[#374151] hover:text-[#2563EB] hover:bg-[#FAFAF8]"}`}
              >
                <Award className="w-4 h-4 mr-1" /> Leaderboard
              </Link>
            </div>
          </div>

          {/* Right Section */}
          <div className="flex items-center gap-3">
            {user ? (
              <>
                {/* Points Badge */}
                <div className="hidden sm:flex items-center gap-1.5 px-3 py-1 bg-[#F5F3FF] border border-[#F5F3FF] rounded-full text-[#7C3AED] font-semibold text-xs">
                  <Award className="w-4 h-4" />
                  <span>{user.points} pts</span>
                </div>

                {/* Notification Bell */}
                <div className="relative">
                  <button 
                    onClick={() => { setNotifDropdownOpen(!notifDropdownOpen); setProfileDropdownOpen(false); }}
                    className="p-2 text-[#374151] hover:text-[#2563EB] hover:bg-[#FAFAF8] rounded-xl transition-colors relative"
                    id="notif-bell-btn"
                  >
                    <Bell className="w-5 h-5" />
                    {unreadCount > 0 && (
                      <span className="absolute top-1.5 right-1.5 w-4 h-4 bg-[#E11D48] text-white text-[10px] font-bold rounded-full flex items-center justify-center animate-pulse">
                        {unreadCount}
                      </span>
                    )}
                  </button>

                  {/* Notification Dropdown */}
                  {notifDropdownOpen && (
                    <div className="absolute right-0 mt-2 w-80 bg-white rounded-2xl border border-[#E5E7EB] shadow-xl py-2 z-50 animate-in fade-in slide-in-from-top-3 duration-200">
                      <div className="px-4 py-2 border-b border-[#E5E7EB] flex justify-between items-center bg-[#FAFAF8] rounded-t-2xl">
                        <span className="font-semibold text-sm text-[#111827]">Notifications ({unreadCount})</span>
                        {unreadCount > 0 && (
                          <button onClick={handleMarkAllRead} className="text-xs text-[#2563EB] hover:underline font-medium">
                            Mark all read
                          </button>
                        )}
                      </div>
                      <div className="max-h-72 overflow-y-auto">
                        {notifications.length === 0 ? (
                          <div className="p-6 text-center text-[#6B7280] text-sm">No notifications yet.</div>
                        ) : (
                          notifications.slice(0, 5).map(n => (
                            <div 
                              key={n.id} 
                              onClick={() => {
                                setNotifDropdownOpen(false);
                                if (n.issueId) navigate(`/issues/${n.issueId}`);
                                else navigate("/notifications");
                              }}
                              className={`p-3 border-b border-[#E5E7EB] hover:bg-[#FAFAF8] cursor-pointer transition-colors ${!n.isRead ? "bg-[#F0F9FF]/40 border-l-4 border-l-[#2563EB]" : ""}`}
                            >
                              <div className="flex justify-between items-start">
                                <span className="font-medium text-xs text-[#111827]">{n.title}</span>
                                <span className="text-[10px] text-[#6B7280]">
                                  {new Date(n.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                </span>
                              </div>
                              <p className="text-xs text-[#374151] mt-1 line-clamp-2">{n.message}</p>
                            </div>
                          ))
                        )}
                      </div>
                      <div className="p-2 border-t border-[#E5E7EB] text-center bg-[#FAFAF8] rounded-b-2xl">
                        <Link 
                          to="/notifications" 
                          onClick={() => setNotifDropdownOpen(false)} 
                          className="text-xs text-[#2563EB] font-medium hover:underline block py-1"
                        >
                          View all notifications
                        </Link>
                      </div>
                    </div>
                  )}
                </div>

                {/* Profile Selector */}
                <div className="relative">
                  <button 
                    onClick={() => { setProfileDropdownOpen(!profileDropdownOpen); setNotifDropdownOpen(false); }}
                    className="flex items-center gap-2 p-1 rounded-full hover:bg-[#FAFAF8] transition-colors"
                    id="profile-dropdown-btn"
                  >
                    <img 
                      src={user.avatarUrl} 
                      alt={user.name} 
                      referrerPolicy="no-referrer"
                      className="w-8 h-8 rounded-full object-cover border border-[#E5E7EB]"
                    />
                    <span className="hidden md:block text-sm font-semibold text-[#111827]">{user.name.split(" ")[0]}</span>
                  </button>

                  {/* Profile Dropdown */}
                  {profileDropdownOpen && (
                    <div className="absolute right-0 mt-2 w-56 bg-white rounded-2xl border border-[#E5E7EB] shadow-xl py-2 z-50 animate-in fade-in slide-in-from-top-3 duration-200">
                      <div className="px-4 py-2 border-b border-[#E5E7EB] bg-[#FAFAF8] rounded-t-2xl">
                        <p className="text-xs font-semibold uppercase tracking-wider text-[#6B7280]">{user.role}</p>
                        <p className="text-sm font-bold text-[#111827] truncate">{user.name}</p>
                        <p className="text-xs text-[#6B7280] truncate">{user.email}</p>
                      </div>
                      <div className="py-1">
                        <Link 
                          to={getDashboardRoute()} 
                          onClick={() => setProfileDropdownOpen(false)} 
                          className="flex items-center gap-2 px-4 py-2.5 text-sm text-[#374151] hover:bg-[#FAFAF8] hover:text-[#2563EB] transition-colors"
                        >
                          <LayoutDashboard className="w-4 h-4" /> Dashboard
                        </Link>
                        <Link 
                          to={`/profile/${user.id}`} 
                          onClick={() => setProfileDropdownOpen(false)} 
                          className="flex items-center gap-2 px-4 py-2.5 text-sm text-[#374151] hover:bg-[#FAFAF8] hover:text-[#2563EB] transition-colors"
                        >
                          <UserIcon className="w-4 h-4" /> My Profile
                        </Link>
                        <Link 
                          to="/settings" 
                          onClick={() => setProfileDropdownOpen(false)} 
                          className="flex items-center gap-2 px-4 py-2.5 text-sm text-[#374151] hover:bg-[#FAFAF8] hover:text-[#2563EB] transition-colors"
                        >
                          <SettingsIcon className="w-4 h-4" /> Settings
                        </Link>
                      </div>
                      <div className="border-t border-[#E5E7EB] pt-1">
                        <button 
                          onClick={handleLogout} 
                          className="flex w-full items-center gap-2 px-4 py-2.5 text-sm text-[#E11D48] hover:bg-[#FFF1F2] transition-colors"
                        >
                          <LogOut className="w-4 h-4" /> Sign Out
                        </button>
                      </div>
                    </div>
                  )}
                </div>

                {/* Report Action CTA */}
                <Link 
                  to="/report" 
                  className="hidden sm:flex items-center gap-2 px-4 py-2.5 bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-sm font-semibold rounded-lg shadow-sm transition-transform active:scale-[0.97]"
                >
                  <PlusCircle className="w-4 h-4" /> Report Issue
                </Link>
              </>
            ) : (
              <div className="flex items-center gap-2">
                <Link 
                  to="/auth/login" 
                  className="px-4 py-2.5 text-sm font-semibold text-[#2563EB] hover:bg-[#F0F9FF] rounded-lg transition-colors"
                >
                  Sign In
                </Link>
                <Link 
                  to="/auth/register" 
                  className="px-4 py-2.5 bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-sm font-semibold rounded-lg shadow-sm transition-transform active:scale-[0.97]"
                >
                  Get Started
                </Link>
              </div>
            )}

            {/* Mobile Menu Trigger */}
            <button 
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="md:hidden p-2 text-[#374151] hover:text-[#2563EB] hover:bg-[#FAFAF8] rounded-lg"
              id="mobile-menu-btn"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Drawer Menu */}
      {mobileMenuOpen && (
        <div className="md:hidden bg-white border-b border-[#E5E7EB] px-4 py-3 space-y-2 animate-in fade-in duration-150">
          <Link 
            to="/" 
            onClick={() => setMobileMenuOpen(false)}
            className={`block px-3 py-2.5 rounded-lg text-base font-medium ${isActive("/") ? "bg-[#F0F9FF] text-[#2563EB]" : "text-[#374151] hover:bg-[#FAFAF8]"}`}
          >
            Home
          </Link>
          <Link 
            to="/map" 
            onClick={() => setMobileMenuOpen(false)}
            className={`block px-3 py-2.5 rounded-lg text-base font-medium ${isActive("/map") ? "bg-[#F0F9FF] text-[#2563EB]" : "text-[#374151] hover:bg-[#FAFAF8]"}`}
          >
            Live Map
          </Link>
          <Link 
            to="/community" 
            onClick={() => setMobileMenuOpen(false)}
            className={`block px-3 py-2.5 rounded-lg text-base font-medium ${isActive("/community") ? "bg-[#F0F9FF] text-[#2563EB]" : "text-[#374151] hover:bg-[#FAFAF8]"}`}
          >
            Verify Issues
          </Link>
          <Link 
            to="/leaderboard" 
            onClick={() => setMobileMenuOpen(false)}
            className={`block px-3 py-2.5 rounded-lg text-base font-medium ${isActive("/leaderboard") ? "bg-[#F0F9FF] text-[#2563EB]" : "text-[#374151] hover:bg-[#FAFAF8]"}`}
          >
            Leaderboard
          </Link>
          {user && (
            <>
              <Link 
                to="/report" 
                onClick={() => setMobileMenuOpen(false)}
                className="block px-3 py-2.5 rounded-lg text-base font-semibold bg-[#2563EB] text-white text-center shadow-sm"
              >
                Report New Issue
              </Link>
              <button 
                onClick={() => { setMobileMenuOpen(false); handleLogout(); }}
                className="block w-full text-left px-3 py-2.5 rounded-lg text-base font-medium text-[#E11D48] hover:bg-[#FFF1F2]"
              >
                Sign Out
              </button>
            </>
          )}
        </div>
      )}
    </nav>
  );
};
