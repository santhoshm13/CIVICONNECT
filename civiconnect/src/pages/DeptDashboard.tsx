import React, { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";
import { useToast } from "../contexts/ToastContext";
import { Layout } from "../components/Layout";
import { api } from "../utils/api";
import { Issue, User } from "../types";
import { 
  Building2, 
  Wrench, 
  AlertTriangle, 
  CheckCircle, 
  ShieldAlert, 
  Clock, 
  Search, 
  SlidersHorizontal,
  ChevronRight,
  ArrowUpRight
} from "lucide-react";

export const DeptDashboard: React.FC = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const toast = useToast();

  const [issues, setIssues] = useState<Issue[]>([]);
  const [collectors, setCollectors] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);

  // Search and filter states
  const [search, setSearch] = useState("");
  const [selectedStatus, setSelectedStatus] = useState<string>("All");
  const [selectedPriority, setSelectedPriority] = useState<string>("All");

  useEffect(() => {
    if (!user || (user.role !== "department" && user.role !== "admin")) {
      navigate("/auth/login");
      return;
    }
    loadDeptData();
  }, [user]);

  const loadDeptData = async () => {
    try {
      setLoading(true);
      const [issuesData, usersList] = await Promise.all([
        api.get<Issue[]>("/issues"),
        api.get<User[]>("/users")
      ]);

      setIssues(issuesData);
      setCollectors(usersList.filter(u => u.role === "collector"));
    } catch (err) {
      console.error("Failed to load department database", err);
    } finally {
      setLoading(false);
    }
  };

  const handleAssignCollector = async (issueId: string, collectorId: string) => {
    try {
      const updated = await api.put<Issue>(`/issues/${issueId}/assign`, {
        collectorId,
        departmentId: "dept_public_works" // default dept
      });
      setIssues(prev => prev.map(i => i.id === issueId ? updated : i));
      toast.success("Field worker dispatched successfully.");
    } catch (err: any) {
      toast.error(err.message || "Failed to dispatch collector.");
    }
  };

  const handleUpdateStatus = async (issueId: string, status: string) => {
    try {
      const updated = await api.put<Issue>(`/issues/${issueId}/status`, {
        status,
        remarks: `Department Head updated status directly via Official Console to ${status}`
      });
      setIssues(prev => prev.map(i => i.id === issueId ? updated : i));
      toast.success(`Issue status shifted to ${status}`);
    } catch (err: any) {
      toast.error(err.message || "Failed to alter status.");
    }
  };

  // Derived dashboard metrics
  const totalAssigned = issues.length;
  const inProgress = issues.filter(i => i.status === "InProgress").length;
  const resolvedCount = issues.filter(i => i.status === "Resolved").length;
  const criticalSlaAlerts = issues.filter(i => i.priority === "Critical" && i.status !== "Resolved").length;

  // Perform search and filters
  const getFiltered = () => {
    return issues.filter(item => {
      const matchesSearch = item.title.toLowerCase().includes(search.toLowerCase()) || 
                            item.location.toLowerCase().includes(search.toLowerCase());
      const matchesStatus = selectedStatus === "All" || item.status === selectedStatus;
      const matchesPriority = selectedPriority === "All" || item.priority === selectedPriority;
      return matchesSearch && matchesStatus && matchesPriority;
    });
  };

  const filtered = getFiltered();

  if (loading) {
    return (
      <Layout>
        <div className="max-w-7xl mx-auto px-4 py-12 animate-pulse space-y-6">
          <div className="h-10 bg-gray-200 rounded-lg w-1/3" />
          <div className="grid grid-cols-4 gap-6">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="h-28 bg-gray-200 rounded-xl" />
            ))}
          </div>
          <div className="h-96 bg-gray-100 rounded-2xl" />
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8" id="department-dashboard">
        
        {/* Header */}
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div className="space-y-1">
            <h1 className="font-sans font-extrabold text-2xl text-[#111827] flex items-center gap-2">
              <Building2 className="w-7 h-7 text-[#2563EB]" /> Public Works Console
            </h1>
            <p className="text-sm text-[#6B7280]">
              Oversee infrastructure maintenance pipelines, configure dispatch, and fulfill service SLAs.
            </p>
          </div>
          <div className="text-xs text-[#6B7280] bg-[#FAFAF8] px-4 py-2 rounded-xl border font-bold">
            Logged Official: <span className="text-[#111827]">{user?.name}</span>
          </div>
        </div>

        {/* SLA Breach Alerts Row */}
        {criticalSlaAlerts > 0 && (
          <div className="p-4 bg-[#FFF1F2] border border-[#FFF1F2] text-[#E11D48] rounded-2xl flex items-center gap-3 animate-in fade-in slide-in-from-top-2 duration-200">
            <ShieldAlert className="w-6 h-6 flex-shrink-0 animate-bounce" />
            <div className="text-xs">
              <p className="font-extrabold text-rose-800">SLA Breach Warning: {criticalSlaAlerts} Critical Emergencies Unresolved</p>
              <p className="text-rose-700 mt-0.5">Please assign available Field Collectors to critical hazards immediately to prevent safety hazards and public complaints.</p>
            </div>
          </div>
        )}

        {/* Department Stats Panel */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="bg-white border border-[#E5E7EB] rounded-2xl p-5 shadow-sm">
            <p className="text-xs font-bold text-[#6B7280] uppercase">Total Active Queue</p>
            <p className="text-3xl font-extrabold text-[#111827] mt-1 font-mono">{totalAssigned}</p>
            <div className="mt-2 text-[10px] text-[#6B7280]">Issues logged in San Francisco district.</div>
          </div>

          <div className="bg-white border border-[#E5E7EB] rounded-2xl p-5 shadow-sm">
            <p className="text-xs font-bold text-[#6B7280] uppercase">Currently Fulfilling</p>
            <p className="text-3xl font-extrabold text-[#D97706] mt-1 font-mono">{inProgress}</p>
            <div className="mt-2 text-[10px] text-[#6B7280]">Crews deployed on-site working repairs.</div>
          </div>

          <div className="bg-white border border-[#E5E7EB] rounded-2xl p-5 shadow-sm">
            <p className="text-xs font-bold text-[#6B7280] uppercase">Fulfillment Completed</p>
            <p className="text-3xl font-extrabold text-[#059669] mt-1 font-mono">{resolvedCount}</p>
            <div className="mt-2 text-[10px] text-[#6B7280]">Verified resolutions with proof uploaded.</div>
          </div>

          <div className="bg-white border border-[#E5E7EB] rounded-2xl p-5 shadow-sm">
            <p className="text-xs font-bold text-[#6B7280] uppercase">SLA Target Health</p>
            <p className="text-3xl font-extrabold text-[#2563EB] mt-1 font-mono">92.4%</p>
            <div className="mt-2 text-[10px] text-[#6B7280]">Resolution standard within target 48h limit.</div>
          </div>
        </div>

        {/* Table Filters Panel */}
        <div className="bg-white border border-[#E5E7EB] rounded-2xl p-4 sm:p-5 shadow-sm space-y-4">
          <div className="flex flex-col sm:flex-row gap-3 items-stretch justify-between">
            {/* Search Input */}
            <div className="relative flex-grow max-w-md">
              <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-[#9CA3AF]">
                <Search className="w-4 h-4" />
              </span>
              <input 
                type="text" 
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search issues, street coordinates or categories..."
                className="w-full pl-9 pr-4 py-2 bg-white border border-[#E5E7EB] rounded-lg text-xs focus:outline-none focus:border-[#2563EB]"
              />
            </div>

            {/* Quick Filters */}
            <div className="flex gap-2 flex-wrap sm:flex-nowrap">
              <select
                value={selectedStatus}
                onChange={(e) => setSelectedStatus(e.target.value)}
                className="px-3 py-1.5 bg-white border border-[#E5E7EB] rounded-lg text-xs font-bold text-[#374151]"
              >
                <option value="All">All Statuses</option>
                <option value="Reported">Reported</option>
                <option value="Verified">Verified</option>
                <option value="InProgress">InProgress</option>
                <option value="Resolved">Resolved</option>
              </select>

              <select
                value={selectedPriority}
                onChange={(e) => setSelectedPriority(e.target.value)}
                className="px-3 py-1.5 bg-white border border-[#E5E7EB] rounded-lg text-xs font-bold text-[#374151]"
              >
                <option value="All">All Priorities</option>
                <option value="Low">Low Priority</option>
                <option value="Medium">Medium Priority</option>
                <option value="High">High Priority</option>
                <option value="Critical">Critical Priority</option>
              </select>
            </div>
          </div>

          {/* Interactive Data Table */}
          <div className="overflow-x-auto border border-[#E5E7EB] rounded-xl bg-white">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="bg-[#FAFAF8] border-b text-[#6B7280] font-extrabold uppercase text-[10px]">
                  <th className="py-3 px-4">Hazard</th>
                  <th className="py-3 px-4">Priority</th>
                  <th className="py-3 px-4">Fulfillment Status</th>
                  <th className="py-3 px-4">Location</th>
                  <th className="py-3 px-4">Field Dispatch Allocation</th>
                  <th className="py-3 px-4 text-center">Fulfill Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F3F4F6]">
                {filtered.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="py-8 text-center text-[#6B7280]">
                      No matched complaints in the current dispatch filters.
                    </td>
                  </tr>
                ) : (
                  filtered.map(issue => {
                    const activeColors = {
                      Low: "bg-blue-50 text-[#2563EB] border-blue-100",
                      Medium: "bg-[#FFFBEB] text-[#D97706] border-amber-100",
                      High: "bg-orange-50 text-orange-700 border-orange-100",
                      Critical: "bg-[#FFF1F2] text-[#E11D48] border-rose-100"
                    };

                    const statusLabels = {
                      Reported: "bg-blue-50 text-[#2563EB]",
                      Verified: "bg-[#F5F3FF] text-[#7C3AED]",
                      InProgress: "bg-[#FFFBEB] text-[#D97706]",
                      Resolved: "bg-[#ECFDF5] text-[#059669]",
                      Rejected: "bg-[#FFF1F2] text-[#E11D48]"
                    };

                    return (
                      <tr key={issue.id} className="hover:bg-[#FAFAF8] transition-colors">
                        {/* Title and Category */}
                        <td className="py-4 px-4 max-w-xs">
                          <div>
                            <Link to={`/issues/${issue.id}`} className="font-extrabold text-sm text-[#111827] hover:text-[#2563EB]">
                              {issue.title}
                            </Link>
                            <span className="block text-[10px] text-[#6B7280] font-semibold uppercase mt-0.5">{issue.category}</span>
                          </div>
                        </td>

                        {/* Priority Badge */}
                        <td className="py-4 px-4">
                          <span className={`px-2.5 py-0.5 text-[10px] font-bold rounded-lg border ${activeColors[issue.priority]}`}>
                            {issue.priority}
                          </span>
                        </td>

                        {/* Status dropdown/badge */}
                        <td className="py-4 px-4">
                          <select
                            value={issue.status}
                            onChange={(e) => handleUpdateStatus(issue.id, e.target.value)}
                            className={`px-2 py-1 text-[10px] font-extrabold rounded-full focus:outline-none border border-current ${statusLabels[issue.status]}`}
                          >
                            <option value="Reported">Reported</option>
                            <option value="Verified">Verified</option>
                            <option value="InProgress">InProgress</option>
                            <option value="Resolved">Resolved</option>
                            <option value="Rejected">Rejected</option>
                          </select>
                        </td>

                        {/* Location */}
                        <td className="py-4 px-4 text-xs font-medium text-[#374151] max-w-xxs truncate">
                          {issue.location}
                        </td>

                        {/* Assigned Collector Dropdown */}
                        <td className="py-4 px-4">
                          <div className="flex items-center gap-1.5">
                            <select
                              value={issue.assignedTo || ""}
                              onChange={(e) => handleAssignCollector(issue.id, e.target.value)}
                              className="px-2 py-1.5 bg-[#FAFAF8] border border-[#E5E7EB] rounded-lg text-[11px] font-semibold text-[#374151]"
                            >
                              <option value="">Dispatch Collector</option>
                              {collectors.map(col => (
                                <option key={col.id} value={col.id}>{col.name}</option>
                              ))}
                            </select>
                          </div>
                        </td>

                        {/* Action details button */}
                        <td className="py-4 px-4 text-center">
                          <Link 
                            to={`/issues/${issue.id}`}
                            className="px-3 py-1.5 bg-[#F0F9FF] text-[#2563EB] hover:bg-[#2563EB] hover:text-white rounded-lg text-[10px] font-extrabold uppercase transition-all inline-flex items-center gap-1"
                          >
                            Oversee <ArrowUpRight className="w-3.5 h-3.5" />
                          </Link>
                        </td>

                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>

      </div>
    </Layout>
  );
};
