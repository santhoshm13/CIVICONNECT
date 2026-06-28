import React, { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";
import { Layout } from "../components/Layout";
import { 
  ShieldAlert, 
  MapPin, 
  CheckCircle2, 
  Users, 
  Clock, 
  ArrowRight, 
  Check, 
  Sparkles,
  PhoneCall,
  HardHat,
  Droplet,
  Lightbulb,
  Trash2,
  AlertTriangle,
  Trees,
  Bus
} from "lucide-react";
import { motion } from "motion/react";

export const LandingPage: React.FC = () => {
  const { user } = useAuth();
  const navigate = useNavigate();

  // Simulated count-up animation states
  const [resolvedCount, setResolvedCount] = useState(0);
  const [citiesCount, setCitiesCount] = useState(0);
  const [citizensCount, setCitizensCount] = useState(0);

  useEffect(() => {
    // Graceful counting simulation
    const duration = 1500;
    const steps = 50;
    const stepTime = duration / steps;
    let step = 0;

    const timer = setInterval(() => {
      step++;
      setResolvedCount(Math.min(Math.floor((12450 / steps) * step), 12450));
      setCitiesCount(Math.min(Math.floor((24 / steps) * step), 24));
      setCitizensCount(Math.min(Math.floor((8930 / steps) * step), 8930));

      if (step >= steps) {
        clearInterval(timer);
      }
    }, stepTime);

    return () => clearInterval(timer);
  }, []);

  const features = [
    {
      icon: <MapPin className="w-6 h-6 text-[#2563EB]" />,
      bg: "bg-[#F0F9FF]",
      title: "Google Maps Picking",
      description: "Pinpoint issue locations instantly on the interactive map with automatic street address resolving."
    },
    {
      icon: <CheckCircle2 className="w-6 h-6 text-[#059669]" />,
      bg: "bg-[#ECFDF5]",
      title: "Community Verification",
      description: "Harness community consensus. Citizens upvote and verify reports to prioritize urgent public hazards."
    },
    {
      icon: <Clock className="w-6 h-6 text-[#D97706]" />,
      bg: "bg-[#FFFBEB]",
      title: "Status Timeline Tracking",
      description: "Real-time visual timeline showing each issue's journey from submission to dispatch and final resolution."
    },
    {
      icon: <Users className="w-6 h-6 text-[#7C3AED]" />,
      bg: "bg-[#F5F3FF]",
      title: "Department Coordination",
      description: "Issues automatically route to specialized departments like Public Works, Water Sewage, and Power."
    },
    {
      icon: <AwardIcon className="w-6 h-6 text-[#2563EB]" />,
      bg: "bg-[#F0F9FF]",
      title: "Citizen Gamification",
      description: "Earn experience points, unlock achievement badges, and climb the civic leaderboard by helping your city."
    },
    {
      icon: <ShieldAlert className="w-6 h-6 text-[#E11D48]" />,
      bg: "bg-[#FFF1F2]",
      title: "Anonymous Protection",
      description: "Toggle citizen anonymity for sensitive neighborhood issues while still receiving updates on resolution."
    }
  ];

  const steps = [
    {
      num: "01",
      title: "Spot and Snap",
      description: "Identify a local hazard, take a photo, select its category, and pin it on our interactive map."
    },
    {
      num: "02",
      title: "Community Backing",
      description: "The neighborhood upvotes and verifies the issue, automatically escalating priority levels to city departments."
    },
    {
      num: "03",
      title: "Department Resolve",
      description: "Assigned field collectors patch, rewire, or clean the site, uploading image proof of resolution directly to you."
    }
  ];

  const categories = [
    { name: "Roads & Pavement", icon: <HardHat className="w-5 h-5" />, color: "text-[#2563EB]", bg: "bg-[#F0F9FF]", desc: "Potholes, cracks, and safety barriers" },
    { name: "Water Supply", icon: <Droplet className="w-5 h-5" />, color: "text-[#059669]", bg: "bg-[#ECFDF5]", desc: "Water bursts, pipeline leaks, or clogs" },
    { name: "Electricity & Grid", icon: <Lightbulb className="w-5 h-5" />, color: "text-[#D97706]", bg: "bg-[#FFFBEB]", desc: "Broken streetlights, blackouts, lines" },
    { name: "Sanitation", icon: <Trash2 className="w-5 h-5" />, color: "text-[#E11D48]", bg: "bg-[#FFF1F2]", desc: "Overflowing trash bins, illegal dumping" },
    { name: "Public Safety", icon: <AlertTriangle className="w-5 h-5" />, color: "text-[#7C3AED]", bg: "bg-[#F5F3FF]", desc: "Hazards, structural damage, security" },
    { name: "Parks & Greenery", icon: <Trees className="w-5 h-5" />, color: "text-emerald-700", bg: "bg-emerald-50", desc: "Damaged playgrounds, fallen trees" },
    { name: "Transport & Signs", icon: <Bus className="w-5 h-5" />, color: "text-blue-700", bg: "bg-blue-50", desc: "Damaged bus stops, broken traffic signs" },
    { name: "Other Hazards", icon: <ShieldAlert className="w-5 h-5" />, color: "text-gray-700", bg: "bg-gray-100", desc: "Miscellaneous municipal complaints" }
  ];

  const testimonials = [
    {
      quote: "CiviConnect solved a deep pothole on our school crosswalk within 48 hours of posting! Watching the status move to 'Resolved' felt so empowering.",
      author: "Samantha Harris",
      role: "Parent & Teacher",
      city: "Mission District",
      stars: 5,
      avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=120&auto=format&fit=crop&q=80"
    },
    {
      quote: "As a field engineer, having optimized routes and clear photos before arriving saves hours of guesswork. It makes municipal work highly rewarding.",
      author: "Carlos Mendez",
      role: "Field Collector",
      city: "Guerrero Street",
      stars: 5,
      avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=120&auto=format&fit=crop&q=80"
    },
    {
      quote: "Seeing the community verify issues together creates high-fidelity results. CiviConnect brings civic trust and transparency back to our city.",
      author: "Jameson Reynolds",
      role: "Community Planner",
      city: "Dolores Park",
      stars: 5,
      avatar: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=120&auto=format&fit=crop&q=80"
    }
  ];

  return (
    <Layout>
      {/* Hero Section */}
      <section className="relative px-4 sm:px-8 lg:px-16 pt-16 pb-20 md:pt-24 md:pb-28 overflow-hidden bg-gradient-to-b from-[#F0F9FF]/50 to-transparent">
        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          
          {/* Hero Left Text */}
          <div className="lg:col-span-6 space-y-6 text-center lg:text-left">
            <div className="inline-flex items-center gap-1.5 px-3.5 py-1.5 bg-[#F0F9FF] border border-[#2563EB]/20 rounded-full text-[#2563EB] text-xs font-semibold uppercase tracking-wider">
              <Sparkles className="w-4 h-4 fill-current text-[#2563EB]" /> Next-Gen Civic Platform
            </div>
            <h1 className="font-sans font-extrabold text-4xl sm:text-5xl lg:text-6xl text-[#111827] tracking-tight leading-tight">
              Rebuilding Trust,<br />
              <span className="text-[#2563EB]">One Fix At A Time</span>
            </h1>
            <p className="text-[#374151] text-lg sm:text-xl leading-relaxed max-w-xl mx-auto lg:mx-0">
              CiviConnect bridges the gap between active citizens and local government. Report potholes, dark streets, or broken pipes and watch city departments resolve them in real-time.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-4">
              <Link 
                to={user ? "/report" : "/auth/register"}
                className="w-full sm:w-auto px-8 py-4 bg-[#2563EB] hover:bg-[#1D4ED8] text-white font-bold rounded-lg shadow-lg hover:shadow-xl transition-all text-center flex items-center justify-center gap-2 active:scale-95"
              >
                Get Started Free <ArrowRight className="w-5 h-5" />
              </Link>
              <Link 
                to="/map"
                className="w-full sm:w-auto px-8 py-4 bg-white border border-[#E5E7EB] text-[#374151] hover:text-[#2563EB] hover:bg-[#FAFAF8] font-bold rounded-lg shadow-sm transition-all text-center flex items-center justify-center gap-2"
              >
                View Live Map
              </Link>
            </div>
          </div>

          {/* Hero Right Visual (CSS Styled Dashboard Mockup) */}
          <div className="lg:col-span-6">
            <motion.div 
              className="relative bg-white border border-[#E5E7EB] rounded-2xl shadow-2xl p-6 overflow-hidden max-w-lg mx-auto lg:max-w-none"
              whileHover={{ y: -4 }}
              transition={{ duration: 0.3 }}
            >
              <div className="flex items-center justify-between border-b border-[#E5E7EB] pb-4 mb-4">
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full bg-rose-500" />
                  <div className="w-3 h-3 rounded-full bg-amber-400" />
                  <div className="w-3 h-3 rounded-full bg-emerald-500" />
                </div>
                <div className="px-3 py-1 bg-[#F5F3FF] text-[#7C3AED] rounded-full text-xs font-semibold">
                  Guerrero Street Community Board
                </div>
              </div>

              {/* Sample Issue Card Mockup inside Dashboard Preview */}
              <div className="space-y-4">
                <div className="flex items-start gap-4 p-4 bg-[#FAFAF8] border border-[#E5E7EB] rounded-xl">
                  <img 
                    src="https://images.unsplash.com/photo-1515162305285-0293e4767cc2?w=150&auto=format&fit=crop&q=80" 
                    alt="Pothole" 
                    className="w-16 h-16 rounded-lg object-cover"
                  />
                  <div className="flex-grow space-y-1">
                    <div className="flex justify-between">
                      <span className="px-2.5 py-0.5 bg-[#FFFBEB] text-[#D97706] text-[10px] font-bold uppercase rounded-full">Roads &bull; High Priority</span>
                      <span className="text-xs text-[#6B7280]">Just now</span>
                    </div>
                    <h4 className="font-bold text-sm text-[#111827]">Deep Pothole at Guerrero Crossing</h4>
                    <p className="text-xs text-[#374151] line-clamp-1">Swerve hazards, reported by Alex Rivera...</p>
                  </div>
                </div>

                {/* Simulated resolution timeline */}
                <div className="space-y-2 pt-2">
                  <span className="text-xs font-bold text-[#6B7280] uppercase tracking-wider">Resolution Progress</span>
                  <div className="flex items-center gap-2">
                    <div className="flex-grow bg-[#E5E7EB] h-2.5 rounded-full overflow-hidden">
                      <div className="bg-[#059669] h-full rounded-full" style={{ width: "70%" }} />
                    </div>
                    <span className="text-xs font-semibold text-[#059669]">70% (In Progress)</span>
                  </div>
                </div>

                {/* Mini Active Feed Simulation */}
                <div className="bg-[#F0F9FF] border border-[#F0F9FF] rounded-xl p-3 text-xs text-[#2563EB] font-medium flex items-center justify-between">
                  <span>Carlos Mendez (Field Collector) assigned to patch</span>
                  <span className="px-2 py-0.5 bg-white text-[10px] font-bold rounded-lg shadow-sm">DISPATCHED</span>
                </div>
              </div>
            </motion.div>
          </div>

        </div>
      </section>

      {/* Statistics Section with Count Up */}
      <section className="bg-white border-y border-[#E5E7EB] py-12 px-4 sm:px-8 lg:px-16 relative z-10">
        <div className="max-w-7xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
          <div>
            <p className="text-3xl sm:text-4xl font-extrabold text-[#2563EB] font-mono">{resolvedCount}+</p>
            <p className="text-sm font-semibold text-[#6B7280] mt-1">Issues Resolved</p>
          </div>
          <div>
            <p className="text-3xl sm:text-4xl font-extrabold text-[#059669] font-mono">{citiesCount}</p>
            <p className="text-sm font-semibold text-[#6B7280] mt-1">Active Cities</p>
          </div>
          <div>
            <p className="text-3xl sm:text-4xl font-extrabold text-[#7C3AED] font-mono">{citizensCount}+</p>
            <p className="text-sm font-semibold text-[#6B7280] mt-1">Active Citizens</p>
          </div>
          <div>
            <p className="text-3xl sm:text-4xl font-extrabold text-[#D97706] font-mono">3.2 Days</p>
            <p className="text-sm font-semibold text-[#6B7280] mt-1">Avg. Resolution Time</p>
          </div>
        </div>
      </section>

      {/* Features Grid Section */}
      <section className="py-24 px-4 sm:px-8 lg:px-16 bg-[#FAFAF8]">
        <div className="max-w-7xl mx-auto space-y-16">
          <div className="text-center max-w-3xl mx-auto space-y-4">
            <h2 className="font-sans font-extrabold text-3xl sm:text-4xl text-[#111827] tracking-tight">
              Powerful Tools For Active Citizenship
            </h2>
            <p className="text-[#374151] text-base sm:text-lg">
              CiviConnect is packed with enterprise-grade features tailored to fit the exact requirements of public sector collaboration and high-fidelity civic action.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {features.map((f, i) => (
              <div 
                key={i} 
                className="bg-white border border-[#E5E7EB] rounded-2xl p-6 shadow-sm hover:shadow-md transition-shadow hover:-translate-y-1 transition-transform duration-200"
              >
                <div className={`p-3 ${f.bg} rounded-xl inline-block mb-4`}>
                  {f.icon}
                </div>
                <h3 className="font-bold text-lg text-[#111827] mb-2">{f.title}</h3>
                <p className="text-[#374151] text-sm leading-relaxed">{f.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works Section */}
      <section className="py-24 px-4 sm:px-8 lg:px-16 bg-white border-t border-[#E5E7EB]">
        <div className="max-w-7xl mx-auto space-y-16">
          <div className="text-center max-w-2xl mx-auto space-y-4">
            <h2 className="font-sans font-extrabold text-3xl text-[#111827]">
              How CiviConnect Works
            </h2>
            <p className="text-[#374151]">
              A three-step loop that transforms individual complaints into verified, actionable municipal milestones.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-12 relative">
            {steps.map((s, idx) => (
              <div key={idx} className="space-y-4 text-center md:text-left relative">
                <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-[#F0F9FF] text-[#2563EB] font-bold text-lg font-mono">
                  {s.num}
                </div>
                <h3 className="font-bold text-xl text-[#111827]">{s.title}</h3>
                <p className="text-[#374151] text-sm leading-relaxed">{s.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Showcase Categories Section */}
      <section className="py-24 px-4 sm:px-8 lg:px-16 bg-[#FAFAF8] border-t border-[#E5E7EB]">
        <div className="max-w-7xl mx-auto space-y-16">
          <div className="text-center max-w-2xl mx-auto space-y-4">
            <h2 className="font-sans font-extrabold text-3xl text-[#111827]">
              Browse Issue Categories
            </h2>
            <p className="text-[#374151]">
              Report any of these municipal concerns directly to dispatch teams and local officials.
            </p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-6">
            {categories.map((c, i) => (
              <div 
                key={i} 
                onClick={() => navigate(`/map?category=${c.name}`)}
                className="bg-white border border-[#E5E7EB] hover:border-[#2563EB] rounded-2xl p-5 shadow-sm hover:shadow-md cursor-pointer transition-all duration-200 group"
              >
                <div className={`p-3.5 ${c.bg} ${c.color} rounded-xl inline-block mb-3 group-hover:scale-105 transition-transform`}>
                  {c.icon}
                </div>
                <h3 className="font-bold text-sm text-[#111827] mb-1">{c.name}</h3>
                <p className="text-xs text-[#6B7280] leading-relaxed">{c.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-24 px-4 sm:px-8 lg:px-16 bg-white border-t border-[#E5E7EB]">
        <div className="max-w-7xl mx-auto space-y-16">
          <div className="text-center max-w-2xl mx-auto space-y-4">
            <h2 className="font-sans font-extrabold text-3xl text-[#111827]">
              Loved By Neighborhoods Everywhere
            </h2>
            <p className="text-[#374151]">
              Hear how citizens, community volunteers, and field staff are using CiviConnect to beautify cities.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {testimonials.map((t, i) => (
              <div key={i} className="bg-[#FAFAF8] border border-[#E5E7EB] rounded-2xl p-6 relative">
                <div className="flex items-center gap-3 mb-4">
                  <img src={t.avatar} alt={t.author} className="w-11 h-11 rounded-full object-cover border" />
                  <div>
                    <h4 className="font-bold text-sm text-[#111827]">{t.author}</h4>
                    <p className="text-xs text-[#6B7280]">{t.role} &bull; {t.city}</p>
                  </div>
                </div>
                <div className="flex gap-0.5 mb-3">
                  {Array.from({ length: t.stars }).map((_, sIdx) => (
                    <Check key={sIdx} className="w-4 h-4 text-amber-500 fill-current" />
                  ))}
                </div>
                <p className="text-[#374151] text-sm leading-relaxed italic">
                  "{t.quote}"
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Map Preview Section */}
      <section className="py-20 px-4 sm:px-8 lg:px-16 bg-gradient-to-t from-[#F0F9FF]/30 to-transparent border-t border-[#E5E7EB]">
        <div className="max-w-5xl mx-auto text-center space-y-8">
          <h2 className="font-sans font-extrabold text-3xl text-[#111827]">
            Ready To Make A Difference?
          </h2>
          <p className="text-[#374151] text-base sm:text-lg max-w-xl mx-auto">
            Take a look at the live interactive CiviConnect map. View reports around your block or report a new one.
          </p>
          
          <div className="relative rounded-2xl overflow-hidden border border-[#E5E7EB] shadow-2xl bg-white p-2">
            <img 
              src="https://images.unsplash.com/photo-1524661135-423995f22d0b?w=1000&auto=format&fit=crop&q=80" 
              alt="Live Map preview" 
              className="w-full h-80 object-cover rounded-xl grayscale brightness-105 opacity-60"
            />
            <div className="absolute inset-0 bg-[#2563EB]/5 flex flex-col items-center justify-center p-6">
              <div className="bg-white/90 backdrop-blur px-6 py-8 rounded-2xl shadow-xl max-w-md space-y-4 border">
                <MapPin className="w-10 h-10 text-[#2563EB] mx-auto animate-bounce" />
                <h3 className="font-bold text-lg text-[#111827]">Live Map Dashboard</h3>
                <p className="text-xs text-[#374151]">Track resolved hazards, active workers, and community alerts in real-time.</p>
                <Link 
                  to="/map"
                  className="inline-flex items-center gap-2 px-6 py-3 bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs font-bold uppercase tracking-wider rounded-lg shadow-md hover:scale-101 transition-transform"
                >
                  Enter Live Map View
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>
    </Layout>
  );
};

// Simple AwardIcon inline wrapper to prevent any loading error
const AwardIcon = (props: any) => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
    <circle cx="12" cy="8" r="7" />
    <polyline points="8.21 13.89 7 23 12 20 17 23 15.79 13.88" />
  </svg>
);
