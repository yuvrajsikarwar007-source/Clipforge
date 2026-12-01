"use client";

import React, { useState } from "react";
import { Sun, Moon, ArrowRight } from "lucide-react";

export const Navbar: React.FC = () => {
  const [isDark, setIsDark] = useState(true);

  const toggleTheme = () => {
    setIsDark(!isDark);
    if (!isDark) {
      document.documentElement.classList.add("dark");
    } else {
      document.documentElement.classList.remove("dark");
    }
  };

  return (
    <header className="w-full flex flex-col border-b border-white/10 bg-[#0B0D12]/90 backdrop-blur-md">
      {/* Announcement bar */}
      <div className="w-full py-2 px-4 text-center text-xs sm:text-sm font-medium border-b border-white/5 text-slate-400 flex items-center justify-center gap-1.5 hover:text-cyan-300 transition-colors cursor-pointer">
        <span>Introducing ClipForge Studio — Autonomous 9:16 Video Engine</span>
        <ArrowRight className="w-3.5 h-3.5 inline text-cyan-400" />
      </div>

      {/* Main navigation */}
      <div className="max-w-7xl w-full mx-auto px-6 h-16 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-indigo-500 to-cyan-400 flex items-center justify-center shadow-[0_0_18px_rgba(99,102,241,0.45)]">
            <div className="w-3 h-3 rounded-full bg-white" />
          </div>
          <span className="font-display text-2xl font-bold tracking-tight text-white">ClipForge</span>
        </div>

        <nav className="hidden md:flex items-center gap-8 text-xs font-semibold tracking-wider text-slate-400 uppercase">
          <a href="#studio" className="hover:text-white transition-colors">Studio</a>
          <a href="#pipeline" className="hover:text-white transition-colors">Pipeline</a>
          <a href="#scheduler" className="hover:text-white transition-colors">Scheduler</a>
          <a href="#api" className="hover:text-white transition-colors">API &amp; MCP</a>
        </nav>

        <div className="flex items-center gap-3">
          <button
            onClick={toggleTheme}
            className="w-9 h-9 rounded-full flex items-center justify-center border border-white/10 bg-white/5 hover:bg-white/10 transition-colors"
            title="Toggle theme"
          >
            {isDark ? <Sun className="w-4 h-4 text-cyan-300" /> : <Moon className="w-4 h-4 text-slate-300" />}
          </button>

          <button className="px-4 py-2 rounded-xl bg-gradient-to-r from-indigo-600 to-indigo-500 text-white text-xs sm:text-sm font-semibold shadow-[0_0_20px_rgba(99,102,241,0.35)] hover:brightness-110 transition-all">
            Launch ClipForge
          </button>
        </div>
      </div>
    </header>
  );
};
