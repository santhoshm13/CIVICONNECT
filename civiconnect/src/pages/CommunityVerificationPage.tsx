import React, { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";
import { useToast } from "../contexts/ToastContext";
import { Layout } from "../components/Layout";
import { api } from "../utils/api";
import { Issue } from "../types";
import { 
  ShieldCheck, 
  MapPin, 
  Clock, 
  ThumbsUp, 
  CheckCircle, 
  Filter, 
  HelpCircle,
  FileText,
  AlertCircle
} from "lucide-react";

export const CommunityVerificationPage: React.FC = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const toast = useToast();

  const [issues, setIssues] = useState<Issue[]>([]);
  const [activeTab, setActiveTab] = useState<"all" | "needs" | "verified" | "near">("needs");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadIssues();
  }, [activeTab]);

  const loadIssues = async () => {
    try {
      setLoading(true);
      const data = await api.get<Issue[]>("/issues");
      setIssues(data);
    } catch (err) {
      console.error("Failed to load issues", err);
    } finally {
      setLoading(false);
    }
  };

  const handleVote = async (issueId: string) => {
    try {
      const updated = await api.post<Issue>(`/issues/${issueId}/vote`);
      setIssues(prev => prev.map(i => i.id === issueId ? updated : i));
    } catch (err) {
      console.error(err);
    }
  };

  const handleVerify = async (issueId: string) => {
    try {
      const updated = await api.post<Issue>(`/issues/${issueId}/verify`);
      setIssues(prev => prev.map(i => i.id === issueId ? updated : i));
      toast.success("Verification logged! You received 20 points.");
    } catch (err: any) {
      toast.error(err.message || "Failed to log verification.");
    }
  };

  // Client-side filtering based on tabs
  const getFilteredIssues = () => {
    switch (activeTab) {
      case "needs":
        // Reported issues that have less than 3 verifications
        return issues.filter(i => i.status === "Reported" && i.verificationCount < 3);
      case "verified":
        // Issues that are verified or further
        return issues.filter(i => i.status !== "Reported" && i.status !== "Rejected");
      case "near":
        // Near me mock (first 2 issues in SF)
        return issues.slice(0, 2);
      case "all":
      default:
        return issues;
    }
  };

  const filtered = getFilteredIssues();

  return (
    <Layout>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8" id="community-verification">
        
        {/* Header */}
        <div className="space-y-3 max-w-3xl">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-[#F5F3FF] border border-violet-100 rounded-full text-[#7C3AED] text-xs font-bold uppercase">
            <ShieldCheck className="w-4 h-4" /> Community Ledger
          </div>
          <h1 className="font-sans font-extrabold text-3xl text-[#111827] tracking-tight">
            Citizen Verification Board
          </h1>
          <p className="text-sm text-[#6B7280]">
            Escalate local complaints to active municipal queues. Review details, cross-examine physical proof, and verify reports. 3 validations are required to prioritize an issue.
          </p>
        </div>

        {/* Info Banner: How verification works */}
        <div className="bg-[#FAFAF8] border border-[#E5E7EB] rounded-2xl p-5 flex items-start gap-4">
          <div className="p-3 bg-[#F5F3FF] text-[#7C3AED] rounded-xl flex-shrink-0">
            <HelpCircle className="w-6 h-6" />
          </div>
          <div className="space-y-1.5 text-xs">
            <p className="font-extrabold text-[#111827] text-sm">How Citizen Verification Works</p>
            <p className="text-[#374151] leading-relaxed">
              When a citizen reports an issue, it starts as <strong>Reported</strong>. To prevent fraudulent or inaccurate claims, other local citizens must cross-examine the photo proof and coordinates. Once 3 citizens verify the hazard, its status transitions to <strong>Verified</strong>, notifying the department manager for immediate collector dispatch.
            </p>
            <div className="flex items-center gap-4 pt-1 text-[#7C3AED] font-bold">
              <span>Report Issue (+50 pts)</span>
              <span>&bull;</span>
              <span>Verify Issue (+20 pts)</span>
              <span>&bull;</span>
              <span>Upvote Issue (+10 pts)</span>
            </div>
          </div>
        </div>

        {/* Interactive Filter Tabs */}
        <div className="border-b border-[#E5E7EB] flex gap-1 sm:gap-2 overflow-x-auto pb-1">
          {(["needs", "verified", "near", "all"] as const).map(tab => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`px-4 py-2.5 text-xs font-bold uppercase tracking-wider rounded-lg transition-colors whitespace-nowrap ${
                activeTab === tab 
                  ? "bg-[#2563EB] text-white" 
                  : "bg-white text-[#6B7280] hover:bg-[#FAFAF8] hover:text-[#111827] border border-[#E5E7EB]"
              }`}
            >
              {tab === "needs" ? "Needs Verification" : tab === "verified" ? "Recently Verified" : tab === "near" ? "Near Me" : "All Issues"}
            </button>
          ))}
        </div>

        {/* Loading / Issues Grid */}
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 animate-pulse">
            {Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="h-80 bg-white border rounded-2xl" />
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div className="bg-white border rounded-2xl p-12 text-center text-[#6B7280] space-y-3">
            <CheckCircle className="w-12 h-12 text-[#059669] mx-auto opacity-70" />
            <h3 className="font-bold text-lg text-[#111827]">All clear!</h3>
            <p className="text-sm">There are currently no issues waiting for community verification in San Francisco.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filtered.map(issue => {
              const hasVoted = user && issue.votes.includes(user.id);
              const hasVerified = user && issue.verifications.includes(user.id);
              const isReporter = user && issue.reportedBy === user.id;

              return (
                <div 
                  key={issue.id}
                  className="bg-white border border-[#E5E7EB] rounded-2xl p-5 shadow-sm hover:shadow-md transition-shadow relative flex flex-col justify-between overflow-hidden"
                >
                  <div className="absolute left-0 top-0 bottom-0 w-1 bg-[#7C3AED]" />

                  {/* Image and Header */}
                  <div className="space-y-3">
                    <div className="aspect-video bg-gray-50 rounded-xl overflow-hidden border relative">
                      <img 
                        src={issue.images[0] || "https://images.unsplash.com/photo-1515162305285-0293e4767cc2?w=500&auto=format&fit=crop&q=80"} 
                        alt={issue.title} 
                        className="w-full h-full object-cover"
                      />
                      <span className="absolute top-2.5 right-2.5 px-2 py-0.5 bg-black/60 backdrop-blur text-white text-[9px] font-bold uppercase rounded">
                        {issue.category}
                      </span>
                    </div>

                    <div className="space-y-1">
                      <Link to={`/issues/${issue.id}`} className="block">
                        <h3 className="font-bold text-sm text-[#111827] hover:text-[#2563EB] line-clamp-1">
                          {issue.title}
                        </h3>
                      </Link>
                      <div className="flex items-center gap-1 text-[11px] text-[#6B7280]">
                        <MapPin className="w-3.5 h-3.5 text-[#2563EB] flex-shrink-0" />
                        <span className="truncate">{issue.location}</span>
                      </div>
                    </div>
                  </div>

                  {/* Verification Status Progress bar */}
                  <div className="space-y-1.5 py-4 border-t border-[#FAFAF8] mt-4">
                    <div className="flex justify-between text-[11px] font-semibold text-[#6B7280]">
                      <span>Verification Progress</span>
                      <span className="font-bold text-[#7C3AED]">{issue.verificationCount}/3 verifications</span>
                    </div>
                    <div className="w-full h-2 bg-[#E5E7EB] rounded-full overflow-hidden">
                      <div 
                        className="bg-[#7C3AED] h-full transition-all duration-300"
                        style={{ width: `${(issue.verificationCount / 3) * 100}%` }}
                      />
                    </div>
                  </div>

                  {/* Bottom Actions Row */}
                  <div className="flex gap-2 pt-3 border-t">
                    {/* Upvote Button */}
                    <button 
                      onClick={() => handleVote(issue.id)}
                      className={`flex items-center justify-center gap-1.5 px-3 py-2 border rounded-lg text-xs font-bold flex-grow transition-all ${
                        hasVoted 
                          ? "bg-[#2563EB] text-white border-[#2563EB]" 
                          : "bg-white text-[#2563EB] border-[#2563EB] hover:bg-[#F0F9FF]"
                      }`}
                    >
                      <ThumbsUp className="w-3.5 h-3.5" />
                      <span>{issue.votes.length} Upvotes</span>
                    </button>

                    {/* Verify Button */}
                    {hasVerified ? (
                      <div className="px-3.5 py-2 bg-[#ECFDF5] border border-emerald-100 text-[#059669] text-xs font-extrabold uppercase rounded-lg flex items-center justify-center gap-1.5 flex-grow">
                        <CheckCircle className="w-4 h-4" /> Verified
                      </div>
                    ) : isReporter ? (
                      <div className="px-3 py-2 bg-gray-50 border border-gray-100 text-[#9CA3AF] text-xs font-bold rounded-lg flex items-center justify-center flex-grow cursor-not-allowed">
                        Owner
                      </div>
                    ) : (
                      <button
                        onClick={() => handleVerify(issue.id)}
                        className="px-4 py-2 bg-[#7C3AED] hover:bg-[#6D28D9] text-white text-xs font-bold uppercase rounded-lg shadow-sm flex-grow transition-transform active:scale-97"
                      >
                        Verify Issue
                      </button>
                    )}
                  </div>

                </div>
              );
            })}
          </div>
        )}

        {/* Bottom Panel: Personal Verification History */}
        {user && (
          <div className="bg-white border border-[#E5E7EB] rounded-2xl p-6 shadow-sm space-y-4">
            <h3 className="font-sans font-extrabold text-sm text-[#111827] uppercase tracking-wider flex items-center gap-2">
              <ShieldCheck className="w-5 h-5 text-[#7C3AED]" /> Your Verification History
            </h3>
            
            <div className="border-t border-[#E5E7EB] pt-4">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-center">
                <div className="p-4 bg-[#FAFAF8] rounded-xl border border-dashed">
                  <p className="text-xs font-bold text-[#6B7280] uppercase">Total Verified</p>
                  <p className="text-2xl font-extrabold text-[#7C3AED] font-mono mt-1">
                    {issues.filter(i => i.verifications.includes(user.id)).length}
                  </p>
                </div>
                <div className="p-4 bg-[#FAFAF8] rounded-xl border border-dashed">
                  <p className="text-xs font-bold text-[#6B7280] uppercase">Points Earned</p>
                  <p className="text-2xl font-extrabold text-[#059669] font-mono mt-1">
                    {issues.filter(i => i.verifications.includes(user.id)).length * 20} pts
                  </p>
                </div>
                <div className="p-4 bg-[#FAFAF8] rounded-xl border border-dashed">
                  <p className="text-xs font-bold text-[#6B7280] uppercase">Integrity Score</p>
                  <p className="text-2xl font-extrabold text-[#2563EB] font-mono mt-1">100%</p>
                </div>
              </div>
            </div>
          </div>
        )}

      </div>
    </Layout>
  );
};
