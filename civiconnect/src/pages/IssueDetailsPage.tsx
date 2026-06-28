import React, { useState, useEffect } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";
import { useToast } from "../contexts/ToastContext";
import { Layout } from "../components/Layout";
import { api } from "../utils/api";
import { Issue, Comment, User, Department } from "../types";
import { 
  ArrowLeft, 
  MapPin, 
  Clock, 
  User as UserIcon, 
  Share2, 
  ThumbsUp, 
  ShieldCheck, 
  Wrench, 
  Send,
  Building,
  CheckCircle,
  HelpCircle,
  AlertTriangle,
  FolderOpen,
  Activity
} from "lucide-react";
import { MapContainer, TileLayer, Marker } from "react-leaflet";
import L from "leaflet";

// Custom colored markers for each issue category using Leaflet divIcon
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
      width: 24px;
      height: 24px;
      border-radius: 50% 50% 50% 0;
      transform: rotate(-45deg);
      border: 2.5px solid white;
      box-shadow: 0 2px 8px rgba(0,0,0,0.3);
    "></div>`,
    iconSize: [24, 24],
    iconAnchor: [12, 24],
    popupAnchor: [0, -24]
  });
};

export const IssueDetailsPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const { user } = useAuth();
  const navigate = useNavigate();
  const toast = useToast();

  const [issue, setIssue] = useState<Issue | null>(null);
  const [comments, setComments] = useState<Comment[]>([]);
  const [collectors, setCollectors] = useState<User[]>([]);
  const [departments, setDepartments] = useState<Department[]>([]);
  
  const [activeTab, setActiveTab] = useState<"overview" | "timeline" | "community" | "map">("overview");
  const [commentText, setCommentText] = useState("");
  const [statusRemarks, setStatusRemarks] = useState("");
  const [selectedStatus, setSelectedStatus] = useState("");
  const [selectedCollector, setSelectedCollector] = useState("");
  const [selectedDept, setSelectedDept] = useState("");
  
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);

  useEffect(() => {
    if (id) {
      loadIssueDetails();
    }
  }, [id]);

  const loadIssueDetails = async () => {
    try {
      setLoading(true);
      const [issueData, commentsData] = await Promise.all([
        api.get<Issue>(`/issues/${id}`),
        api.get<Comment[]>(`/issues/${id}/comments`)
      ]);

      setIssue(issueData);
      setComments(commentsData);
      setSelectedStatus(issueData.status);
      setSelectedCollector(issueData.assignedTo || "");
      setSelectedDept(issueData.department || "");

      // If official, load supplementary dispatch resources
      if (user && (user.role === "admin" || user.role === "department")) {
        const [usersList, deptsList] = await Promise.all([
          api.get<User[]>("/users"),
          api.get<Department[]>("/admin/departments").catch(() => [])
        ]);
        setCollectors(usersList.filter(u => u.role === "collector"));
        setDepartments(deptsList);
      }
    } catch (err) {
      console.error("Failed to load details", err);
      toast.error("This issue does not exist or you do not have permission to view it.");
      navigate("/dashboard");
    } finally {
      setLoading(false);
    }
  };

  const handleVote = async () => {
    if (!issue) return;
    try {
      const updated = await api.post<Issue>(`/issues/${issue.id}/vote`);
      setIssue(updated);
    } catch (err) {
      console.error(err);
    }
  };

  const handleVerify = async () => {
    if (!issue) return;
    try {
      const updated = await api.post<Issue>(`/issues/${issue.id}/verify`);
      setIssue(updated);
      toast.success("Verification logged! You earned 20 community points.");
    } catch (err: any) {
      toast.error(err.message || "Failed to log verification.");
    }
  };

  const handlePostComment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!issue || !commentText.trim()) return;

    try {
      const newComment = await api.post<Comment>(`/issues/${issue.id}/comments`, { content: commentText });
      setComments(prev => [...prev, newComment]);
      setCommentText("");
    } catch (err) {
      console.error(err);
    }
  };

  const handleUpdateStatus = async () => {
    if (!issue) return;
    setActionLoading(true);
    try {
      const updated = await api.put<Issue>(`/issues/${issue.id}/status`, {
        status: selectedStatus,
        remarks: statusRemarks || `Updated issue status to ${selectedStatus}`
      });
      setIssue(updated);
      setStatusRemarks("");
      toast.success(`Status updated to ${selectedStatus} successfully.`);
      loadIssueDetails(); // reload comments to see remarks logging
    } catch (err) {
      console.error(err);
    } finally {
      setActionLoading(false);
    }
  };

  const handleAssignCollector = async () => {
    if (!issue) return;
    setActionLoading(true);
    try {
      const updated = await api.put<Issue>(`/issues/${issue.id}/assign`, {
        collectorId: selectedCollector,
        departmentId: selectedDept
      });
      setIssue(updated);
      toast.success("Dispatched field engineers successfully.");
      loadIssueDetails();
    } catch (err) {
      console.error(err);
    } finally {
      setActionLoading(false);
    }
  };

  if (loading) {
    return (
      <Layout>
        <div className="max-w-7xl mx-auto px-4 py-12 animate-pulse space-y-8">
          <div className="h-44 bg-gray-200 rounded-2xl" />
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            <div className="lg:col-span-8 h-96 bg-gray-100 rounded-2xl" />
            <div className="lg:col-span-4 h-96 bg-gray-100 rounded-2xl" />
          </div>
        </div>
      </Layout>
    );
  }

  if (!issue) return null;

  const statusColors: Record<string, string> = {
    Reported: "bg-blue-50 text-[#2563EB] border-blue-100",
    Verified: "bg-[#F5F3FF] text-[#7C3AED] border-violet-100",
    InProgress: "bg-[#FFFBEB] text-[#D97706] border-amber-100",
    Resolved: "bg-[#ECFDF5] text-[#059669] border-emerald-100",
    Rejected: "bg-[#FFF1F2] text-[#E11D48] border-rose-100"
  };

  const hasVoted = user && issue.votes.includes(user.id);
  const hasVerified = user && issue.verifications.includes(user.id);

  return (
    <Layout>
      {/* Hero Banner with category color */}
      <div className="bg-gradient-to-r from-blue-50 to-[#F0F9FF] border-b border-[#E5E7EB] py-10 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto space-y-4">
          
          {/* Breadcrumb & Back */}
          <div className="flex items-center gap-2 text-xs">
            <Link to="/dashboard" className="text-[#6B7280] hover:text-[#2563EB] font-medium flex items-center gap-1">
              <ArrowLeft className="w-4 h-4" /> Dashboard
            </Link>
            <span className="text-[#9CA3AF]">&bull;</span>
            <span className="text-[#374151] font-bold truncate">Issue details</span>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-2">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="px-2.5 py-0.5 bg-white text-[#6B7280] border border-[#E5E7EB] rounded-lg text-[10px] font-bold uppercase">
                  {issue.category}
                </span>
                <span className={`px-2.5 py-0.5 border text-[10px] font-extrabold uppercase rounded-full ${statusColors[issue.status]}`}>
                  {issue.status}
                </span>
                <span className="px-2 py-0.5 bg-red-50 text-rose-700 border border-red-100 text-[10px] font-bold rounded-lg uppercase">
                  {issue.priority} Priority
                </span>
              </div>
              <h1 className="font-sans font-extrabold text-2xl sm:text-3xl text-[#111827] tracking-tight leading-tight">
                {issue.title}
              </h1>
            </div>
            
            {/* Quick Share / Upvote Actions */}
            <div className="flex items-center gap-2.5">
              <button 
                onClick={handleVote}
                className={`flex items-center gap-2 px-5 py-3 rounded-lg border text-sm font-bold transition-all active:scale-[0.97] ${
                  hasVoted 
                    ? "bg-[#2563EB] text-white border-[#2563EB]" 
                    : "bg-white text-[#2563EB] border-[#2563EB] hover:bg-[#F0F9FF]"
                }`}
              >
                <ThumbsUp className="w-4 h-4" />
                <span>{issue.votes.length} Upvotes</span>
              </button>
              <button 
                onClick={() => { navigator.clipboard.writeText(window.location.href); toast.success("Share link copied to clipboard!"); }}
                className="p-3 bg-white border border-[#E5E7EB] rounded-lg text-[#6B7280] hover:text-[#2563EB]"
              >
                <Share2 className="w-4.5 h-4.5" />
              </button>
            </div>
          </div>

          {/* Reporter details */}
          <div className="flex items-center gap-2.5 pt-2 border-t border-[#E5E7EB] text-xs text-[#6B7280]">
            <div className="w-7 h-7 bg-blue-100 rounded-full flex items-center justify-center text-[#2563EB]">
              <UserIcon className="w-4 h-4" />
            </div>
            <span>
              Reported {issue.isAnonymous ? "Anonymously" : "by Alex Rivera"} &bull; <Clock className="w-3.5 h-3.5 inline mr-0.5" /> {new Date(issue.createdAt).toLocaleDateString()}
            </span>
          </div>

        </div>
      </div>

      {/* Main split grid */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Left Column Content - Tabs (8 Columns) */}
        <div className="lg:col-span-8 space-y-6">
          
          {/* Custom Tabs Bar */}
          <div className="border-b border-[#E5E7EB] flex gap-1 bg-white p-1 rounded-xl border">
            {(["overview", "timeline", "community", "map"] as const).map(tab => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`flex-grow py-2.5 text-xs font-bold rounded-lg uppercase tracking-wider transition-all ${
                  activeTab === tab 
                    ? "bg-[#2563EB] text-white shadow-sm"
                    : "text-[#6B7280] hover:bg-[#FAFAF8] hover:text-[#111827]"
                }`}
              >
                {tab === "overview" ? "Overview" : tab === "timeline" ? "Updates Timeline" : tab === "community" ? "Community Feed" : "Location Pin"}
              </button>
            ))}
          </div>

          {/* Tab 1: OVERVIEW */}
          {activeTab === "overview" && (
            <div className="bg-white border border-[#E5E7EB] rounded-2xl p-6 space-y-6 animate-in fade-in duration-200">
              <div className="space-y-2">
                <h3 className="font-bold text-lg text-[#111827]">Issue Overview</h3>
                <p className="text-sm text-[#374151] leading-relaxed whitespace-pre-line">
                  {issue.description}
                </p>
              </div>

              {/* Uploaded image gallery */}
              {issue.images.length > 0 && (
                <div className="space-y-2.5 pt-4 border-t">
                  <h4 className="text-xs font-bold text-[#6B7280] uppercase tracking-wider">Visual Evidence Attached</h4>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                    {issue.images.map((img, idx) => (
                      <div key={idx} className="aspect-video bg-gray-100 rounded-xl overflow-hidden border cursor-zoom-in relative">
                        <img src={img} alt="Evidence" className="w-full h-full object-cover" />
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* General Metadata */}
              <div className="grid grid-cols-2 gap-4 pt-4 border-t text-xs">
                <div>
                  <span className="block text-[#6B7280] font-semibold uppercase tracking-wider">Department Division</span>
                  <span className="block font-bold text-[#111827] mt-1">{issue.department ? "Public Works & Roads" : "Unassigned"}</span>
                </div>
                <div>
                  <span className="block text-[#6B7280] font-semibold uppercase tracking-wider">Assigned Tech</span>
                  <span className="block font-bold text-[#2563EB] mt-1">{issue.assignedTo ? "Carlos Mendez (Collector)" : "Pending Dispatch"}</span>
                </div>
                <div>
                  <span className="block text-[#6B7280] font-semibold uppercase tracking-wider">Reported Date</span>
                  <span className="block font-bold text-[#111827] mt-1">{new Date(issue.createdAt).toLocaleString()}</span>
                </div>
                <div>
                  <span className="block text-[#6B7280] font-semibold uppercase tracking-wider">Last Sync Update</span>
                  <span className="block font-bold text-[#111827] mt-1">{new Date(issue.updatedAt).toLocaleString()}</span>
                </div>
              </div>

            </div>
          )}

          {/* Tab 2: TIMELINE */}
          {activeTab === "timeline" && (
            <div className="bg-white border border-[#E5E7EB] rounded-2xl p-6 space-y-6 animate-in fade-in duration-200">
              <h3 className="font-bold text-lg text-[#111827]">Resolution Journey Timeline</h3>
              
              <div className="relative border-l-2 border-[#E5E7EB] pl-6 ml-4 space-y-6">
                
                {/* Resolved milestone */}
                {issue.resolvedAt && (
                  <div className="relative">
                    <div className="absolute -left-9.5 top-0.5 w-7 h-7 bg-[#ECFDF5] text-[#059669] rounded-full border-2 border-[#059669] flex items-center justify-center">
                      <CheckCircle className="w-4 h-4 fill-current text-white" />
                    </div>
                    <div className="space-y-1">
                      <p className="font-bold text-sm text-[#111827]">Issue Resolved successfully</p>
                      <p className="text-xs text-[#6B7280]">{new Date(issue.resolvedAt).toLocaleString()}</p>
                      <p className="text-xs text-[#374151] bg-[#ECFDF5]/50 border border-emerald-100 rounded-lg p-2 max-w-md">
                        🔧 Patching crew finished asphalt laying and swept surrounding sidewalk. Standard tests verify safe alignment.
                      </p>
                    </div>
                  </div>
                )}

                {/* In Progress */}
                {issue.assignedTo && (
                  <div className="relative">
                    <div className="absolute -left-9.5 top-0.5 w-7 h-7 bg-[#FFFBEB] text-[#D97706] rounded-full border-2 border-[#D97706] flex items-center justify-center">
                      <Wrench className="w-3.5 h-3.5" />
                    </div>
                    <div className="space-y-1">
                      <p className="font-bold text-sm text-[#111827]">Field Dispatch & Work In Progress</p>
                      <p className="text-xs text-[#6B7280]">{new Date(issue.updatedAt).toLocaleString()}</p>
                      <p className="text-xs text-[#374151] max-w-md leading-relaxed">
                        Carlos Mendez dispatched to Guerrero intersection with repair supplies. Shut-off valves configured.
                      </p>
                    </div>
                  </div>
                )}

                {/* Verified */}
                {issue.status !== "Reported" && (
                  <div className="relative">
                    <div className="absolute -left-9.5 top-0.5 w-7 h-7 bg-[#F5F3FF] text-[#7C3AED] rounded-full border-2 border-[#7C3AED] flex items-center justify-center">
                      <ShieldCheck className="w-4 h-4" />
                    </div>
                    <div className="space-y-1">
                      <p className="font-bold text-sm text-[#111827]">Escalated via Citizen Verification</p>
                      <p className="text-xs text-[#6B7280]">Verification consensus reached.</p>
                    </div>
                  </div>
                )}

                {/* Reported milestone */}
                <div className="relative">
                  <div className="absolute -left-9.5 top-0.5 w-7 h-7 bg-[#F0F9FF] text-[#2563EB] rounded-full border-2 border-[#2563EB] flex items-center justify-center">
                    <Clock className="w-3.5 h-3.5" />
                  </div>
                  <div className="space-y-1">
                    <p className="font-bold text-sm text-[#111827]">Civic Issue Logged on Platform</p>
                    <p className="text-xs text-[#6B7280]">{new Date(issue.createdAt).toLocaleString()}</p>
                  </div>
                </div>

              </div>
            </div>
          )}

          {/* Tab 3: COMMUNITY COMMENTS & VERIFICATION */}
          {activeTab === "community" && (
            <div className="bg-white border border-[#E5E7EB] rounded-2xl p-6 space-y-6 animate-in fade-in duration-200">
              
              {/* Verification Counter banner */}
              <div className="p-4 bg-[#F5F3FF] border border-violet-100 rounded-xl flex items-center justify-between flex-wrap gap-4">
                <div className="space-y-0.5">
                  <h4 className="font-bold text-sm text-[#7C3AED] flex items-center gap-1.5">
                    <ShieldCheck className="w-5 h-5" /> Community Verification Ledger
                  </h4>
                  <p className="text-xs text-[#374151]">
                    {issue.verificationCount} of 3 required citizen validations reached.
                  </p>
                </div>
                {hasVerified ? (
                  <span className="px-3 py-1.5 bg-[#ECFDF5] text-[#059669] border border-emerald-100 rounded-lg text-xs font-bold">
                    Already Verified
                  </span>
                ) : (
                  user && user.id !== issue.reportedBy && (
                    <button 
                      onClick={handleVerify}
                      className="px-4 py-2 bg-[#7C3AED] hover:bg-[#6D28D9] text-white text-xs font-bold uppercase rounded-lg shadow-sm"
                    >
                      Verify This Issue
                    </button>
                  )
                )}
              </div>

              {/* Progress bar visual */}
              <div className="space-y-1.5">
                <div className="flex justify-between text-xs font-semibold">
                  <span className="text-[#6B7280]">Verification Progress</span>
                  <span className="text-[#7C3AED] font-bold">{Math.min(issue.verificationCount, 3)} / 3</span>
                </div>
                <div className="w-full h-3 bg-[#E5E7EB] rounded-full overflow-hidden">
                  <div 
                    className="bg-[#7C3AED] h-full transition-all duration-300" 
                    style={{ width: `${Math.min((issue.verificationCount / 3) * 100, 100)}%` }}
                  />
                </div>
              </div>

              {/* Comment Thread */}
              <div className="space-y-4 pt-4 border-t">
                <h3 className="font-bold text-sm text-[#111827] uppercase tracking-wider">Citizen Comment Thread ({comments.length})</h3>

                {user ? (
                  <form onSubmit={handlePostComment} className="flex gap-2.5">
                    <img src={user.avatarUrl} alt="Me" className="w-8 h-8 rounded-full border flex-shrink-0" />
                    <div className="flex-grow relative">
                      <input 
                        type="text" 
                        required
                        value={commentText}
                        onChange={(e) => setCommentText(e.target.value)}
                        placeholder="Add helpful feedback or updates..."
                        className="w-full pl-3 pr-10 py-2 bg-white border border-[#E5E7EB] rounded-lg text-sm focus:outline-none focus:border-[#2563EB]"
                      />
                      <button type="submit" className="absolute right-1 top-1 p-1 text-[#2563EB]">
                        <Send className="w-4 h-4" />
                      </button>
                    </div>
                  </form>
                ) : (
                  <p className="text-xs text-[#6B7280] text-center bg-[#FAFAF8] p-3 rounded-xl border">Please log in to participate in discussion.</p>
                )}

                <div className="space-y-4 pt-2">
                  {comments.length === 0 ? (
                    <p className="text-xs text-center text-[#6B7280]">No commentary yet. Contribute helpful details above.</p>
                  ) : (
                    comments.map(comment => (
                      <div key={comment.id} className="flex gap-3 items-start text-xs border-b pb-3 border-[#FAFAF8]">
                        <img src={comment.userAvatar} alt="user" className="w-8 h-8 rounded-full border object-cover flex-shrink-0" />
                        <div className="space-y-1 flex-grow">
                          <div className="flex justify-between">
                            <span className="font-bold text-[#111827]">{comment.userName}</span>
                            <span className="text-[10px] text-[#9CA3AF] font-mono">{new Date(comment.createdAt).toLocaleDateString()}</span>
                          </div>
                          <p className="text-[#374151] leading-relaxed whitespace-pre-line bg-[#FAFAF8] p-3 rounded-xl border border-dashed border-[#E5E7EB]">
                            {comment.content}
                          </p>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>

            </div>
          )}

          {/* Tab 4: MAP LOCATION */}
          {activeTab === "map" && issue && (
            <div className="bg-white border border-[#E5E7EB] rounded-2xl p-6 space-y-4 animate-in fade-in duration-200">
              <h3 className="font-bold text-lg text-[#111827]">Exact Pin Location</h3>
              <div className="p-3.5 bg-[#FAFAF8] border border-[#E5E7EB] rounded-xl flex items-center gap-2 text-xs font-mono">
                <MapPin className="w-4 h-4 text-[#2563EB]" />
                <span>{issue.location} (Lat: {issue.coordinates.lat.toFixed(6)}, Lng: {issue.coordinates.lng.toFixed(6)})</span>
              </div>

              {/* Map Canvas */}
              <div className="h-96 bg-gray-50 border border-gray-200 rounded-2xl overflow-hidden relative shadow-inner z-10">
                <MapContainer
                  center={[issue.coordinates.lat, issue.coordinates.lng]}
                  zoom={17}
                  style={{ width: "100%", height: "100%" }}
                  zoomControl={true}
                >
                  <TileLayer
                    attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                    url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                  />
                  <Marker 
                    position={[issue.coordinates.lat, issue.coordinates.lng]}
                    title={issue.title}
                    icon={createCustomMarker(issue.category)}
                  />
                </MapContainer>
              </div>
            </div>
          )}

        </div>

        {/* Right Sidebar - Admin Dispatch / Controls & Related Issues (4 Columns) */}
        <div className="lg:col-span-4 space-y-6">
          
          {/* Admin Dispatch Panel - Visible to Admins and Department heads */}
          {user && (user.role === "admin" || user.role === "department") && (
            <div className="bg-white border border-[#E5E7EB] rounded-2xl p-5 shadow-sm space-y-5">
              <h3 className="font-sans font-bold text-sm text-[#111827] uppercase tracking-wider flex items-center gap-1.5 text-[#2563EB]">
                <Building className="w-4.5 h-4.5" /> Dispatch Control Room
              </h3>

              {/* Status Update Form */}
              <div className="space-y-3 pt-3 border-t">
                <span className="block text-xs font-bold text-[#6B7280] uppercase tracking-wider">Update Progress Status</span>
                <div className="space-y-2">
                  <select
                    value={selectedStatus}
                    onChange={(e) => setSelectedStatus(e.target.value)}
                    className="w-full px-3 py-2 bg-white border border-[#E5E7EB] rounded-lg text-xs font-semibold focus:outline-none focus:border-[#2563EB]"
                  >
                    <option value="Reported">Reported</option>
                    <option value="Verified">Verified</option>
                    <option value="InProgress">InProgress</option>
                    <option value="Resolved">Resolved</option>
                    <option value="Rejected">Rejected</option>
                  </select>

                  <input 
                    type="text" 
                    value={statusRemarks}
                    onChange={(e) => setStatusRemarks(e.target.value)}
                    placeholder="Progress remarks (e.g. materials packed)"
                    className="w-full px-3 py-2 bg-white border border-[#E5E7EB] rounded-lg text-xs focus:outline-none focus:border-[#2563EB]"
                  />

                  <button 
                    onClick={handleUpdateStatus}
                    disabled={actionLoading}
                    className="w-full py-2 bg-[#2563EB] hover:bg-[#1D4ED8] disabled:bg-[#2563EB]/60 text-white text-xs font-bold uppercase rounded-lg shadow-sm transition-transform active:scale-98"
                  >
                    {actionLoading ? "Updating..." : "Commit Status Change"}
                  </button>
                </div>
              </div>

              {/* Collector Allocation */}
              <div className="space-y-3 pt-4 border-t">
                <span className="block text-xs font-bold text-[#6B7280] uppercase tracking-wider">Allocate Department & Collector</span>
                <div className="space-y-2">
                  <select
                    value={selectedDept}
                    onChange={(e) => setSelectedDept(e.target.value)}
                    className="w-full px-3 py-2 bg-white border border-[#E5E7EB] rounded-lg text-xs font-semibold focus:outline-none"
                  >
                    <option value="">Select Department Division</option>
                    {departments.map(d => (
                      <option key={d.id} value={d.id}>{d.name}</option>
                    ))}
                  </select>

                  <select
                    value={selectedCollector}
                    onChange={(e) => setSelectedCollector(e.target.value)}
                    className="w-full px-3 py-2 bg-white border border-[#E5E7EB] rounded-lg text-xs font-semibold focus:outline-none"
                  >
                    <option value="">Select Field Collector</option>
                    {collectors.map(c => (
                      <option key={c.id} value={c.id}>{c.name} ({c.city})</option>
                    ))}
                  </select>

                  <button 
                    onClick={handleAssignCollector}
                    disabled={actionLoading}
                    className="w-full py-2 bg-[#059669] hover:bg-[#047857] disabled:bg-[#059669]/60 text-white text-xs font-bold uppercase rounded-lg shadow-sm transition-transform active:scale-98"
                  >
                    {actionLoading ? "Allocating..." : "Assign & Dispatch"}
                  </button>
                </div>
              </div>

            </div>
          )}

          {/* Related issues list */}
          <div className="bg-white border border-[#E5E7EB] rounded-2xl p-5 shadow-sm space-y-4">
            <h3 className="font-sans font-bold text-sm text-[#111827] uppercase tracking-wider flex items-center gap-1.5">
              <FolderOpen className="w-4 h-4 text-[#2563EB]" /> Nearby active issues
            </h3>
            
            <div className="space-y-3 text-xs">
              <div className="p-3 border rounded-xl hover:bg-[#FAFAF8] cursor-pointer transition-colors space-y-1">
                <span className="px-2 py-0.5 bg-blue-50 text-[#2563EB] rounded-full text-[9px] font-bold uppercase">Sanitation</span>
                <h4 className="font-bold text-sm text-[#111827]">Overflowing bin near 18th St</h4>
                <p className="text-[#6B7280]">0.4 miles away &bull; Verified</p>
              </div>

              <div className="p-3 border rounded-xl hover:bg-[#FAFAF8] cursor-pointer transition-colors space-y-1">
                <span className="px-2 py-0.5 bg-amber-50 text-[#D97706] rounded-full text-[9px] font-bold uppercase">Electricity</span>
                <h4 className="font-bold text-sm text-[#111827]">Flickering streetlight block</h4>
                <p className="text-[#6B7280]">0.8 miles away &bull; Reported</p>
              </div>
            </div>
          </div>

        </div>

      </div>
    </Layout>
  );
};
