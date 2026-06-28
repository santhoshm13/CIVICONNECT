import React, { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";
import { useToast } from "../contexts/ToastContext";
import { Layout } from "../components/Layout";
import { api } from "../utils/api";
import { Notification } from "../types";
import { 
  Bell, 
  CheckCircle, 
  Trash2, 
  Clock, 
  MapPin, 
  ShieldAlert, 
  BellRing,
  ArrowRight
} from "lucide-react";

export const NotificationsPage: React.FC = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const toast = useToast();

  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [activeTab, setActiveTab] = useState<"all" | "unread">("all");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) {
      navigate("/auth/login");
      return;
    }
    loadNotifications();
  }, [user]);

  const loadNotifications = async () => {
    try {
      setLoading(true);
      const data = await api.get<Notification[]>("/notifications");
      setNotifications(data);
    } catch (err) {
      console.error("Failed to load notifications", err);
    } finally {
      setLoading(false);
    }
  };

  const handleMarkAllRead = async () => {
    try {
      await api.put("/notifications/read", {});
      setNotifications(prev => prev.map(n => ({ ...n, read: true })));
      toast.success("All notifications marked as read.");
    } catch (err) {
      console.error(err);
    }
  };

  const handleClearAll = async () => {
    try {
      await api.delete("/notifications");
      setNotifications([]);
      toast.success("All notifications cleared.");
    } catch (err) {
      console.error(err);
    }
  };

  const handleMarkItemRead = async (id: string) => {
    try {
      await api.put(`/notifications/${id}/read`, {});
      setNotifications(prev => prev.map(n => n.id === id ? { ...n, read: true } : n));
    } catch (err) {
      console.error(err);
    }
  };

  // Filter client-side
  const getFiltered = () => {
    if (activeTab === "unread") {
      return notifications.filter(n => !n.read);
    }
    return notifications;
  };

  const filtered = getFiltered();
  const unreadCount = notifications.filter(n => !n.read).length;

  return (
    <Layout>
      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-10 space-y-8" id="notifications-ledger">
        
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <h1 className="font-sans font-extrabold text-2xl text-[#111827] flex items-center gap-2">
              <BellRing className="w-6 h-6 text-[#2563EB]" /> Live Notifications
            </h1>
            <p className="text-sm text-[#6B7280]">
              You have <span className="text-[#2563EB] font-bold">{unreadCount} unread alerts</span> on your civic dashboard.
            </p>
          </div>

          <div className="flex gap-2">
            <button 
              onClick={handleMarkAllRead}
              className="px-3.5 py-2 bg-white hover:bg-[#FAFAF8] text-xs font-bold uppercase rounded-lg border border-[#E5E7EB] text-[#374151]"
            >
              Mark all read
            </button>
            <button 
              onClick={handleClearAll}
              className="p-2 bg-[#FFF1F2] hover:bg-rose-100 text-rose-600 rounded-lg border border-rose-100 transition-colors"
              title="Clear all permanent logs"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Filters and List */}
        <div className="bg-white border border-[#E5E7EB] rounded-3xl overflow-hidden shadow-sm">
          
          <div className="flex border-b border-[#E5E7EB] bg-[#FAFAF8] p-1 gap-1">
            <button
              onClick={() => setActiveTab("all")}
              className={`flex-grow py-2.5 text-xs font-extrabold uppercase rounded-lg ${
                activeTab === "all" ? "bg-white text-[#2563EB] shadow-xs border border-[#E5E7EB]" : "text-[#6B7280]"
              }`}
            >
              All Alerts ({notifications.length})
            </button>
            <button
              onClick={() => setActiveTab("unread")}
              className={`flex-grow py-2.5 text-xs font-extrabold uppercase rounded-lg ${
                activeTab === "unread" ? "bg-white text-[#2563EB] shadow-xs border border-[#E5E7EB]" : "text-[#6B7280]"
              }`}
            >
              Unread Updates ({unreadCount})
            </button>
          </div>

          {loading ? (
            <div className="p-12 text-center animate-pulse space-y-4">
              <div className="h-10 bg-gray-100 rounded-lg w-full" />
              <div className="h-10 bg-gray-100 rounded-lg w-full" />
            </div>
          ) : filtered.length === 0 ? (
            <div className="p-16 text-center text-[#6B7280] space-y-3">
              <Bell className="w-10 h-10 text-[#9CA3AF] mx-auto opacity-50" />
              <h3 className="font-bold text-sm text-[#111827]">Inbox completely clear!</h3>
              <p className="text-xs">No active updates or reports alerts in this view.</p>
            </div>
          ) : (
            <div className="divide-y divide-[#E5E7EB]">
              {filtered.map(notif => {
                const isUnread = !notif.read;

                return (
                  <div 
                    key={notif.id}
                    onClick={() => handleMarkItemRead(notif.id)}
                    className={`p-5 transition-colors cursor-pointer flex gap-4 items-start ${
                      isUnread ? "bg-[#F0F9FF]/40 hover:bg-[#F0F9FF]/60" : "hover:bg-[#FAFAF8]"
                    }`}
                  >
                    {/* Circle icon type */}
                    <div className={`p-2.5 rounded-full ${
                      notif.title.includes("Resolved") ? "bg-[#ECFDF5] text-[#059669]" :
                      notif.title.includes("Dispatched") ? "bg-[#FFFBEB] text-[#D97706]" :
                      "bg-[#F0F9FF] text-[#2563EB]"
                    }`}>
                      <Bell className="w-4.5 h-4.5" />
                    </div>

                    <div className="flex-grow space-y-1">
                      <div className="flex justify-between items-start gap-4">
                        <h4 className="font-extrabold text-sm text-[#111827] flex items-center gap-2">
                          {notif.title}
                          {isUnread && (
                            <span className="w-2 h-2 bg-[#2563EB] rounded-full inline-block animate-pulse" />
                          )}
                        </h4>
                        <span className="text-[10px] font-mono text-[#9CA3AF] flex items-center gap-1">
                          <Clock className="w-3 h-3" /> {new Date(notif.createdAt).toLocaleDateString()}
                        </span>
                      </div>
                      
                      <p className="text-xs text-[#374151] leading-relaxed">{notif.message}</p>

                      {/* Associated issue redirect link if exists */}
                      {notif.issueId && (
                        <div className="pt-2">
                          <Link 
                            to={`/issues/${notif.issueId}`}
                            className="text-[11px] text-[#2563EB] hover:underline font-bold inline-flex items-center gap-0.5"
                          >
                            Examine Incident Case <ArrowRight className="w-3.5 h-3.5" />
                          </Link>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}

        </div>

      </div>
    </Layout>
  );
};
