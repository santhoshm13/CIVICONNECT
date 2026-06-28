import React, { useState } from "react";
import { Layout } from "../components/Layout";
import { 
  HelpCircle, 
  Search, 
  ChevronDown, 
  ChevronUp, 
  Mail, 
  Phone, 
  Clock, 
  ArrowRight, 
  CheckCircle2,
  Sliders,
  Send
} from "lucide-react";

export const HelpPage: React.FC = () => {
  const [search, setSearch] = useState("");
  const [activeCategory, setActiveCategory] = useState<string>("All");
  const [openFaq, setOpenFaq] = useState<number | null>(null);

  // Inquiry form states
  const [contactName, setContactName] = useState("");
  const [contactEmail, setContactEmail] = useState("");
  const [contactCategory, setContactCategory] = useState("General Support");
  const [contactMessage, setContactMessage] = useState("");
  const [submitted, setSubmitted] = useState(false);

  // Troubleshooting Wizard State
  const [troubleState, setTroubleState] = useState<"start" | "reporting" | "gps" | "verification">("start");

  const faqs = [
    { 
      q: "How fast will my reported civic issue be resolved?", 
      a: "Standard response times depend on priority levels. Critical issues (like dangling electric lines) are typically assigned within 2 hours and resolved within 24 hours. High priority is resolved within 48 hours, while Low priority is addressed in 5-7 business days.", 
      cat: "Workflow" 
    },
    { 
      q: "What are the required community verification checks?", 
      a: "Every reported complaint starts in the 'Reported' phase. It must receive 3 independent verification votes from separate local citizens who cross-examine the photo proof before transitioning to 'Verified' and escalating to department queues.", 
      cat: "Verification" 
    },
    { 
      q: "How do I redeem my accumulated honor points?", 
      a: "Points directly represent your digital trust and level within the municipal framework. High-level citizens earn digital achievement medals on the leaderboard. In future phases, high levels can be swapped for civic volunteer rewards.", 
      cat: "Points" 
    },
    { 
      q: "Can I report street hazards anonymously?", 
      a: "Yes! Step 3 of the Reporting Wizard lets you toggle 'Report Anonymously'. Your public name and profile avatar will be fully hidden from the public feed card, but department engineers can still contact you for follow-ups.", 
      cat: "Reporting" 
    },
    { 
      q: "What should I do if my GPS coordinates are incorrect?", 
      a: "You can manually type an address or intersection name inside Step 1 of our Report Wizard. The platform will automatically geocode the address and drop an accurate pin on San Francisco grid zones.", 
      cat: "Reporting" 
    }
  ];

  const filteredFaqs = faqs.filter(f => {
    const matchesSearch = f.q.toLowerCase().includes(search.toLowerCase()) || f.a.toLowerCase().includes(search.toLowerCase());
    const matchesCat = activeCategory === "All" || f.cat === activeCategory;
    return matchesSearch && matchesCat;
  });

  const handleInquirySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
    setContactName("");
    setContactEmail("");
    setContactMessage("");
    setTimeout(() => setSubmitted(false), 5000);
  };

  return (
    <Layout>
      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-10 space-y-8" id="help-ledger">
        
        {/* Header */}
        <div className="text-center space-y-2 max-w-xl mx-auto">
          <h1 className="font-sans font-extrabold text-3xl text-[#111827] tracking-tight">Support & Handbook</h1>
          <p className="text-sm text-[#6B7280]">
            Search citizen workflow instructions, test our troubleshooting flows, or send feedback to our municipal engineers.
          </p>
        </div>

        {/* Interactive Troubleshooting Helper */}
        <div className="bg-gradient-to-br from-[#2563EB]/5 to-indigo-50 border border-[#E5E7EB] rounded-3xl p-6 sm:p-8 space-y-5">
          <div className="space-y-1">
            <span className="text-[10px] font-extrabold text-[#2563EB] uppercase tracking-wider">Troubleshooting Wizard</span>
            <h3 className="font-sans font-bold text-lg text-[#111827]">Fulfilling citizen concerns</h3>
          </div>

          {troubleState === "start" && (
            <div className="space-y-3.5">
              <p className="text-xs text-[#374151]">What platform friction are you experiencing today?</p>
              <div className="flex flex-wrap gap-2.5">
                <button 
                  onClick={() => setTroubleState("reporting")}
                  className="px-4 py-2 bg-white hover:bg-[#FAFAF8] border text-xs font-bold rounded-lg flex items-center gap-1.5 shadow-xs"
                >
                  Filing a report <ArrowRight className="w-4 h-4" />
                </button>
                <button 
                  onClick={() => setTroubleState("gps")}
                  className="px-4 py-2 bg-white hover:bg-[#FAFAF8] border text-xs font-bold rounded-lg flex items-center gap-1.5 shadow-xs"
                >
                  GPS Coordinates <ArrowRight className="w-4 h-4" />
                </button>
                <button 
                  onClick={() => setTroubleState("verification")}
                  className="px-4 py-2 bg-white hover:bg-[#FAFAF8] border text-xs font-bold rounded-lg flex items-center gap-1.5 shadow-xs"
                >
                  Verification delays <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}

          {troubleState === "reporting" && (
            <div className="space-y-3 animate-in fade-in duration-200">
              <p className="text-xs text-[#374151] font-bold">Problem: "My report won't submit."</p>
              <p className="text-xs text-[#6B7280] leading-relaxed">Ensure you have entered a title of at least 5 letters, an exact location address in Step 1, and chosen a category in Step 2. All required checklist steps must be passed before Step 5 triggers.</p>
              <button onClick={() => setTroubleState("start")} className="text-xs text-[#2563EB] font-bold hover:underline">Restart Wizard</button>
            </div>
          )}

          {troubleState === "gps" && (
            <div className="space-y-3 animate-in fade-in duration-200">
              <p className="text-xs text-[#374151] font-bold">Problem: "The locator map points to the wrong street."</p>
              <p className="text-xs text-[#6B7280] leading-relaxed">In Step 1 of Reporting, toggle 'Use Current Geolocation' while connected to active Wi-Fi or cellular GPS. If the error persists, type the physical street intersection name in the Search Bar to manually snap coordinates.</p>
              <button onClick={() => setTroubleState("start")} className="text-xs text-[#2563EB] font-bold hover:underline">Restart Wizard</button>
            </div>
          )}

          {troubleState === "verification" && (
            <div className="space-y-3 animate-in fade-in duration-200">
              <p className="text-xs text-[#374151] font-bold">Problem: "Why is my reported pothole still in 'Reported' status?"</p>
              <p className="text-xs text-[#6B7280] leading-relaxed">All active community reports require 3 validations on the Verification Ledger from separate neighborhood residents. Share the report details with neighbors to reach consensus faster.</p>
              <button onClick={() => setTroubleState("start")} className="text-xs text-[#2563EB] font-bold hover:underline">Restart Wizard</button>
            </div>
          )}
        </div>

        {/* Search FAQs Panel */}
        <div className="space-y-5">
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4">
            <h2 className="font-sans font-extrabold text-base text-[#111827] uppercase tracking-wider flex items-center gap-2">
              <Sliders className="w-4.5 h-4.5 text-[#2563EB]" /> Handbook Index
            </h2>

            {/* FAQ Search */}
            <div className="relative w-full sm:w-64">
              <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-[#9CA3AF]">
                <Search className="w-4 h-4" />
              </span>
              <input 
                type="text" 
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search FAQ articles..."
                className="w-full pl-9 pr-4 py-2 bg-white border border-[#E5E7EB] rounded-lg text-xs focus:outline-none focus:border-[#2563EB]"
              />
            </div>
          </div>

          {/* Category Tabs */}
          <div className="flex gap-1.5 overflow-x-auto pb-1.5">
            {["All", "Workflow", "Verification", "Points", "Reporting"].map(cat => (
              <button
                key={cat}
                onClick={() => setActiveCategory(cat)}
                className={`px-3.5 py-1.5 text-xs font-bold uppercase rounded-lg transition-colors ${
                  activeCategory === cat 
                    ? "bg-[#2563EB] text-white" 
                    : "bg-white text-[#6B7280] hover:text-[#111827] border"
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          {/* FAQ Accordion list */}
          <div className="space-y-3 bg-white border border-[#E5E7EB] p-4 sm:p-5 rounded-3xl shadow-sm">
            {filteredFaqs.length === 0 ? (
              <p className="text-xs text-center text-[#6B7280] py-4">No FAQ matches found for your query terms.</p>
            ) : (
              filteredFaqs.map((faq, idx) => {
                const isOpen = openFaq === idx;

                return (
                  <div key={idx} className="border-b last:border-b-0 pb-3 last:pb-0">
                    <button
                      onClick={() => setOpenFaq(isOpen ? null : idx)}
                      className="w-full flex justify-between items-center py-2 text-left font-bold text-sm text-[#111827] hover:text-[#2563EB]"
                    >
                      <span>{faq.q}</span>
                      {isOpen ? <ChevronUp className="w-4 h-4 text-[#6B7280]" /> : <ChevronDown className="w-4 h-4 text-[#6B7280]" />}
                    </button>
                    {isOpen && (
                      <p className="text-xs text-[#374151] leading-relaxed pt-2 bg-[#FAFAF8] p-3 rounded-xl border border-dashed border-[#E5E7EB] animate-in fade-in slide-in-from-top-1 duration-150">
                        {faq.a}
                      </p>
                    )}
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Split Support Columns */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          
          {/* Inquiry direct Contact Form */}
          <div className="bg-white border border-[#E5E7EB] rounded-3xl p-6 sm:p-8 shadow-sm space-y-4">
            <h3 className="font-sans font-bold text-base text-[#111827] uppercase tracking-wider flex items-center gap-2">
              <Mail className="w-5 h-5 text-[#2563EB]" /> Send Direct Inquiry
            </h3>

            {submitted ? (
              <div className="p-4 bg-[#ECFDF5] border border-emerald-200 text-[#059669] rounded-xl flex items-center gap-2.5 text-xs font-semibold animate-in fade-in">
                <CheckCircle2 className="w-5 h-5 text-[#059669]" />
                <span>Thank you! Your feedback has been forwarded to municipal managers.</span>
              </div>
            ) : (
              <form onSubmit={handleInquirySubmit} className="space-y-4">
                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="block text-[10px] font-extrabold text-[#374151] uppercase tracking-wider">Your Name</label>
                    <input 
                      type="text" 
                      required
                      value={contactName}
                      onChange={(e) => setContactName(e.target.value)}
                      placeholder="Alex"
                      className="w-full px-3 py-2 bg-white border border-[#E5E7EB] rounded-lg text-xs focus:outline-none"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="block text-[10px] font-extrabold text-[#374151] uppercase tracking-wider">Your Email</label>
                    <input 
                      type="email" 
                      required
                      value={contactEmail}
                      onChange={(e) => setContactEmail(e.target.value)}
                      placeholder="alex@example.com"
                      className="w-full px-3 py-2 bg-white border border-[#E5E7EB] rounded-lg text-xs focus:outline-none"
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="block text-[10px] font-extrabold text-[#374151] uppercase tracking-wider">Query Category</label>
                  <select
                    value={contactCategory}
                    onChange={(e) => setContactCategory(e.target.value)}
                    className="w-full px-3 py-2 bg-white border border-[#E5E7EB] rounded-lg text-xs font-bold text-[#374151] focus:outline-none"
                  >
                    <option value="General Support">General Support</option>
                    <option value="Reporting Friction">Reporting Friction</option>
                    <option value="Leaderboard Gamification">Leaderboard Gamification</option>
                    <option value="SLA Escalation">SLA Escalation</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="block text-[10px] font-extrabold text-[#374151] uppercase tracking-wider">Inquiry Details</label>
                  <textarea 
                    required
                    value={contactMessage}
                    onChange={(e) => setContactMessage(e.target.value)}
                    placeholder="Describe your inquiry or platform feedback in details..."
                    rows={4}
                    className="w-full px-3 py-2 bg-white border border-[#E5E7EB] rounded-lg text-xs focus:outline-none focus:border-[#2563EB]"
                  />
                </div>

                <button 
                  type="submit"
                  className="w-full py-2.5 bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs font-bold uppercase rounded-lg shadow-sm flex items-center justify-center gap-1.5"
                >
                  Send Inquiry <Send className="w-3.5 h-3.5" />
                </button>
              </form>
            )}
          </div>

          {/* Contact and hotline details card */}
          <div className="bg-white border border-[#E5E7EB] rounded-3xl p-6 sm:p-8 shadow-sm space-y-5">
            <h3 className="font-sans font-bold text-base text-[#111827] uppercase tracking-wider">SF Department Directory</h3>
            
            <div className="space-y-4 text-xs">
              <div className="flex items-start gap-3">
                <div className="p-2 bg-[#F0F9FF] text-[#2563EB] rounded-lg">
                  <Phone className="w-4 h-4" />
                </div>
                <div>
                  <p className="font-bold text-[#111827]">Municipal 311 Hotline</p>
                  <p className="text-[#6B7280] mt-0.5">Dial 3-1-1 inside San Francisco for prompt phone-based support.</p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <div className="p-2 bg-[#ECFDF5] text-[#059669] rounded-lg">
                  <Mail className="w-4 h-4" />
                </div>
                <div>
                  <p className="font-bold text-[#111827]">Support Helpdesk Email</p>
                  <p className="text-[#6B7280] mt-0.5">support@civiconnect.org &bull; Average response inside 4 hours.</p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <div className="p-2 bg-[#F5F3FF] text-[#7C3AED] rounded-lg">
                  <Clock className="w-4 h-4" />
                </div>
                <div>
                  <p className="font-bold text-[#111827]">Official Office Shifts</p>
                  <p className="text-[#6B7280] mt-0.5">Monday – Friday: 8:00 AM – 5:00 PM PST</p>
                </div>
              </div>
            </div>

            {/* Quick Pledge reminder */}
            <div className="p-4 bg-[#FAFAF8] border border-[#E5E7EB] rounded-2xl text-xs space-y-1 text-center">
              <p className="font-bold text-[#111827]">Our Civic Integrity Pledge</p>
              <p className="text-[#6B7280] leading-relaxed">We pledge to connect departments and citizens with absolute transparency to build safer neighborhoods.</p>
            </div>
          </div>

        </div>

      </div>
    </Layout>
  );
};
