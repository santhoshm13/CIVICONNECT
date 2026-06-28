import React, { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";
import { Layout } from "../components/Layout";
import { api } from "../utils/api";
import { Issue, Notification } from "../types";
import { 
  FileText, 
  CheckCircle, 
  Award, 
  Trophy, 
  PlusCircle, 
  Map, 
  List, 
  ArrowUp, 
  MessageSquare,
  MapPin,
  Clock,
  Sparkles,
  ChevronRight,
  User as UserIcon,
  Bell,
  Activity
} from "lucide-react";
import { MapContainer, TileLayer, Marker } from "react-leaflet";
import L from "leaflet";

const defaultCenter = { lat: 20.5937, lng: 78.9629 };

const createCustomMarker = (category: string) => {
  const colors: Record<string, string> = {
    Roads: '#F97316',
    Water: '#0EA5E9',
    Electricity: '#EAB308',
    Sanitation: '#22C55E',
    PublicSafety: '#EF4444',
    Parks: '#84CC16',
    Transport: '#8B5CF6',
    Other: '#6B7280'
  };
  return L.divIcon({
    className: 'custom-marker',
    html: `<div style="
      background: ${colors[category] || '#6B7280'};
      width: 16px;
      height: 16px;
      border-radius: 50% 50% 50% 0;
      transform: rotate(-45deg);
      border: 1.5px solid white;
      box-shadow: 0 1px 4px rgba(0,0,0,0.3);
    "></div>`,
    iconSize: [16, 16],
    iconAnchor: [8, 16],
    popupAnchor: [0, -16]
  });
};

export const CitizenDashboard: React.FC = () => {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [issues, setIssues] = useState<Issue[]>([]);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [leaderboard, setLeaderboard] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) {
      navigate("/auth/login");
      return;
    }
    loadData();
  }, [user]);

  const loadData = async () => {
    try {
      setLoading(true);
      const [issuesData, notifsData, leaderboardData] = await Promise.all([
        api.get<Issue[]>("/issues"),
        api.get<Notification[]>("/notifications"),
        api.get<any[]>("/leaderboard?city=San Francisco"),
      ]);

      setIssues(issuesData);
      setNotifications(notifsData);
      setLeaderboard(leaderboardData.slice(0, 5)); // top 5 contributors
    } catch (err) {
      console.error("Failed to load dashboard data", err);
    } finally {
      setLoading(false);
    }
  };

  const handleVote = async (issueId: string) => {
    try {
      const updated = await api.post<Issue>(`/issues/${issueId}/vote`);
      setIssues(prev => prev.map(i => i.id === issueId ? updated : i));
    } catch (err) {
      console.error("Failed to vote", err);
    }
  };

  if (loading) {
    return (
      <Layout>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8 animate-pulse">
          <div className="h-12 bg-white border rounded-xl w-1/3" />
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="h-28 bg-white border rounded-2xl" />
            ))}
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            <div className="lg:col-span-8 h-96 bg-white border rounded-2xl" />
            <div className="lg:col-span-4 h-96 bg-white border rounded-2xl" />
          </div>
        </div>
      </Layout>
    );
  }

  // Derived stats
  const myReportsCount = issues.filter(i => i.reportedBy === user?.id).length;
  const myResolvedCount = issues.filter(i => i.reportedBy === user?.id && i.status === "Resolved").length;
  const rankOnLeaderboard = leaderboard.findIndex(u => u.id === user?.id) + 1 || "Top 10";

  return (
    <Layout>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8" id="citizen-dashboard">
        
        {/* Dashboard Header */}
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div>
            <h1 className="font-sans font-extrabold text-3xl text-[#111827] tracking-tight">
              Welcome back, <span className="text-[#2563EB]">{user?.name}</span>
            </h1>
            <p className="text-sm text-[#6B7280]">
              Track your civic contributions and watch community updates in real-time.
            </p>
          </div>
          <Link 
            to="/report" 
            className="flex items-center gap-2 px-5 py-3 bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-sm font-bold rounded-lg shadow-md transition-transform active:scale-[0.97]"
          >
            <PlusCircle className="w-4 h-4" /> Report New Issue
          </Link>
        </div>

        {/* Stats Row */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {/* Card 1: My Reports */}
          <div className="bg-white border border-[#E5E7EB] rounded-2xl p-5 shadow-sm border-l-4 border-l-[#2563EB] hover:-translate-y-1 transition-transform duration-200">
            <div className="flex justify-between items-start">
              <div>
                <p className="text-xs font-semibold text-[#6B7280] uppercase tracking-wider">My Reports</p>
                <p className="text-2xl font-extrabold text-[#111827] mt-1 font-mono">{myReportsCount}</p>
              </div>
              <div className="p-3 bg-[#F0F9FF] text-[#2563EB] rounded-xl">
                <FileText className="w-5 h-5" />
              </div>
            </div>
            <div className="mt-3 flex items-center gap-1.5 text-xs text-[#6B7280]">
              <span className="font-bold text-[#2563EB]">Active reports</span> pending community action.
            </div>
          </div>

          {/* Card 2: Resolved Issues */}
          <div className="bg-white border border-[#E5E7EB] rounded-2xl p-5 shadow-sm border-l-4 border-l-[#059669] hover:-translate-y-1 transition-transform duration-200">
            <div className="flex justify-between items-start">
              <div>
                <p className="text-xs font-semibold text-[#6B7280] uppercase tracking-wider">Resolved Issues</p>
                <p className="text-2xl font-extrabold text-[#111827] mt-1 font-mono">{myResolvedCount}</p>
              </div>
              <div className="p-3 bg-[#ECFDF5] text-[#059669] rounded-xl">
                <CheckCircle className="w-5 h-5" />
              </div>
            </div>
            <div className="mt-3 flex items-center gap-1.5 text-xs text-[#6B7280]">
              <span className="font-bold text-[#059669]">100% resolution</span> rate this month.
            </div>
          </div>

          {/* Card 3: Community Points */}
          <div className="bg-white border border-[#E5E7EB] rounded-2xl p-5 shadow-sm border-l-4 border-l-[#7C3AED] hover:-translate-y-1 transition-transform duration-200">
            <div className="flex justify-between items-start">
              <div>
                <p className="text-xs font-semibold text-[#6B7280] uppercase tracking-wider">Community Points</p>
                <p className="text-2xl font-extrabold text-[#111827] mt-1 font-mono">{user?.points}</p>
              </div>
              <div className="p-3 bg-[#F5F3FF] text-[#7C3AED] rounded-xl">
                <Award className="w-5 h-5" />
              </div>
            </div>
            <div className="mt-3 flex items-center gap-1.5 text-xs text-[#6B7280]">
              <span className="font-bold text-[#7C3AED]">+40 points</span> awarded for verification feedback.
            </div>
          </div>

          {/* Card 4: Leaderboard Rank */}
          <div className="bg-white border border-[#E5E7EB] rounded-2xl p-5 shadow-sm border-l-4 border-l-[#D97706] hover:-translate-y-1 transition-transform duration-200">
            <div className="flex justify-between items-start">
              <div>
                <p className="text-xs font-semibold text-[#6B7280] uppercase tracking-wider">Leaderboard Rank</p>
                <p className="text-2xl font-extrabold text-[#111827] mt-1 font-mono">
                  {typeof rankOnLeaderboard === "number" ? `#${rankOnLeaderboard}` : rankOnLeaderboard}
                </p>
              </div>
              <div className="p-3 bg-[#FFFBEB] text-[#D97706] rounded-xl">
                <Trophy className="w-5 h-5" />
              </div>
            </div>
            <div className="mt-3 flex items-center gap-1.5 text-xs text-[#6B7280]">
              Top <span className="font-bold text-[#D97706]">5% contributor</span> in San Francisco.
            </div>
          </div>
        </div>

        {/* Quick Action Buttons */}
        <div className="bg-white border border-[#E5E7EB] rounded-2xl p-4 flex flex-wrap gap-3 items-center">
          <span className="text-xs font-extrabold uppercase tracking-wider text-[#6B7280] mr-2">Quick Actions:</span>
          <Link 
            to="/report"
            className="flex items-center gap-1.5 px-4 py-2 bg-[#F0F9FF] text-[#2563EB] rounded-lg text-xs font-bold hover:bg-[#2563EB] hover:text-white transition-all"
          >
            <PlusCircle className="w-4 h-4" /> Report New Issue
          </Link>
          <Link 
            to="/map"
            className="flex items-center gap-1.5 px-4 py-2 bg-[#ECFDF5] text-[#059669] rounded-lg text-xs font-bold hover:bg-[#059669] hover:text-white transition-all"
          >
            <Map className="w-4 h-4" /> Community Map
          </Link>
          <Link 
            to="/leaderboard"
            className="flex items-center gap-1.5 px-4 py-2 bg-[#F5F3FF] text-[#7C3AED] rounded-lg text-xs font-bold hover:bg-[#7C3AED] hover:text-white transition-all"
          >
            <Trophy className="w-4 h-4" /> View Leaderboard
          </Link>
          <Link 
            to="/community"
            className="flex items-center gap-1.5 px-4 py-2 bg-amber-50 text-[#D97706] rounded-lg text-xs font-bold hover:bg-[#D97706] hover:text-white transition-all"
          >
            <List className="w-4 h-4" /> Verify Pending Hazards
          </Link>
        </div>

        {/* Split Layout: Issues Grid and Sidebar */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          
          {/* Recent Issues Feed (Left 8 Columns) */}
          <div className="lg:col-span-8 space-y-6">
            <div className="flex justify-between items-center">
              <h2 className="font-sans font-bold text-xl text-[#111827]">Active Civic Feed</h2>
              <Link to="/map" className="text-xs text-[#2563EB] hover:underline font-bold inline-flex items-center gap-0.5">
                View all reports <ChevronRight className="w-4 h-4" />
              </Link>
            </div>

            {issues.length === 0 ? (
              <div className="bg-white border rounded-2xl p-12 text-center text-[#6B7280] space-y-4">
                <FileText className="w-12 h-12 mx-auto text-[#9CA3AF] opacity-60" />
                <h3 className="font-bold text-lg text-[#111827]">No active issues yet</h3>
                <p className="text-sm">Be the first to report a local civic concern in San Francisco!</p>
                <Link to="/report" className="px-5 py-2.5 bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs font-bold uppercase tracking-wider rounded-lg inline-block">
                  Create Report
                </Link>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {issues.slice(0, 4).map(issue => {
                  const hasVoted = issue.votes.includes(user?.id || "");
                  const statusColors = {
                    Reported: "bg-blue-50 text-[#2563EB] border-blue-100",
                    Verified: "bg-[#F5F3FF] text-[#7C3AED] border-violet-100",
                    InProgress: "bg-[#FFFBEB] text-[#D97706] border-amber-100",
                    Resolved: "bg-[#ECFDF5] text-[#059669] border-emerald-100",
                    Rejected: "bg-[#FFF1F2] text-[#E11D48] border-rose-100"
                  };

                  return (
                    <div 
                      key={issue.id} 
                      className="bg-white border border-[#E5E7EB] rounded-2xl shadow-sm hover:shadow-md transition-shadow flex flex-col overflow-hidden relative group"
                    >
                      {/* Left border accent matching priority */}
                      <div className={`absolute left-0 top-0 bottom-0 w-1 ${
                        issue.priority === "Critical" ? "bg-[#E11D48]" :
                        issue.priority === "High" ? "bg-[#D97706]" : "bg-[#2563EB]"
                      }`} />

                      {/* Issue Thumbnail */}
                      <div className="h-44 bg-[#FAFAF8] overflow-hidden relative">
                        <img 
                          src={issue.images[0] || "https://images.unsplash.com/photo-1515162305285-0293e4767cc2?w=500&auto=format&fit=crop&q=80"} 
                          alt={issue.title} 
                          className="w-full h-full object-cover group-hover:scale-103 transition-transform duration-300"
                        />
                        <div className="absolute top-3 right-3 flex gap-1.5">
                          <span className="px-2 py-0.5 bg-black/60 backdrop-blur text-white text-[10px] font-bold rounded-lg uppercase">
                            {issue.priority}
                          </span>
                        </div>
                      </div>

                      {/* Card Content */}
                      <div className="p-5 flex-grow space-y-3 flex flex-col justify-between">
                        <div className="space-y-1.5">
                          <div className="flex justify-between items-center gap-2 flex-wrap">
                            <span className="text-[10px] font-bold uppercase tracking-wider text-[#6B7280]">
                              {issue.category}
                            </span>
                            <span className={`px-2.5 py-0.5 text-[10px] font-extrabold uppercase rounded-full border ${statusColors[issue.status]}`}>
                              {issue.status}
                            </span>
                          </div>
                          <Link to={`/issues/${issue.id}`} className="block">
                            <h3 className="font-bold text-sm text-[#111827] hover:text-[#2563EB] line-clamp-1 transition-colors">
                              {issue.title}
                            </h3>
                          </Link>
                          <p className="text-xs text-[#374151] line-clamp-2 leading-relaxed">
                            {issue.description}
                          </p>
                        </div>

                        <div className="space-y-2.5 pt-3 border-t border-[#E5E7EB]">
                          <div className="flex items-center gap-1.5 text-xs text-[#6B7280]">
                            <MapPin className="w-3.5 h-3.5 flex-shrink-0 text-[#2563EB]" />
                            <span className="truncate">{issue.location}</span>
                          </div>

                          <div className="flex items-center justify-between">
                            <span className="text-[10px] font-mono text-[#9CA3AF] inline-flex items-center gap-1">
                              <Clock className="w-3 h-3" /> {new Date(issue.createdAt).toLocaleDateString()}
                            </span>
                            
                            {/* Vote Buttons */}
                            <div className="flex items-center gap-2">
                              <button 
                                onClick={() => handleVote(issue.id)}
                                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-bold transition-all ${
                                  hasVoted 
                                    ? "bg-[#2563EB] text-white border-[#2563EB]" 
                                    : "bg-white text-[#2563EB] border-[#2563EB] hover:bg-[#F0F9FF]"
                                }`}
                              >
                                <ArrowUp className="w-3.5 h-3.5" />
                                <span>{issue.votes.length}</span>
                              </button>
                              <Link 
                                to={`/issues/${issue.id}`}
                                className="p-2 bg-white hover:bg-[#FAFAF8] border border-[#E5E7EB] rounded-lg text-[#6B7280]"
                              >
                                <MessageSquare className="w-3.5 h-3.5" />
                              </Link>
                            </div>
                          </div>
                        </div>

                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Right Sidebar Widget Stack (4 Columns) */}
          <div className="lg:col-span-4 space-y-6">
            
            {/* Live Mini Map Widget */}
            <div className="bg-white border border-[#E5E7EB] rounded-2xl p-5 shadow-sm space-y-4">
              <h3 className="font-sans font-bold text-sm text-[#111827] uppercase tracking-wider">India Active Issues Radar</h3>
              <div className="h-44 bg-gray-50 border border-gray-200 rounded-xl overflow-hidden relative shadow-inner z-10">
                <MapContainer
                  key={issues[0]?.id || 'default'}
                  center={[issues[0]?.coordinates.lat || defaultCenter.lat, issues[0]?.coordinates.lng || defaultCenter.lng]}
                  zoom={issues[0] ? 10 : 4}
                  style={{ width: "100%", height: "100%" }}
                  zoomControl={false}
                  attributionControl={false}
                >
                  <TileLayer
                    url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                  />
                  {issues.map((item) => (
                    <Marker 
                      key={item.id}
                      position={[item.coordinates.lat, item.coordinates.lng]}
                      title={item.title}
                      icon={createCustomMarker(item.category)}
                    />
                  ))}
                </MapContainer>
              </div>
              <Link 
                to="/map"
                className="w-full py-2.5 bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs font-bold uppercase tracking-wider rounded-lg shadow-sm inline-block text-center transition-transform active:scale-98"
              >
                Expand Live Map
              </Link>
            </div>

            {/* Mini Leaderboard Widget */}
            <div className="bg-white border border-[#E5E7EB] rounded-2xl p-5 shadow-sm space-y-4">
              <div className="flex justify-between items-center">
                <h3 className="font-sans font-bold text-sm text-[#111827] uppercase tracking-wider">Top Contributors</h3>
                <Link to="/leaderboard" className="text-xs text-[#2563EB] hover:underline font-bold">Full Leaderboard</Link>
              </div>
              <div className="space-y-3">
                {leaderboard.length === 0 ? (
                  <div className="text-xs text-center text-[#6B7280]">No data.</div>
                ) : (
                  leaderboard.map((u, idx) => (
                    <div key={u.id} className="flex items-center justify-between">
                      <div className="flex items-center gap-2.5">
                        <span className={`font-mono text-xs font-bold w-5 text-center ${idx === 0 ? "text-amber-500" : idx === 1 ? "text-gray-400" : "text-[#6B7280]"}`}>
                          #{u.rank}
                        </span>
                        <img src={u.avatarUrl} alt={u.name} className="w-7 h-7 rounded-full object-cover" />
                        <span className="text-xs font-bold text-[#111827] max-w-[120px] truncate">{u.name}</span>
                      </div>
                      <span className="text-xs font-mono font-bold text-[#7C3AED] bg-[#F5F3FF] px-2 py-0.5 rounded-full">
                        {u.points} pts
                      </span>
                    </div>
                  ))
                )}
              </div>
            </div>

            {/* Mini Activity Feed / Notification updates */}
            <div className="bg-white border border-[#E5E7EB] rounded-2xl p-5 shadow-sm space-y-4">
              <div className="flex justify-between items-center">
                <h3 className="font-sans font-bold text-sm text-[#111827] uppercase tracking-wider">Recent Activity</h3>
                <Link to="/notifications" className="text-xs text-[#2563EB] hover:underline font-bold">View All</Link>
              </div>
              <div className="space-y-4">
                {notifications.length === 0 ? (
                  <p className="text-xs text-[#6B7280] text-center">No updates.</p>
                ) : (
                  notifications.slice(0, 3).map(notif => (
                    <div key={notif.id} className="flex gap-2.5 items-start">
                      <div className="p-1.5 bg-[#F0F9FF] text-[#2563EB] rounded-lg flex-shrink-0">
                        <Bell className="w-3.5 h-3.5" />
                      </div>
                      <div className="space-y-0.5 text-xs">
                        <p className="font-bold text-[#111827]">{notif.title}</p>
                        <p className="text-[#374151] text-[11px] line-clamp-1">{notif.message}</p>
                        <p className="text-[9px] text-[#9CA3AF] font-mono">
                          {new Date(notif.createdAt).toLocaleDateString()}
                        </p>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>

          </div>

        </div>

      </div>
    </Layout>
  );
};
