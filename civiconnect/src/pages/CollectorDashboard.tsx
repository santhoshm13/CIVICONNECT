import React, { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";
import { useToast } from "../contexts/ToastContext";
import { Layout } from "../components/Layout";
import { api } from "../utils/api";
import { Issue } from "../types";
import { 
  Wrench, 
  MapPin, 
  CheckCircle, 
  Clock, 
  AlertTriangle, 
  Camera, 
  CheckSquare, 
  Sliders, 
  ShieldAlert, 
  Compass,
  ArrowUpRight,
  UploadCloud,
  ChevronRight
} from "lucide-react";

export const CollectorDashboard: React.FC = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const toast = useToast();

  const [tasks, setTasks] = useState<Issue[]>([]);
  const [activeTask, setActiveTask] = useState<Issue | null>(null);
  const [loading, setLoading] = useState(true);

  // Verification Checklist State
  const [safetyCheck, setSafetyCheck] = useState(false);
  const [signageCheck, setSignageCheck] = useState(false);
  const [repairComplete, setRepairComplete] = useState(false);

  // Resolve Modal State
  const [completionPhoto, setCompletionPhoto] = useState<string>("");
  const [completionRemarks, setCompletionRemarks] = useState("");
  const [resolving, setResolving] = useState(false);

  useEffect(() => {
    if (!user || user.role !== "collector") {
      navigate("/auth/login");
      return;
    }
    loadTasks();
  }, [user]);

  const loadTasks = async () => {
    try {
      setLoading(true);
      const data = await api.get<Issue[]>("/issues");
      // Filter issues assigned to this specific collector
      const assigned = data.filter(i => i.assignedTo === user?.id);
      setTasks(assigned);

      // Auto focus first active task
      const active = assigned.find(t => t.status !== "Resolved") || null;
      setActiveTask(active);
    } catch (err) {
      console.error("Failed to load tasks", err);
    } finally {
      setLoading(false);
    }
  };

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onloadend = () => {
      if (typeof reader.result === "string") {
        setCompletionPhoto(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleResolveTask = async () => {
    if (!activeTask) return;
    if (!safetyCheck || !signageCheck || !repairComplete) {
      toast.warning("Please ensure all pre-resolution safety checklists are fully verified.");
      return;
    }
    if (!completionPhoto) {
      toast.warning("Please upload a high-resolution visual proof of the physical repair completion.");
      return;
    }

    setResolving(true);
    try {
      // API call to update status to Resolved
      const resolvedIssue = await api.put<Issue>(`/issues/${activeTask.id}/status`, {
        status: "Resolved",
        remarks: completionRemarks || "Physical repairs finalized. Safety standards passed."
      });

      toast.success("Outstanding repair logged! Point multipliers credited to your technician ledger.");
      
      // Reset checklist
      setSafetyCheck(false);
      setSignageCheck(false);
      setRepairComplete(false);
      setCompletionPhoto("");
      setCompletionRemarks("");
      
      loadTasks();
    } catch (err: any) {
      toast.error(err.message || "Failed to update repair status.");
    } finally {
      setResolving(false);
    }
  };

  if (loading) {
    return (
      <Layout>
        <div className="max-w-7xl mx-auto px-4 py-12 animate-pulse space-y-6">
          <div className="h-10 bg-gray-200 rounded-lg w-1/3" />
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="h-28 bg-gray-200 rounded-xl" />
            ))}
          </div>
          <div className="h-96 bg-gray-100 rounded-2xl" />
        </div>
      </Layout>
    );
  }

  // Derived stats
  const pendingTasksCount = tasks.filter(t => t.status !== "Resolved").length;
  const completedTodayCount = tasks.filter(t => t.status === "Resolved").length;

  return (
    <Layout>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8" id="collector-cockpit">
        
        {/* Header */}
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div>
            <h1 className="font-sans font-extrabold text-2xl text-[#111827] flex items-center gap-2">
              <Wrench className="w-7 h-7 text-[#2563EB]" /> Operator Field Cockpit
            </h1>
            <p className="text-sm text-[#6B7280]">
              Logged as Lead Technician: <span className="text-[#2563EB] font-bold">{user?.name}</span>
            </p>
          </div>
          <span className="px-3.5 py-1.5 bg-[#ECFDF5] border border-emerald-100 text-[#059669] text-xs font-bold rounded-xl">
            📡 Live GPS Sync Active
          </span>
        </div>

        {/* Statistic Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="bg-white border border-[#E5E7EB] rounded-2xl p-5 shadow-sm border-l-4 border-l-[#2563EB]">
            <p className="text-xs font-bold text-[#6B7280] uppercase">Assigned Work Queue</p>
            <p className="text-3xl font-extrabold text-[#111827] mt-1 font-mono">{tasks.length}</p>
            <div className="mt-2 text-[10px] text-[#6B7280]">Total dispatched jobs.</div>
          </div>

          <div className="bg-white border border-[#E5E7EB] rounded-2xl p-5 shadow-sm border-l-4 border-l-[#D97706]">
            <p className="text-xs font-bold text-[#6B7280] uppercase">Active Outages</p>
            <p className="text-3xl font-extrabold text-[#D97706] mt-1 font-mono">{pendingTasksCount}</p>
            <div className="mt-2 text-[10px] text-[#6B7280]">Needs immediate physical repairs.</div>
          </div>

          <div className="bg-white border border-[#E5E7EB] rounded-2xl p-5 shadow-sm border-l-4 border-l-[#059669]">
            <p className="text-xs font-bold text-[#6B7280] uppercase">Completed Shifts</p>
            <p className="text-3xl font-extrabold text-[#059669] mt-1 font-mono">{completedTodayCount}</p>
            <div className="mt-2 text-[10px] text-[#6B7280]">Asphalt laying / light fixing done.</div>
          </div>

          <div className="bg-white border border-[#E5E7EB] rounded-2xl p-5 shadow-sm border-l-4 border-l-[#7C3AED]">
            <p className="text-xs font-bold text-[#6B7280] uppercase">Technician Multiplier</p>
            <p className="text-3xl font-extrabold text-[#7C3AED] mt-1 font-mono">1.5x</p>
            <div className="mt-2 text-[10px] text-[#6B7280]">Bonus active for high-priority roads.</div>
          </div>
        </div>

        {/* Main Work Split Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          
          {/* List of Dispatched Tasks (Left 4 Columns) */}
          <div className="lg:col-span-4 space-y-4">
            <h3 className="font-bold text-base text-[#111827] uppercase tracking-wider">Optimized Sequence Route</h3>
            
            {tasks.length === 0 ? (
              <div className="p-8 text-center bg-white border border-dashed rounded-2xl text-[#6B7280]">
                All clear! No current tasks assigned to you. Enjoy your rest!
              </div>
            ) : (
              <div className="space-y-3">
                {tasks.map((task, idx) => {
                  const isActive = activeTask && activeTask.id === task.id;
                  const isResolved = task.status === "Resolved";

                  return (
                    <div 
                      key={task.id}
                      onClick={() => !isResolved && setActiveTask(task)}
                      className={`p-4 border rounded-2xl cursor-pointer transition-all flex items-start gap-3 relative ${
                        isActive 
                          ? "border-[#2563EB] bg-[#F0F9FF] ring-2 ring-[#2563EB]/10" 
                          : isResolved 
                            ? "bg-[#FAFAF8] border-[#E5E7EB] opacity-60 pointer-events-none" 
                            : "bg-white border-[#E5E7EB] hover:bg-[#FAFAF8]"
                      }`}
                    >
                      <span className="absolute right-3 top-3 text-[10px] font-mono font-bold text-[#9CA3AF]">
                        Route {idx + 1}
                      </span>
                      <div className={`p-2 rounded-xl text-xs font-bold ${isActive ? "bg-[#2563EB] text-white" : "bg-gray-100 text-gray-700"}`}>
                        {idx + 1}
                      </div>
                      <div className="space-y-1 text-xs">
                        <p className="font-extrabold text-[#111827] line-clamp-1">{task.title}</p>
                        <p className="text-[#6B7280] flex items-center gap-1">
                          <MapPin className="w-3 h-3 text-[#2563EB]" /> {task.location}
                        </p>
                        <div className="flex gap-2 items-center pt-1">
                          <span className="px-2 py-0.5 bg-red-50 text-rose-700 rounded border text-[9px] font-extrabold uppercase">
                            {task.priority}
                          </span>
                          <span className={`px-2 py-0.5 text-[9px] rounded font-bold uppercase ${
                            isResolved ? "bg-[#ECFDF5] text-[#059669]" : "bg-[#FFFBEB] text-[#D97706]"
                          }`}>
                            {task.status}
                          </span>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Active Job Inspector & Checklist Panel (Right 8 Columns) */}
          <div className="lg:col-span-8">
            {activeTask ? (
              <div className="bg-white border border-[#E5E7EB] rounded-2xl p-6 sm:p-8 space-y-6">
                
                {/* Task Meta details */}
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 border-b pb-4 border-[#FAFAF8]">
                  <div className="space-y-1">
                    <span className="text-[10px] font-extrabold text-[#2563EB] uppercase tracking-wider">
                      Target Job Details
                    </span>
                    <h3 className="font-sans font-extrabold text-xl text-[#111827]">{activeTask.title}</h3>
                    <p className="text-xs text-[#374151] flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5 text-[#2563EB]" /> {activeTask.location}
                    </p>
                  </div>
                  <Link 
                    to={`/issues/${activeTask.id}`}
                    className="text-xs text-[#2563EB] hover:underline font-bold inline-flex items-center gap-0.5"
                  >
                    Examine Full History <ArrowUpRight className="w-4 h-4" />
                  </Link>
                </div>

                {/* Pre-Resolution Safety checklist */}
                <div className="space-y-3.5 bg-[#FAFAF8] border border-[#E5E7EB] rounded-2xl p-5">
                  <span className="block text-xs font-bold text-[#6B7280] uppercase tracking-wider flex items-center gap-1.5 text-[#D97706]">
                    <AlertTriangle className="w-4.5 h-4.5" /> Pre-Resolution Compliance Protocol
                  </span>
                  
                  <div className="space-y-3">
                    <label className="flex items-start gap-2.5 text-xs font-medium cursor-pointer select-none">
                      <input 
                        type="checkbox" 
                        checked={safetyCheck}
                        onChange={(e) => setSafetyCheck(e.target.checked)}
                        className="w-4.5 h-4.5 mt-0.5 accent-[#2563EB]"
                      />
                      <div>
                        <p className="font-bold text-[#111827]">Personal Protective Safety Gear Configured</p>
                        <p className="text-[#6B7280]">Fitted with certified high-visibility safety vest, helmet, protective gloves, and steel-toed boots.</p>
                      </div>
                    </label>

                    <label className="flex items-start gap-2.5 text-xs font-medium cursor-pointer select-none">
                      <input 
                        type="checkbox" 
                        checked={signageCheck}
                        onChange={(e) => setSignageCheck(e.target.checked)}
                        className="w-4.5 h-4.5 mt-0.5 accent-[#2563EB]"
                      />
                      <div>
                        <p className="font-bold text-[#111827]">Warning Signage & Road Cones Erected</p>
                        <p className="text-[#6B7280]">Configured traffic barricades to safeguard neighborhood residents and passing transit vehicles.</p>
                      </div>
                    </label>

                    <label className="flex items-start gap-2.5 text-xs font-medium cursor-pointer select-none">
                      <input 
                        type="checkbox" 
                        checked={repairComplete}
                        onChange={(e) => setRepairComplete(e.target.checked)}
                        className="w-4.5 h-4.5 mt-0.5 accent-[#2563EB]"
                      />
                      <div>
                        <p className="font-bold text-[#111827]">Asphalt / Infrastructure Repaired to Standard</p>
                        <p className="text-[#6B7280]">Fitted materials compacted, sealed, and swept. Passed the physical level-plane alignment checks.</p>
                      </div>
                    </label>
                  </div>
                </div>

                {/* Resolution Form uploads */}
                <div className="space-y-4">
                  <span className="block text-xs font-bold text-[#6B7280] uppercase tracking-wider">Upload Repair Completion Evidence</span>
                  
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {/* Drag & drop completions */}
                    <div className="border-2 border-dashed rounded-xl p-5 text-center cursor-pointer relative bg-[#FAFAF8]">
                      <input 
                        type="file" 
                        accept="image/*"
                        onChange={handlePhotoUpload}
                        className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                      />
                      {completionPhoto ? (
                        <div className="relative aspect-video rounded-lg overflow-hidden border">
                          <img src={completionPhoto} alt="Complete proof" className="w-full h-full object-cover" />
                        </div>
                      ) : (
                        <div className="space-y-2">
                          <UploadCloud className="w-8 h-8 text-[#2563EB] mx-auto" />
                          <p className="font-bold text-xs">Upload Completion Photo</p>
                          <p className="text-[10px] text-[#6B7280]">Physical proof showing finalized repair on site.</p>
                        </div>
                      )}
                    </div>

                    {/* Completion Remarks */}
                    <div className="space-y-2 text-xs">
                      <label className="block font-bold text-[#6B7280] uppercase tracking-wider">Operator Resolution Remarks</label>
                      <textarea 
                        value={completionRemarks}
                        onChange={(e) => setCompletionRemarks(e.target.value)}
                        placeholder="Detail asphalt layers utilized, repairs completed, and surrounding cleanups finalized."
                        rows={4}
                        className="w-full px-3 py-2 bg-white border border-[#E5E7EB] rounded-lg text-xs focus:outline-none focus:border-[#2563EB]"
                      />
                    </div>
                  </div>
                </div>

                {/* Commit Button */}
                <button
                  type="button"
                  onClick={handleResolveTask}
                  disabled={resolving}
                  className="w-full py-3 bg-[#059669] hover:bg-[#047857] disabled:bg-[#059669]/60 text-white text-xs font-extrabold uppercase tracking-widest rounded-xl shadow-md transition-transform active:scale-98 flex items-center justify-center gap-1.5"
                >
                  {resolving ? "Filing report..." : "Submit Completion Proof"} <CheckCircle className="w-4 h-4" />
                </button>

              </div>
            ) : (
              <div className="bg-white border rounded-2xl p-16 text-center text-[#6B7280] space-y-3">
                <CheckCircle className="w-12 h-12 text-[#059669] mx-auto" />
                <h3 className="font-bold text-lg text-[#111827]">Shift schedule cleared!</h3>
                <p className="text-xs">No active repair outages currently assigned to your crew. Enjoy your shift breakdown!</p>
              </div>
            )}
          </div>

        </div>

      </div>
    </Layout>
  );
};
