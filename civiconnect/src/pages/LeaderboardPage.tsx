import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";
import { Layout } from "../components/Layout";
import { api } from "../utils/api";
import { 
  Trophy, 
  Award, 
  Sparkles, 
  CheckCircle, 
  TrendingUp, 
  HelpCircle,
  Clock,
  User as UserIcon,
  Crown,
  Medal
} from "lucide-react";

export const LeaderboardPage: React.FC = () => {
  const { user } = useAuth();
  
  const [leaderboard, setLeaderboard] = useState<any[]>([]);
  const [period, setPeriod] = useState<"weekly" | "monthly" | "allTime">("monthly");
  const [city, setCity] = useState("San Francisco");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadLeaderboard();
  }, [period, city]);

  const loadLeaderboard = async () => {
    try {
      setLoading(true);
      const data = await api.get<any[]>(`/leaderboard?city=${city}&period=${period}`);
      setLeaderboard(data);
    } catch (err) {
      console.error("Failed to load leaderboard", err);
    } finally {
      setLoading(false);
    }
  };

  const getRankDecoration = (rank: number) => {
    switch (rank) {
      case 1:
        return {
          icon: <Crown className="w-5 h-5 text-amber-500 fill-current animate-bounce" />,
          bgColor: "bg-amber-50 border-amber-200",
          textColor: "text-amber-800"
        };
      case 2:
        return {
          icon: <Medal className="w-5 h-5 text-gray-400 fill-current" />,
          bgColor: "bg-slate-50 border-slate-200",
          textColor: "text-slate-800"
        };
      case 3:
        return {
          icon: <Medal className="w-5 h-5 text-amber-700 fill-current" />,
          bgColor: "bg-amber-50/50 border-amber-100",
          textColor: "text-amber-900"
        };
      default:
        return {
          icon: <span className="font-mono text-xs font-bold text-[#6B7280]">#{rank}</span>,
          bgColor: "bg-white border-[#E5E7EB]",
          textColor: "text-[#374151]"
        };
    }
  };

  return (
    <Layout>
      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-10 space-y-8" id="leaderboard-ledger">
        
        {/* Banner/Header */}
        <div className="relative bg-gradient-to-br from-[#2563EB] to-[#1D4ED8] p-8 sm:p-10 rounded-3xl text-white overflow-hidden shadow-md">
          <div className="absolute top-0 right-0 w-96 h-96 bg-white/10 rounded-full blur-3xl -mr-20 -mt-20" />
          <div className="absolute bottom-0 left-0 w-80 h-80 bg-white/5 rounded-full blur-2xl -ml-20 -mb-20" />

          <div className="max-w-2xl space-y-4 relative z-10">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-white/20 rounded-full text-xs font-semibold uppercase tracking-wider">
              <Trophy className="w-3.5 h-3.5 text-amber-300 fill-current" /> Civic Honor Roll
            </div>
            <h1 className="font-sans font-extrabold text-3xl sm:text-4xl leading-tight">
              Honoring Community Champions
            </h1>
            <p className="text-blue-100 text-sm leading-relaxed">
              Accumulate points by reporting physical municipal hazards, verifying fellow neighborhood complaints, and providing helpful progress reviews. Climb levels to win exclusive city awards.
            </p>
          </div>
        </div>

        {/* Quick Filters */}
        <div className="bg-white border border-[#E5E7EB] rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          {/* Time period filters */}
          <div className="flex gap-1.5 bg-[#FAFAF8] p-1 border rounded-lg">
            {(["weekly", "monthly", "allTime"] as const).map(p => (
              <button
                key={p}
                onClick={() => setPeriod(p)}
                className={`px-4 py-1.5 text-xs font-extrabold uppercase rounded-md transition-all ${
                  period === p 
                    ? "bg-[#2563EB] text-white shadow-sm"
                    : "text-[#6B7280] hover:text-[#111827]"
                }`}
              >
                {p === "weekly" ? "Weekly" : p === "monthly" ? "Monthly" : "All Time"}
              </button>
            ))}
          </div>

          {/* City Selector */}
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold text-[#6B7280] uppercase">Municipal District:</span>
            <select
              value={city}
              onChange={(e) => setCity(e.target.value)}
              className="px-3 py-1.5 bg-white border border-[#E5E7EB] rounded-lg text-xs font-bold focus:outline-none focus:border-[#2563EB]"
            >
              <option value="San Francisco">San Francisco</option>
              <option value="San Jose">San Jose</option>
              <option value="Oakland">Oakland</option>
            </select>
          </div>
        </div>

        {/* Leaderboard Table Grid */}
        <div className="bg-white border border-[#E5E7EB] rounded-3xl overflow-hidden shadow-sm">
          
          {loading ? (
            <div className="p-12 text-center animate-pulse space-y-4">
              <div className="h-10 bg-gray-100 rounded-lg w-full" />
              <div className="h-10 bg-gray-100 rounded-lg w-full" />
              <div className="h-10 bg-gray-100 rounded-lg w-full" />
            </div>
          ) : leaderboard.length === 0 ? (
            <div className="p-12 text-center text-[#6B7280]">
              No active contributors logged for this time bracket.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="bg-[#FAFAF8] border-b border-[#E5E7EB] text-[#6B7280] font-extrabold uppercase tracking-wider text-[10px]">
                    <th className="py-4 px-6 text-center w-20">Rank</th>
                    <th className="py-4 px-6">Citizen Name</th>
                    <th className="py-4 px-6">Verification Level</th>
                    <th className="py-4 px-6 text-center">Reports Logged</th>
                    <th className="py-4 px-6 text-right pr-8">Total Honor Points</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F3F4F6]">
                  {leaderboard.map((item) => {
                    const deco = getRankDecoration(item.rank);
                    const isCurrentUser = user && item.id === user.id;

                    return (
                      <tr 
                        key={item.id} 
                        className={`transition-colors ${isCurrentUser ? "bg-[#F0F9FF] hover:bg-[#F0F9FF]/80" : "hover:bg-[#FAFAF8]"}`}
                      >
                        {/* Rank Badge */}
                        <td className="py-4 px-6 text-center">
                          <div className={`w-8 h-8 mx-auto rounded-full border flex items-center justify-center shadow-xs ${deco.bgColor} ${deco.textColor}`}>
                            {deco.icon}
                          </div>
                        </td>

                        {/* Citizen details */}
                        <td className="py-4 px-6">
                          <div className="flex items-center gap-3">
                            <img 
                              src={item.avatarUrl || "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&auto=format&fit=crop&q=80"} 
                              alt={item.name} 
                              className="w-8 h-8 rounded-full border object-cover"
                            />
                            <div>
                              <p className="font-extrabold text-sm text-[#111827] flex items-center gap-1.5">
                                {item.name}
                                {isCurrentUser && (
                                  <span className="px-1.5 py-0.5 bg-[#2563EB] text-white text-[8px] font-extrabold rounded-md uppercase">
                                    Me
                                  </span>
                                )}
                              </p>
                              <p className="text-[10px] text-[#6B7280]">Active Resident</p>
                            </div>
                          </div>
                        </td>

                        {/* Verification Level */}
                        <td className="py-4 px-6">
                          <div className="flex items-center gap-1.5">
                            <span className="px-2.5 py-1 bg-[#F5F3FF] text-[#7C3AED] font-extrabold text-[10px] uppercase rounded-full">
                              Lvl {item.level || Math.floor(item.points / 150) + 1}
                            </span>
                            <span className="text-[10px] text-[#6B7280] font-medium">Civic Guard</span>
                          </div>
                        </td>

                        {/* Reports Count */}
                        <td className="py-4 px-6 text-center font-mono font-bold text-[#374151]">
                          {item.reportsCount || Math.floor(item.points / 100) + 1}
                        </td>

                        {/* Total Points */}
                        <td className="py-4 px-6 text-right pr-8">
                          <span className="font-mono font-extrabold text-[#7C3AED] bg-[#F5F3FF] px-3 py-1 rounded-full text-xs">
                            {item.points} pts
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}

        </div>

        {/* How point structures work */}
        <div className="bg-white border border-[#E5E7EB] rounded-3xl p-6 sm:p-8 space-y-6">
          <div className="flex gap-3 items-center">
            <Trophy className="w-6 h-6 text-[#7C3AED]" />
            <h3 className="font-sans font-extrabold text-[#111827] text-lg">Platform Gamification Multipliers</h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            <div className="p-4 border rounded-2xl bg-[#FAFAF8] space-y-2">
              <span className="px-2.5 py-1 bg-blue-100 text-[#2563EB] text-[9px] font-extrabold uppercase rounded-full">Reporting</span>
              <h4 className="font-extrabold text-sm text-[#111827]">+50 Honor Points</h4>
              <p className="text-xs text-[#6B7280] leading-relaxed">
                Awarded automatically when you log a validated local street hazard with real photo evidence and pins.
              </p>
            </div>

            <div className="p-4 border rounded-2xl bg-[#FAFAF8] space-y-2">
              <span className="px-2.5 py-1 bg-violet-100 text-[#7C3AED] text-[9px] font-extrabold uppercase rounded-full">Cross-Examination</span>
              <h4 className="font-extrabold text-sm text-[#111827]">+20 Honor Points</h4>
              <p className="text-xs text-[#6B7280] leading-relaxed">
                Earned when you physically cross-examine pending neighbor issues and click verify on site.
              </p>
            </div>

            <div className="p-4 border rounded-2xl bg-[#FAFAF8] space-y-2">
              <span className="px-2.5 py-1 bg-emerald-100 text-[#059669] text-[9px] font-extrabold uppercase rounded-full">Community Boost</span>
              <h4 className="font-extrabold text-sm text-[#111827]">+10 Honor Points</h4>
              <p className="text-xs text-[#6B7280] leading-relaxed">
                Awarded for upvoting active reports to highlight high density safety concerns across SF.
              </p>
            </div>
          </div>
        </div>

      </div>
    </Layout>
  );
};
