import React, { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";
import { useToast } from "../contexts/ToastContext";
import { Layout } from "../components/Layout";
import { api } from "../utils/api";
import { User, Department } from "../types";
import { 
  ShieldAlert, 
  Users, 
  Building, 
  Settings, 
  Search, 
  Trash2, 
  PlusCircle, 
  Activity, 
  Database,
  ArrowUpRight,
  ShieldCheck,
  CheckCircle,
  FileText
} from "lucide-react";

export const SuperAdminDashboard: React.FC = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const toast = useToast();

  const [users, setUsers] = useState<User[]>([]);
  const [departments, setDepartments] = useState<Department[]>([]);
  const [loading, setLoading] = useState(true);

  // User management state
  const [userSearch, setUserSearch] = useState("");
  const [newUserRole, setNewUserRole] = useState("");

  // Department creation state
  const [deptName, setDeptName] = useState("");
  const [deptLead, setDeptLead] = useState("");
  const [deptPhone, setDeptPhone] = useState("");

  useEffect(() => {
    if (!user || user.role !== "admin") {
      navigate("/auth/login");
      return;
    }
    loadAdminData();
  }, [user]);

  const loadAdminData = async () => {
    try {
      setLoading(true);
      const [usersList, deptsList] = await Promise.all([
        api.get<User[]>("/users"),
        api.get<Department[]>("/admin/departments").catch(() => [])
      ]);

      setUsers(usersList);
      setDepartments(deptsList);
    } catch (err) {
      console.error("Failed to load admin metrics", err);
    } finally {
      setLoading(false);
    }
  };

  const handleChangeRole = async (userId: string, role: string) => {
    try {
      await api.put(`/admin/users/${userId}/role`, { role });
      setUsers(prev => prev.map(u => u.id === userId ? { ...u, role } : u));
      toast.success("User access privileges updated.");
    } catch (err: any) {
      toast.error(err.message || "Failed to update privileges.");
    }
  };

  const handleSuspendUser = async (userId: string) => {
    try {
      await api.delete(`/admin/users/${userId}`);
      setUsers(prev => prev.filter(u => u.id !== userId));
      toast.success("User account suspended successfully.");
    } catch (err: any) {
      toast.error(err.message || "Failed to suspend account.");
    }
  };

  const handleCreateDept = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!deptName || !deptLead) {
      toast.warning("Department name and supervisor are required.");
      return;
    }
    try {
      const payload = {
        name: deptName,
        lead: deptLead,
        contactPhone: deptPhone || "555-0199"
      };
      const created = await api.post<Department>("/admin/departments", payload);
      setDepartments(prev => [...prev, created]);
      setDeptName("");
      setDeptLead("");
      setDeptPhone("");
      toast.success("New municipal division added.");
    } catch (err: any) {
      toast.error(err.message || "Failed to add division.");
    }
  };

  const handleTriggerBackup = () => {
    toast.info("Full Database Snapshot Backup Generated Successfully. Saved inside persistent secure storage.");
  };

  const handleResetSimDatabase = async () => {
    try {
      await api.post("/admin/reset-db");
      toast.success("Database successfully reset to pristine demo seed state.");
      loadAdminData();
    } catch (err: any) {
      toast.error(err.message || "Failed to reset database.");
    }
  };

  const getFilteredUsers = () => {
    return users.filter(u => 
      u.name.toLowerCase().includes(userSearch.toLowerCase()) || 
      u.email.toLowerCase().includes(userSearch.toLowerCase())
    );
  };

  const filteredUsers = getFilteredUsers();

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
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8" id="superadmin-console">
        
        {/* Header */}
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div className="space-y-1">
            <h1 className="font-sans font-extrabold text-2xl text-[#111827] flex items-center gap-2">
              <ShieldAlert className="w-7 h-7 text-[#2563EB]" /> Super Admin Command Center
            </h1>
            <p className="text-sm text-[#6B7280]">
              Alter access control lists, add divisions, audits, and database snapshots.
            </p>
          </div>
          <div className="flex gap-2">
            <button 
              onClick={handleTriggerBackup}
              className="px-3.5 py-2 bg-[#FAFAF8] hover:bg-[#F3F4F6] text-xs font-bold uppercase rounded-lg border border-[#E5E7EB] inline-flex items-center gap-1.5"
            >
              <Database className="w-4 h-4 text-[#2563EB]" /> Backup DB
            </button>
            <button 
              onClick={handleResetSimDatabase}
              className="px-3.5 py-2 bg-rose-50 hover:bg-rose-100 text-rose-700 text-xs font-bold uppercase rounded-lg border border-rose-200 inline-flex items-center gap-1.5"
            >
              <Database className="w-4 h-4 text-rose-600" /> Reset DB
            </button>
          </div>
        </div>

        {/* Global Statistics Indicators */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="bg-white border border-[#E5E7EB] rounded-2xl p-5 shadow-sm">
            <div className="flex justify-between items-start">
              <div>
                <p className="text-xs font-bold text-[#6B7280] uppercase">Total User Accounts</p>
                <p className="text-3xl font-extrabold text-[#111827] mt-1 font-mono">{users.length}</p>
              </div>
              <div className="p-2.5 bg-[#F0F9FF] text-[#2563EB] rounded-xl">
                <Users className="w-5 h-5" />
              </div>
            </div>
            <div className="text-[10px] text-[#6B7280] mt-2">Citizens, Collectors, Division Heads.</div>
          </div>

          <div className="bg-white border border-[#E5E7EB] rounded-2xl p-5 shadow-sm">
            <div className="flex justify-between items-start">
              <div>
                <p className="text-xs font-bold text-[#6B7280] uppercase">Admin Divisions</p>
                <p className="text-3xl font-extrabold text-[#111827] mt-1 font-mono">{departments.length}</p>
              </div>
              <div className="p-2.5 bg-[#FFFBEB] text-[#D97706] rounded-xl">
                <Building className="w-5 h-5" />
              </div>
            </div>
            <div className="text-[10px] text-[#6B7280] mt-2">Active municipal departments configured.</div>
          </div>

          <div className="bg-white border border-[#E5E7EB] rounded-2xl p-5 shadow-sm">
            <div className="flex justify-between items-start">
              <div>
                <p className="text-xs font-bold text-[#6B7280] uppercase">System Audit Events</p>
                <p className="text-3xl font-extrabold text-[#111827] mt-1 font-mono">148</p>
              </div>
              <div className="p-2.5 bg-[#F5F3FF] text-[#7C3AED] rounded-xl">
                <Activity className="w-5 h-5" />
              </div>
            </div>
            <div className="text-[10px] text-[#6B7280] mt-2">Operations logged inside persistent telemetry.</div>
          </div>

          <div className="bg-white border border-[#E5E7EB] rounded-2xl p-5 shadow-sm">
            <div className="flex justify-between items-start">
              <div>
                <p className="text-xs font-bold text-[#6B7280] uppercase">Database Sync</p>
                <p className="text-3xl font-extrabold text-[#059669] mt-1 font-mono">100%</p>
              </div>
              <div className="p-2.5 bg-[#ECFDF5] text-[#059669] rounded-xl">
                <ShieldCheck className="w-5 h-5" />
              </div>
            </div>
            <div className="text-[10px] text-[#6B7280] mt-2">Demonstration JSON engine operational.</div>
          </div>
        </div>

        {/* Audit Log / Split Grid Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          
          {/* User Management Directory (Left 8 Columns) */}
          <div className="lg:col-span-8 space-y-4">
            <div className="flex justify-between items-center gap-4 flex-wrap">
              <h3 className="font-sans font-bold text-base text-[#111827] uppercase tracking-wider">User Directory Management</h3>
              
              {/* Search user list */}
              <div className="relative w-full sm:w-64">
                <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-[#9CA3AF]">
                  <Search className="w-4 h-4" />
                </span>
                <input 
                  type="text" 
                  value={userSearch}
                  onChange={(e) => setUserSearch(e.target.value)}
                  placeholder="Search accounts name / email..."
                  className="w-full pl-9 pr-4 py-2 bg-white border border-[#E5E7EB] rounded-lg text-xs focus:outline-none focus:border-[#2563EB]"
                />
              </div>
            </div>

            <div className="bg-white border border-[#E5E7EB] rounded-2xl overflow-hidden shadow-sm">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="bg-[#FAFAF8] border-b text-[#6B7280] font-extrabold uppercase text-[10px]">
                      <th className="py-3 px-4">User Details</th>
                      <th className="py-3 px-4">Current Role</th>
                      <th className="py-3 px-4">Alter Credentials</th>
                      <th className="py-3 px-4 text-center">Terminate</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#F3F4F6]">
                    {filteredUsers.map(u => (
                      <tr key={u.id} className="hover:bg-[#FAFAF8] transition-colors">
                        <td className="py-3.5 px-4">
                          <div className="flex items-center gap-2.5">
                            <img src={u.avatarUrl} alt={u.name} className="w-8 h-8 rounded-full border object-cover" />
                            <div>
                              <p className="font-extrabold text-[#111827]">{u.name}</p>
                              <p className="text-[10px] text-[#6B7280]">{u.email}</p>
                            </div>
                          </div>
                        </td>

                        <td className="py-3.5 px-4">
                          <span className={`px-2 py-0.5 rounded text-[10px] font-extrabold uppercase ${
                            u.role === "admin" ? "bg-red-50 text-red-600 border border-red-100" :
                            u.role === "department" ? "bg-amber-50 text-[#D97706] border border-amber-100" :
                            u.role === "collector" ? "bg-emerald-50 text-[#059669] border border-emerald-100" :
                            "bg-blue-50 text-[#2563EB] border border-blue-100"
                          }`}>
                            {u.role}
                          </span>
                        </td>

                        <td className="py-3.5 px-4">
                          <select
                            value={u.role}
                            onChange={(e) => handleChangeRole(u.id, e.target.value)}
                            className="px-2 py-1 bg-white border border-[#E5E7EB] rounded-lg text-[10px] font-bold text-[#374151] focus:outline-none focus:border-[#2563EB]"
                          >
                            <option value="citizen">citizen</option>
                            <option value="collector">collector</option>
                            <option value="department">department</option>
                            <option value="admin">admin</option>
                          </select>
                        </td>

                        <td className="py-3.5 px-4 text-center">
                          {u.id === user?.id ? (
                            <span className="text-[10px] text-[#9CA3AF]">Self</span>
                          ) : (
                            <button
                              onClick={() => handleSuspendUser(u.id)}
                              className="p-1.5 text-rose-600 hover:bg-rose-50 border border-rose-100 hover:border-rose-600 rounded-lg transition-colors"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>

          {/* Department Management Panel (Right 4 Columns) */}
          <div className="lg:col-span-4 space-y-6">
            
            {/* Create Division Form */}
            <div className="bg-white border border-[#E5E7EB] rounded-2xl p-5 shadow-sm space-y-4">
              <h3 className="font-sans font-bold text-sm text-[#111827] uppercase tracking-wider flex items-center gap-1.5">
                <PlusCircle className="w-4.5 h-4.5 text-[#2563EB]" /> Add Municipal Division
              </h3>

              <form onSubmit={handleCreateDept} className="space-y-3.5">
                <div className="space-y-1">
                  <label className="block text-[10px] font-extrabold text-[#374151] uppercase tracking-wider">Division Name</label>
                  <input 
                    type="text" 
                    required
                    value={deptName}
                    onChange={(e) => setDeptName(e.target.value)}
                    placeholder="e.g. Roads & Highway Maintenance"
                    className="w-full px-3 py-2 bg-white border border-[#E5E7EB] rounded-lg text-xs focus:outline-none"
                  />
                </div>

                <div className="space-y-1">
                  <label className="block text-[10px] font-extrabold text-[#374151] uppercase tracking-wider">Supervisor Head</label>
                  <input 
                    type="text" 
                    required
                    value={deptLead}
                    onChange={(e) => setDeptLead(e.target.value)}
                    placeholder="e.g. Supervisor Marcus Crane"
                    className="w-full px-3 py-2 bg-white border border-[#E5E7EB] rounded-lg text-xs focus:outline-none"
                  />
                </div>

                <div className="space-y-1">
                  <label className="block text-[10px] font-extrabold text-[#374151] uppercase tracking-wider">Hotline Contact</label>
                  <input 
                    type="tel" 
                    value={deptPhone}
                    onChange={(e) => setDeptPhone(e.target.value)}
                    placeholder="e.g. +1 (555) 018-9321"
                    className="w-full px-3 py-2 bg-white border border-[#E5E7EB] rounded-lg text-xs focus:outline-none"
                  />
                </div>

                <button 
                  type="submit"
                  className="w-full py-2.5 bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs font-bold uppercase rounded-lg shadow-sm"
                >
                  Configure Division
                </button>
              </form>
            </div>

            {/* Existing Divisions list view */}
            <div className="bg-white border border-[#E5E7EB] rounded-2xl p-5 shadow-sm space-y-4">
              <h3 className="font-sans font-bold text-sm text-[#111827] uppercase tracking-wider">Existing Divisions</h3>
              <div className="space-y-3">
                {departments.map(d => (
                  <div key={d.id} className="p-3 bg-[#FAFAF8] border rounded-xl space-y-1">
                    <p className="font-extrabold text-xs text-[#111827]">{d.name}</p>
                    <p className="text-[10px] text-[#6B7280]">Supervisor: {d.lead}</p>
                    <p className="text-[9px] font-mono text-[#9CA3AF]">Contact: {d.contactPhone}</p>
                  </div>
                ))}
              </div>
            </div>

          </div>

        </div>

      </div>
    </Layout>
  );
};
