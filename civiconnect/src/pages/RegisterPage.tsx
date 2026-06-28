import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";
import { useToast } from "../contexts/ToastContext";
import { Layout } from "../components/Layout";
import { 
  User as UserIcon, 
  Mail, 
  Phone, 
  Lock, 
  ShieldAlert, 
  Sparkles, 
  ChevronRight, 
  AlertCircle,
  Building2,
  Wrench,
  CheckCircle2
} from "lucide-react";

export const RegisterPage: React.FC = () => {
  const { register } = useAuth();
  const navigate = useNavigate();
  const toast = useToast();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [role, setRole] = useState<"citizen" | "department" | "collector">("citizen");
  const [agreeTerms, setAgreeTerms] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Simple password strength calculation
  const getPasswordStrength = () => {
    if (!password) return { label: "None", color: "bg-gray-200", width: "w-0" };
    let score = 0;
    if (password.length >= 6) score += 1;
    if (/[A-Z]/.test(password)) score += 1;
    if (/[0-9]/.test(password)) score += 1;
    if (/[^A-Za-z0-9]/.test(password)) score += 1;

    switch (score) {
      case 1:
        return { label: "Weak", color: "bg-rose-500", width: "w-1/4" };
      case 2:
        return { label: "Fair", color: "bg-amber-500", width: "w-1/2" };
      case 3:
        return { label: "Strong", color: "bg-blue-500", width: "w-3/4" };
      case 4:
        return { label: "Very Strong", color: "bg-[#059669]", width: "w-full" };
      default:
        return { label: "Weak", color: "bg-rose-500", width: "w-1/4" };
    }
  };

  const strength = getPasswordStrength();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !email || !password || !confirmPassword) {
      setError("Please fill in all required fields.");
      return;
    }
    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }
    if (!agreeTerms) {
      setError("You must agree to the Terms and Conditions.");
      return;
    }

    setError(null);
    setLoading(true);

    try {
      const payload = {
        name,
        email,
        password,
        phone,
        role,
        city: "San Francisco" // standard city for simulation
      };
      const registeredUser = await register(payload);
      
      if (registeredUser.role === "admin") navigate("/admin");
      else if (registeredUser.role === "department") navigate("/dept");
      else if (registeredUser.role === "collector") navigate("/collector");
      else navigate("/dashboard");
    } catch (err: any) {
      setError(err.message || "Registration failed. Email may already be in use.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Layout>
      <div className="flex-grow flex items-stretch min-h-[calc(100vh-4rem)]">
        {/* Left Panel - Hidden on small screens */}
        <div className="hidden lg:flex lg:w-1/2 bg-gradient-to-br from-[#2563EB] to-[#1D4ED8] p-12 flex-col justify-between text-white relative overflow-hidden">
          <div className="absolute top-0 right-0 w-96 h-96 bg-white/10 rounded-full blur-3xl -mr-20 -mt-20" />
          <div className="absolute bottom-0 left-0 w-80 h-80 bg-white/5 rounded-full blur-2xl -ml-20 -mb-20" />

          {/* Logo */}
          <div className="flex items-center gap-2 relative z-10">
            <div className="p-2 bg-white text-[#2563EB] rounded-xl shadow-md">
              <ShieldAlert className="w-5 h-5" />
            </div>
            <span className="font-sans font-extrabold text-xl tracking-tight">CiviConnect</span>
          </div>

          {/* Hero Pitch */}
          <div className="space-y-6 max-w-md relative z-10">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-white/10 rounded-full text-xs font-semibold uppercase tracking-wider">
              <Sparkles className="w-3.5 h-3.5 text-amber-300 fill-current" /> Join CiviConnect
            </div>
            <h2 className="text-4xl font-extrabold leading-tight">
              Let's Co-create Cleaner, Safer Streets
            </h2>
            <p className="text-blue-100 text-sm leading-relaxed">
              When residents report issues, departments take action, and collectors resolve. Make your contribution count, accumulate point multipliers, and help your neighbors out.
            </p>

            <div className="pt-6 border-t border-white/20 space-y-3">
              <div className="flex items-center gap-2.5 text-xs text-blue-100">
                <CheckCircle2 className="w-4 h-4 text-[#059669] fill-current text-white" />
                <span>Earn badges and recognition on local leaderboards</span>
              </div>
              <div className="flex items-center gap-2.5 text-xs text-blue-100">
                <CheckCircle2 className="w-4 h-4 text-[#059669] fill-current text-white" />
                <span>Full real-time status updates on all reports</span>
              </div>
            </div>
          </div>

          <p className="text-xs text-blue-200 relative z-10">
            &copy; {new Date().getFullYear()} CiviConnect Platform. Built with absolute integrity.
          </p>
        </div>

        {/* Right Panel - Register Card */}
        <div className="w-full lg:w-1/2 flex items-center justify-center p-4 sm:p-12 bg-[#FAFAF8]">
          <div className="w-full max-w-xl space-y-8 bg-white border border-[#E5E7EB] rounded-2xl p-6 sm:p-8 shadow-sm">
            
            {/* Header */}
            <div className="text-center space-y-2">
              <div className="lg:hidden p-2.5 bg-[#2563EB] text-white rounded-xl shadow-md inline-block mb-2">
                <ShieldAlert className="w-6 h-6" />
              </div>
              <h2 className="font-sans font-extrabold text-2xl text-[#111827]">Create Account</h2>
              <p className="text-sm text-[#6B7280]">
                Choose your community role and register to begin.
              </p>
            </div>

            {/* Error Notification Banner */}
            {error && (
              <div className="p-3.5 bg-[#FFF1F2] border border-[#FFF1F2] text-[#E11D48] rounded-xl flex items-center gap-2.5 text-sm">
                <AlertCircle className="w-5 h-5 flex-shrink-0" />
                <span className="font-medium">{error}</span>
              </div>
            )}

            {/* Form */}
            <form onSubmit={handleSubmit} className="space-y-5">
              
              {/* Full Name */}
              <div className="space-y-1">
                <label className="block text-xs font-semibold text-[#374151] uppercase tracking-wider">
                  Full Name <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-[#9CA3AF]">
                    <UserIcon className="w-4 h-4" />
                  </span>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Alex Rivera"
                    className="w-full pl-10 pr-4 py-2 bg-white border border-[#E5E7EB] rounded-lg text-sm focus:outline-none focus:border-[#2563EB]"
                  />
                </div>
              </div>

              {/* Grid of Email & Phone */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="block text-xs font-semibold text-[#374151] uppercase tracking-wider">
                    Email Address <span className="text-red-500">*</span>
                  </label>
                  <div className="relative">
                    <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-[#9CA3AF]">
                      <Mail className="w-4 h-4" />
                    </span>
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="alex@example.com"
                      className="w-full pl-10 pr-4 py-2 bg-white border border-[#E5E7EB] rounded-lg text-sm focus:outline-none focus:border-[#2563EB]"
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="block text-xs font-semibold text-[#374151] uppercase tracking-wider">
                    Phone Number
                  </label>
                  <div className="relative">
                    <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-[#9CA3AF]">
                      <Phone className="w-4 h-4" />
                    </span>
                    <input
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="+1 (555) 123-4567"
                      className="w-full pl-10 pr-4 py-2 bg-white border border-[#E5E7EB] rounded-lg text-sm focus:outline-none focus:border-[#2563EB]"
                    />
                  </div>
                </div>
              </div>

              {/* Role Selection Cards */}
              <div className="space-y-2">
                <label className="block text-xs font-semibold text-[#374151] uppercase tracking-wider">
                  Select Platform Role <span className="text-red-500">*</span>
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  {/* Citizen Card */}
                  <div 
                    onClick={() => setRole("citizen")}
                    className={`p-4 border rounded-xl cursor-pointer transition-all flex flex-col justify-between ${role === "citizen" ? "border-[#2563EB] bg-[#F0F9FF] ring-2 ring-[#2563EB]/20" : "border-[#E5E7EB] bg-white hover:bg-[#FAFAF8]"}`}
                  >
                    <div className="flex items-center justify-between mb-2">
                      <div className={`p-1.5 rounded-lg ${role === "citizen" ? "bg-[#2563EB] text-white" : "bg-[#F0F9FF] text-[#2563EB]"}`}>
                        <UserIcon className="w-4 h-4" />
                      </div>
                      {role === "citizen" && <span className="w-2.5 h-2.5 bg-[#2563EB] rounded-full" />}
                    </div>
                    <div>
                      <p className="font-bold text-xs text-[#111827]">Citizen</p>
                      <p className="text-[10px] text-[#6B7280] leading-tight mt-1">Report street hazards, earn points, and vote.</p>
                    </div>
                  </div>

                  {/* Department Official Card */}
                  <div 
                    onClick={() => setRole("department")}
                    className={`p-4 border rounded-xl cursor-pointer transition-all flex flex-col justify-between ${role === "department" ? "border-[#2563EB] bg-[#F0F9FF] ring-2 ring-[#2563EB]/20" : "border-[#E5E7EB] bg-white hover:bg-[#FAFAF8]"}`}
                  >
                    <div className="flex items-center justify-between mb-2">
                      <div className={`p-1.5 rounded-lg ${role === "department" ? "bg-[#2563EB] text-white" : "bg-[#FFFBEB] text-[#D97706]"}`}>
                        <Building2 className="w-4 h-4" />
                      </div>
                      {role === "department" && <span className="w-2.5 h-2.5 bg-[#2563EB] rounded-full" />}
                    </div>
                    <div>
                      <p className="font-bold text-xs text-[#111827]">Division Head</p>
                      <p className="text-[10px] text-[#6B7280] leading-tight mt-1">Oversee reports, assign collectors, track status.</p>
                    </div>
                  </div>

                  {/* Field Collector Card */}
                  <div 
                    onClick={() => setRole("collector")}
                    className={`p-4 border rounded-xl cursor-pointer transition-all flex flex-col justify-between ${role === "collector" ? "border-[#2563EB] bg-[#F0F9FF] ring-2 ring-[#2563EB]/20" : "border-[#E5E7EB] bg-white hover:bg-[#FAFAF8]"}`}
                  >
                    <div className="flex items-center justify-between mb-2">
                      <div className={`p-1.5 rounded-lg ${role === "collector" ? "bg-[#2563EB] text-white" : "bg-[#ECFDF5] text-[#059669]"}`}>
                        <Wrench className="w-4 h-4" />
                      </div>
                      {role === "collector" && <span className="w-2.5 h-2.5 bg-[#2563EB] rounded-full" />}
                    </div>
                    <div>
                      <p className="font-bold text-xs text-[#111827]">Field Staff</p>
                      <p className="text-[10px] text-[#6B7280] leading-tight mt-1">Execute tasks, optimize routes, upload final proof.</p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Password & Confirm */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="block text-xs font-semibold text-[#374151] uppercase tracking-wider">
                    Password <span className="text-red-500">*</span>
                  </label>
                  <div className="relative">
                    <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-[#9CA3AF]">
                      <Lock className="w-4 h-4" />
                    </span>
                    <input
                      type="password"
                      required
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="••••••••"
                      className="w-full pl-10 pr-4 py-2 bg-white border border-[#E5E7EB] rounded-lg text-sm focus:outline-none focus:border-[#2563EB]"
                    />
                  </div>
                  {password && (
                    <div className="space-y-1 pt-1.5">
                      <div className="flex justify-between items-center text-[10px]">
                        <span className="font-bold text-[#6B7280]">Strength:</span>
                        <span className="font-extrabold text-[#111827]">{strength.label}</span>
                      </div>
                      <div className="h-1 w-full bg-gray-200 rounded-full overflow-hidden">
                        <div className={`h-full ${strength.color} ${strength.width} transition-all duration-350`} />
                      </div>
                    </div>
                  )}
                </div>

                <div className="space-y-1">
                  <label className="block text-xs font-semibold text-[#374151] uppercase tracking-wider">
                    Confirm Password <span className="text-red-500">*</span>
                  </label>
                  <div className="relative">
                    <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-[#9CA3AF]">
                      <Lock className="w-4 h-4" />
                    </span>
                    <input
                      type="password"
                      required
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      placeholder="••••••••"
                      className="w-full pl-10 pr-4 py-2 bg-white border border-[#E5E7EB] rounded-lg text-sm focus:outline-none focus:border-[#2563EB]"
                    />
                  </div>
                </div>
              </div>

              {/* Terms Checkbox */}
              <div className="flex items-start">
                <input
                  type="checkbox"
                  id="agree-terms"
                  required
                  checked={agreeTerms}
                  onChange={(e) => setAgreeTerms(e.target.checked)}
                  className="w-4 h-4 mt-0.5 text-[#2563EB] border-[#E5E7EB] rounded focus:ring-[#2563EB]"
                />
                <label htmlFor="agree-terms" className="ml-2 text-xs text-[#374151] leading-relaxed">
                  I accept the{" "}
                  <a href="#" onClick={(e) => { e.preventDefault(); toast.info("You agree to contribute helpful and factual community reports."); }} className="text-[#2563EB] hover:underline font-semibold">
                    CiviConnect Citizen Pledge
                  </a>{" "}
                  and municipal data storage guidelines.
                </label>
              </div>

              {/* Submit Button */}
              <button
                type="submit"
                disabled={loading}
                className="w-full py-3 bg-[#2563EB] hover:bg-[#1D4ED8] disabled:bg-[#2563EB]/60 text-white font-bold rounded-lg shadow-sm active:scale-[0.98] transition-all text-sm flex items-center justify-center gap-2"
              >
                {loading ? "Registering account..." : "Create Account"} <ChevronRight className="w-4 h-4" />
              </button>
            </form>

            {/* Login Link */}
            <div className="text-center text-xs text-[#6B7280] font-medium border-t border-[#E5E7EB] pt-4">
              Already have an account?{" "}
              <Link to="/auth/login" className="text-[#2563EB] hover:underline font-bold">
                Sign In Instead
              </Link>
            </div>

          </div>
        </div>
      </div>
    </Layout>
  );
};
