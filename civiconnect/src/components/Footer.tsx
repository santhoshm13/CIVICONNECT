import React from "react";
import { Link } from "react-router-dom";
import { ShieldAlert, Github, Twitter, Linkedin, Heart, ExternalLink } from "lucide-react";

export const Footer: React.FC = () => {
  return (
    <footer className="bg-white border-t border-[#E5E7EB] pt-16 pb-8" id="main-footer">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-8 lg:gap-12">
          
          {/* Brand Column */}
          <div className="lg:col-span-2 space-y-4">
            <Link to="/" className="flex items-center gap-2">
              <div className="p-2 bg-[#2563EB] text-white rounded-xl shadow-sm">
                <ShieldAlert className="w-5 h-5" />
              </div>
              <span className="font-sans font-extrabold text-xl tracking-tight text-[#111827]">
                Civi<span className="text-[#2563EB]">Connect</span>
              </span>
            </Link>
            <p className="text-[#374151] text-sm leading-relaxed max-w-sm">
              Empowering communities with high-fidelity civic reporting and real-time department resolution tracking. Let's make our neighborhood a safer, cleaner, and better place together.
            </p>
            <div className="flex items-center gap-3.5 pt-2">
              <a href="https://twitter.com" target="_blank" rel="noreferrer" className="p-2 text-[#6B7280] hover:text-[#2563EB] hover:bg-[#FAFAF8] rounded-full transition-colors">
                <Twitter className="w-5 h-5" />
              </a>
              <a href="https://github.com" target="_blank" rel="noreferrer" className="p-2 text-[#6B7280] hover:text-[#2563EB] hover:bg-[#FAFAF8] rounded-full transition-colors">
                <Github className="w-5 h-5" />
              </a>
              <a href="https://linkedin.com" target="_blank" rel="noreferrer" className="p-2 text-[#6B7280] hover:text-[#2563EB] hover:bg-[#FAFAF8] rounded-full transition-colors">
                <Linkedin className="w-5 h-5" />
              </a>
            </div>
          </div>

          {/* Platform Navigation */}
          <div>
            <h4 className="font-sans font-bold text-sm text-[#111827] uppercase tracking-wider mb-4">Platform</h4>
            <ul className="space-y-3">
              <li>
                <Link to="/map" className="text-sm text-[#6B7280] hover:text-[#2563EB] transition-colors inline-flex items-center gap-0.5">
                  Live Issue Map <ExternalLink className="w-3 h-3 text-[#9CA3AF]" />
                </Link>
              </li>
              <li>
                <Link to="/community" className="text-sm text-[#6B7280] hover:text-[#2563EB] transition-colors">
                  Citizen Verifications
                </Link>
              </li>
              <li>
                <Link to="/leaderboard" className="text-sm text-[#6B7280] hover:text-[#2563EB] transition-colors">
                  Points Leaderboard
                </Link>
              </li>
              <li>
                <Link to="/report" className="text-sm text-[#6B7280] hover:text-[#2563EB] transition-colors">
                  Report Civic Issue
                </Link>
              </li>
            </ul>
          </div>

          {/* Departments Directory */}
          <div>
            <h4 className="font-sans font-bold text-sm text-[#111827] uppercase tracking-wider mb-4">City Divisions</h4>
            <ul className="space-y-3">
              <li className="text-sm text-[#6B7280] hover:text-[#2563EB] cursor-pointer">Public Roads & Highways</li>
              <li className="text-sm text-[#6B7280] hover:text-[#2563EB] cursor-pointer">Water Supply & Sewage</li>
              <li className="text-sm text-[#6B7280] hover:text-[#2563EB] cursor-pointer">Municipal Grid & Streetlights</li>
              <li className="text-sm text-[#6B7280] hover:text-[#2563EB] cursor-pointer">Environmental Sanitation</li>
            </ul>
          </div>

          {/* Trust and Safety */}
          <div>
            <h4 className="font-sans font-bold text-sm text-[#111827] uppercase tracking-wider mb-4">Trust & Privacy</h4>
            <ul className="space-y-3">
              <li>
                <Link to="/settings" className="text-sm text-[#6B7280] hover:text-[#2563EB] transition-colors">
                  Settings & Profiles
                </Link>
              </li>
              <li className="text-sm text-[#6B7280] hover:text-[#2563EB] cursor-pointer">Anonymous Reports</li>
              <li className="text-sm text-[#6B7280] hover:text-[#2563EB] cursor-pointer">Government Portal</li>
              <li className="text-sm text-[#6B7280] hover:text-[#2563EB] cursor-pointer">Terms & Conditions</li>
            </ul>
          </div>

        </div>

        {/* Bottom Banner */}
        <div className="border-t border-[#E5E7EB] mt-12 pt-8 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-xs text-[#6B7280]">
            &copy; {new Date().getFullYear()} CiviConnect Platform. Built with integrity for active citizenship.
          </p>
          <p className="text-xs text-[#6B7280] inline-flex items-center gap-1">
            Made with <Heart className="w-3.5 h-3.5 text-[#E11D48] fill-current" /> for a safer community.
          </p>
        </div>
      </div>
    </footer>
  );
};
