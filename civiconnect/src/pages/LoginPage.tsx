import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";
import { useToast } from "../contexts/ToastContext";
import { Layout } from "../components/Layout";
import { 
  Mail, 
  Lock, 
  Eye, 
  EyeOff, 
  ShieldAlert, 
  Sparkles, 
  User as UserIcon, 
  Wrench, 
  Building2,
  ChevronRight,
  AlertCircle
} from "lucide-react";

export const LoginPage: React.FC = () => {
  const { login } = useAuth();
  const navigate = useNavigate();
  const toast = useToast();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [rememberMe, setRememberMe] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) {
      setError("Please fill in all fields.");
      return;
    }
    setError(null);
    setLoading(true);
    try {
      const loggedInUser = await login(email, password);
      
      // Navigate based on user role
      if (loggedInUser.role === "admin") navigate("/admin");
      else if (loggedInUser.role === "department") navigate("/dept");
      else if (loggedInUser.role === "collector") navigate("/collector");
      else navigate("/dashboard");
    } catch (err: any) {
      setError(err.message || "Failed to log in. Please check your credentials.");
    } finally {
      setLoading(false);
    }
  };

  // Quick Sign-In helper for seamless testing
  const handleDemoSignIn = async (demoEmail: string) => {
    setError(null);
    setLoading(true);
    try {
      const loggedInUser = await login(demoEmail, "password123");
      if (loggedInUser.role === "admin") navigate("/admin");
      else if (loggedInUser.role === "department") navigate("/dept");
      else if (loggedInUser.role === "collector") navigate("/collector");
      else navigate("/dashboard");
    } catch (err: any) {
      setError(err.message || "Demo login failed.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Layout>
      <div className="flex-grow flex items-stretch min-h-[calc(100vh-4rem)]">
        {/* Left Panel - Hidden on small screens */}
        <div className="hidden lg:flex lg:w-1/2 bg-gradient-to-br from-[#2563EB] to-[#1D4ED8] p-12 flex-col justify-between text-white relative overflow-hidden">
          {/* Ambient graphic background circles */}
          <div className="absolute top-0 right-0 w-96 h-96 bg-white/10 rounded-full blur-3xl -mr-20 -mt-20" />
          <div className="absolute bottom-0 left-0 w-80 h-80 bg-white/5 rounded-full blur-2xl -ml-20 -mb-20" />

          {/* Logo & Platform Info */}
          <div className="flex items-center gap-2 relative z-10">
            <div className="p-2 bg-white text-[#2563EB] rounded-xl shadow-md">
              <ShieldAlert className="w-5 h-5" />
            </div>
            <span className="font-sans font-extrabold text-xl tracking-tight">CiviConnect</span>
          </div>

          {/* Hero Pitch */}
          <div className="space-y-6 max-w-md relative z-10">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-white/10 rounded-full text-xs font-semibold uppercase tracking-wider">
              <Sparkles className="w-3.5 h-3.5 text-amber-300 fill-current" /> Community Led Resolution
            </div>
            <h2 className="text-4xl font-extrabold leading-tight">
              Empowering Cities Through Active Citizenship
            </h2>
            <p className="text-blue-100 text-sm leading-relaxed">
              Every upvote counts, every reported pothole is mapped, and every municipal department is connected. Join thousands of citizens making neighborhoods pristine.
            </p>

            {/* Testimonial Quote */}
            <div className="pt-6 border-t border-white/20 space-y-2">
              <p className="text-xs italic text-blue-100">
                "Reporting streetlight blackouts took less than a minute. They resolved it in 2 days!"
              </p>
              <p className="text-xs font-bold text-white">- Jameson R., Resident</p>
            </div>
          </div>

          {/* Copyright/Footer note */}
          <p className="text-xs text-blue-200 relative z-10">
            &copy; {new Date().getFullYear()} CiviConnect Platform. Built with absolute integrity.
          </p>
        </div>

        {/* Right Panel - Login Card */}
        <div className="w-full lg:w-1/2 flex items-center justify-center p-6 sm:p-12 bg-[#FAFAF8]">
          <div className="w-full max-w-md space-y-8 bg-white border border-[#E5E7EB] rounded-2xl p-6 sm:p-8 shadow-sm">
            <div className="text-center space-y-2">
              <div className="lg:hidden p-2.5 bg-[#2563EB] text-white rounded-xl shadow-md inline-block mb-2">
                <ShieldAlert className="w-6 h-6" />
              </div>
              <h2 className="font-sans font-extrabold text-2xl text-[#111827]">Welcome Back</h2>
              <p className="text-sm text-[#6B7280]">
                Sign in to manage and view community civic reports.
              </p>
            </div>

            {/* Error Notification Banner */}
            {error && (
              <div className="p-3.5 bg-[#FFF1F2] border border-[#FFF1F2] text-[#E11D48] rounded-xl flex items-center gap-2.5 text-sm animate-in fade-in slide-in-from-top-1 duration-150">
                <AlertCircle className="w-5 h-5 flex-shrink-0" />
                <span className="font-medium">{error}</span>
              </div>
            )}

            {/* Login Form */}
            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Email Input */}
              <div className="space-y-1">
                <label className="block text-xs font-semibold text-[#374151] uppercase tracking-wider">
                  Email Address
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
                    placeholder="you@example.com"
                    className="w-full pl-10 pr-4 py-2.5 bg-white border border-[#E5E7EB] rounded-lg text-sm focus:outline-none focus:border-[#2563EB] transition-colors"
                  />
                </div>
              </div>

              {/* Password Input */}
              <div className="space-y-1">
                <div className="flex justify-between">
                  <label className="block text-xs font-semibold text-[#374151] uppercase tracking-wider">
                    Password
                  </label>
                  <Link 
                    to="/auth/login" 
                    onClick={() => toast.info("Please sign in with one of our Quick Demo Accounts below! Password reset is simulated.")}
                    className="text-xs text-[#2563EB] hover:underline font-semibold"
                  >
                    Forgot Password?
                  </Link>
                </div>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-[#9CA3AF]">
                    <Lock className="w-4 h-4" />
                  </span>
                  <input
                    type={showPassword ? "text" : "password"}
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full pl-10 pr-10 py-2.5 bg-white border border-[#E5E7EB] rounded-lg text-sm focus:outline-none focus:border-[#2563EB] transition-colors"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute inset-y-0 right-0 pr-3 flex items-center text-[#9CA3AF] hover:text-[#2563EB]"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              {/* Remember Me */}
              <div className="flex items-center">
                <input
                  type="checkbox"
                  id="remember-me"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="w-4 h-4 text-[#2563EB] border-[#E5E7EB] rounded focus:ring-[#2563EB]"
                />
                <label htmlFor="remember-me" className="ml-2 text-xs font-semibold text-[#374151] select-none">
                  Keep me signed in
                </label>
              </div>

              {/* Submit Button */}
              <button
                type="submit"
                disabled={loading}
                className="w-full py-3 bg-[#2563EB] hover:bg-[#1D4ED8] disabled:bg-[#2563EB]/60 text-white font-bold rounded-lg shadow-sm active:scale-[0.98] transition-all text-sm flex items-center justify-center gap-2"
              >
                {loading ? "Authenticating..." : "Sign In"} <ChevronRight className="w-4 h-4" />
              </button>
            </form>

            {/* Register Toggle Link */}
            <div className="text-center text-xs text-[#6B7280] font-medium border-t border-[#E5E7EB] pt-4">
              Don't have an account yet?{" "}
              <Link to="/auth/register" className="text-[#2563EB] hover:underline font-bold">
                Create Citizen Account
              </Link>
            </div>

            {/* Quick Demo Accounts Grid (Super polished touch for easy debugging) */}
            <div className="space-y-3 pt-2">
              <span className="block text-[10px] font-extrabold text-[#6B7280] uppercase tracking-widest text-center">
                Quick Demo Access (One-Click Log In)
              </span>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => handleDemoSignIn("citizen@civiconnect.org")}
                  className="p-2 bg-[#F0F9FF] border border-blue-100 hover:border-[#2563EB] rounded-xl text-left text-[#2563EB] transition-all flex items-center gap-1.5"
                >
                  <UserIcon className="w-3.5 h-3.5" />
                  <div className="text-[10px] leading-tight">
                    <p className="font-bold">Citizen Role</p>
                    <p className="text-[#6B7280] truncate">citizen@civiconnect.org</p>
                  </div>
                </button>
                <button
                  type="button"
                  onClick={() => handleDemoSignIn("dept@civiconnect.org")}
                  className="p-2 bg-[#FFFBEB] border border-amber-100 hover:border-[#D97706] rounded-xl text-left text-[#D97706] transition-all flex items-center gap-1.5"
                >
                  <Building2 className="w-3.5 h-3.5" />
                  <div className="text-[10px] leading-tight">
                    <p className="font-bold">Dept Official</p>
                    <p className="text-[#6B7280] truncate">dept@civiconnect.org</p>
                  </div>
                </button>
                <button
                  type="button"
                  onClick={() => handleDemoSignIn("collector@civiconnect.org")}
                  className="p-2 bg-[#ECFDF5] border border-emerald-100 hover:border-[#059669] rounded-xl text-left text-[#059669] transition-all flex items-center gap-1.5"
                >
                  <Wrench className="w-3.5 h-3.5" />
                  <div className="text-[10px] leading-tight">
                    <p className="font-bold">Collector Role</p>
                    <p className="text-[#6B7280] truncate">collector@civiconnect.org</p>
                  </div>
                </button>
                <button
                  type="button"
                  onClick={() => handleDemoSignIn("admin@civiconnect.org")}
                  className="p-2 bg-[#F5F3FF] border border-violet-100 hover:border-[#7C3AED] rounded-xl text-left text-[#7C3AED] transition-all flex items-center gap-1.5"
                >
                  <ShieldAlert className="w-3.5 h-3.5" />
                  <div className="text-[10px] leading-tight">
                    <p className="font-bold">Super Admin</p>
                    <p className="text-[#6B7280] truncate">admin@civiconnect.org</p>
                  </div>
                </button>
              </div>
            </div>

          </div>
        </div>
      </div>
    </Layout>
  );
};
