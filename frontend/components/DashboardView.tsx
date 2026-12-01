"use client";

import React, { useState } from "react";
import {
  Search,
  Sparkles,
  UploadCloud,
  Zap,
  Plus,
  Link as LinkIcon,
  Crop,
  Type,
  TrendingUp,
  FolderOpen,
  ArrowRight,
} from "lucide-react";
import { YoutubeIcon } from "./YoutubeIcon";

interface DashboardViewProps {
  currentChannel: any;
  onOpenConnectModal: () => void;
  onStartClipping: (url: string, clipType?: string) => void;
  onOpenStudio: () => void;
  recentVideos: any[];
}

export function DashboardView({
  currentChannel,
  onOpenConnectModal,
  onStartClipping,
  onOpenStudio,
  recentVideos,
}: DashboardViewProps) {
  const [videoUrl, setVideoUrl] = useState("");
  const [selectedClipType, setSelectedClipType] = useState<"viral" | "summary" | "action" | "talking_head">("viral");
  const [searchQuery, setSearchQuery] = useState("");

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!videoUrl.trim()) return;
    onStartClipping(videoUrl.trim(), selectedClipType);
  };

  const filteredVideos = recentVideos.filter((v) =>
    v.title?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8 space-y-6 bg-[#0B0D12] text-slate-100 font-body selection:bg-indigo-500/30">
      {/* TOP WORKSPACE TELEMETRY BAR */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-white/10 pb-4">
        <div className="flex items-center gap-3 font-mono text-xs tracking-wider uppercase text-slate-300 flex-wrap">
          <span className="px-2.5 py-1 rounded-lg bg-indigo-500/15 border border-indigo-400/30 text-indigo-300 font-semibold">
            PIPELINE // 01
          </span>
          <span className="text-slate-600">/</span>
          <span className="font-semibold tracking-tight text-slate-200">
            AUTONOMOUS VERTICAL VIDEO WORKSTATION
          </span>
        </div>
        <div className="flex items-center gap-2.5 font-mono text-[11px] flex-wrap">
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-[#141925] border border-white/10 text-slate-200">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse shadow-[0_0_8px_#10B981]"></span>
            <span className="font-medium">WHISPER-V3 ENGINE: READY</span>
          </div>
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-cyan-500/10 border border-cyan-400/25 text-cyan-300">
            <span className="font-semibold">QUOTA: 420m REMAINING</span>
          </div>
        </div>
      </div>

      {/* YOUTUBE CHANNEL SYNC CARD */}
      <div className="p-4 sm:p-5 rounded-2xl bg-[#131824]/90 backdrop-blur-md border border-white/10 shadow-lg shadow-black/30 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3.5 min-w-0">
          <div className="w-11 h-11 rounded-xl border border-white/10 bg-[#1A2133] flex items-center justify-center shrink-0">
            <YoutubeIcon className="w-6 h-6 text-rose-500" />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="font-display font-bold text-base text-white tracking-tight">
                {currentChannel ? currentChannel.channel_title : "YouTube Channel Sync"}
              </span>
              <span className="font-mono text-[10px] px-2 py-0.5 rounded-full border border-indigo-400/30 bg-indigo-500/15 text-indigo-300 font-semibold uppercase tracking-wider">
                {currentChannel ? `${(currentChannel.subscriber_count || 24500).toLocaleString()} Subs` : "OAuth Ready"}
              </span>
              <span className="inline-flex items-center gap-1.5 font-mono text-[10px] px-2 py-0.5 rounded-full border border-emerald-400/25 bg-emerald-500/10 text-emerald-300 font-semibold uppercase">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400"></span>
                AUTO-QUEUE ACTIVE
              </span>
            </div>
            <p className="text-xs text-slate-400 truncate mt-1">
              {currentChannel
                ? `${currentChannel.custom_url || "@yuvrajclips"} • Auto-publishing queue active & quota protected`
                : "Connect your channel to import long-form videos directly and schedule automated vertical Shorts"}
            </p>
          </div>
        </div>

        <button
          onClick={onOpenConnectModal}
          className="px-4 py-2 rounded-xl border border-white/15 bg-white/5 hover:bg-indigo-600 hover:border-indigo-400/50 text-slate-100 hover:text-white text-xs font-semibold shrink-0 transition-all flex items-center gap-2 cursor-pointer"
        >
          <Plus className="w-3.5 h-3.5 text-cyan-400" />
          <span>{currentChannel ? "Channel Details & Uploads" : "Connect Channel"}</span>
        </button>
      </div>

      {/* SECTION 1: HERO INGEST WORKBENCH */}
      <div className="flex flex-col rounded-2xl bg-gradient-to-br from-[#141A28] via-[#121622] to-[#0F131D] border border-white/10 shadow-xl shadow-black/40 p-6 lg:p-8 relative overflow-hidden">
        <div className="absolute -top-24 -right-24 w-64 h-64 rounded-full bg-indigo-600/15 blur-3xl pointer-events-none" />
        <div className="absolute -bottom-24 -left-24 w-64 h-64 rounded-full bg-cyan-500/10 blur-3xl pointer-events-none" />

        <div className="flex items-center justify-between gap-4 mb-5 relative z-10">
          <div className="flex items-center gap-2 font-mono text-xs uppercase font-semibold tracking-widest text-cyan-400">
            <Sparkles className="w-4 h-4" />
            <span>Autonomous High-Velocity Ingestion</span>
          </div>
          <span className="px-3 py-1 rounded-full bg-indigo-500/15 border border-indigo-400/30 text-indigo-300 font-mono text-[10px] font-semibold uppercase tracking-wider hidden sm:inline-flex">
            AI Multi-Modal Pipeline
          </span>
        </div>

        <div className="max-w-3xl mb-6 relative z-10">
          <h1 className="font-display text-2xl sm:text-3xl lg:text-4xl text-white font-bold tracking-tight leading-tight mb-3">
            Transform long-form video into{" "}
            <span className="bg-gradient-to-r from-indigo-400 via-cyan-300 to-emerald-300 bg-clip-text text-transparent">
              viral 9:16
            </span>{" "}
            Shorts automatically.
          </h1>
          <p className="font-body text-sm sm:text-base text-slate-400 leading-relaxed">
            Drop a video URL or local footage. Whisper acoustic alignment, neural speaker framing, and kinetic captions assemble publish-ready Shorts in one pass.
          </p>
        </div>

        <form onSubmit={handleFormSubmit} className="space-y-4 relative z-10">
          <div className="flex flex-col lg:flex-row items-stretch gap-2.5 p-2 rounded-2xl bg-[#0B0E16]/90 border border-white/10 shadow-inner">
            <div className="flex items-center pl-3 pr-1 text-cyan-400">
              <LinkIcon className="w-5 h-5" />
            </div>
            <input
              type="text"
              placeholder="Paste YouTube, Twitch, Google Drive, or direct video URL..."
              value={videoUrl}
              onChange={(e) => setVideoUrl(e.target.value)}
              className="w-full bg-transparent px-3 py-3 text-xs sm:text-sm text-white placeholder:text-slate-500 focus:outline-none"
            />
            <button
              type="submit"
              className="flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-gradient-to-r from-indigo-600 to-cyan-500 hover:brightness-110 text-white text-xs sm:text-sm font-bold tracking-wide shadow-[0_0_24px_rgba(99,102,241,0.4)] transition-all whitespace-nowrap cursor-pointer"
            >
              <Zap className="w-4 h-4" />
              <span>Generate Viral Clips</span>
            </button>
          </div>

          {/* Intent Engine Selector & File Drop */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pt-3 border-t border-white/10">
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-mono text-[11px] uppercase font-semibold tracking-wider text-slate-400 mr-1">
                Intent Mode:
              </span>
              {[
                { id: "viral" as const, label: "★ Viral Moments" },
                { id: "action" as const, label: "⚡ Action Highlights" },
                { id: "talking_head" as const, label: "🎙 Speaker Focus" },
                { id: "summary" as const, label: "📑 Fast Summary" },
              ].map((mode) => (
                <button
                  key={mode.id}
                  type="button"
                  onClick={() => setSelectedClipType(mode.id)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer border ${
                    selectedClipType === mode.id
                      ? "bg-indigo-600/25 border-indigo-400/60 text-white shadow-[0_0_14px_rgba(99,102,241,0.25)]"
                      : "bg-white/5 border-white/10 text-slate-300 hover:bg-white/10 hover:text-white"
                  }`}
                >
                  {mode.label}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={onOpenStudio}
              className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-white/5 border border-dashed border-cyan-400/40 hover:bg-cyan-500/10 cursor-pointer transition-colors"
            >
              <UploadCloud className="w-4 h-4 text-cyan-400" />
              <span className="text-xs font-semibold text-cyan-200">
                Upload Local Master (MP4 / MOV)
              </span>
            </button>
          </div>
        </form>
      </div>

      {/* SECTION 2: PRE-EXTRACTION PRESETS & DIRECTIVES */}
      <div className="flex flex-col gap-3 my-2">
        <div className="flex items-center justify-between pb-2 border-b border-white/10">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-cyan-400 shadow-[0_0_8px_#22D3EE]"></span>
            <span className="font-mono text-xs font-semibold uppercase tracking-wider text-slate-200">
              Pre-Extraction Presets &amp; Directives
            </span>
          </div>
          <span className="font-mono text-[10px] text-slate-500 uppercase tracking-wider">
            Editorial Ruleset Active
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {/* PRESET A: DURATION WINDOW */}
          <div className="p-4 rounded-2xl bg-[#131824] border border-white/10 shadow-md flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between mb-2 pb-2 border-b border-white/5">
                <span className="font-mono text-xs uppercase font-semibold text-white">Duration Window</span>
                <span className="font-mono text-[10px] font-semibold text-cyan-300">RETENTION PEAK</span>
              </div>
              <p className="text-xs text-slate-400 mb-3 leading-relaxed">
                Constrains candidate clips to high-velocity algorithmic windows built for Shorts and Reels.
              </p>
              <div className="grid grid-cols-4 gap-1 p-1 rounded-xl bg-[#0C1018] border border-white/10">
                <span className="py-1 text-center font-mono text-[10px] font-medium text-slate-500">AUTO</span>
                <span className="py-1 text-center font-mono text-[10px] font-bold rounded-lg bg-indigo-600 text-white">30-60s</span>
                <span className="py-1 text-center font-mono text-[10px] font-medium text-slate-500">60-90s</span>
                <span className="py-1 text-center font-mono text-[10px] font-medium text-slate-500">2-3m</span>
              </div>
            </div>
            <div className="mt-3 pt-2 border-t border-white/5 flex items-center justify-between text-slate-400 font-mono text-[10px]">
              <span>Optimal: <strong className="text-slate-200">42s - 58s</strong></span>
              <TrendingUp className="w-3.5 h-3.5 text-cyan-400" />
            </div>
          </div>

          {/* PRESET B: ASPECT & REFRAMING */}
          <div className="p-4 rounded-2xl bg-[#131824] border border-white/10 shadow-md flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between mb-2 pb-2 border-b border-white/5">
                <span className="font-mono text-xs uppercase font-semibold text-white">Aspect &amp; Framing</span>
                <span className="font-mono text-[10px] px-2 py-0.5 rounded-full bg-indigo-500/15 border border-indigo-400/30 text-indigo-300 font-semibold">
                  AUTO-TRACK
                </span>
              </div>
              <p className="text-xs text-slate-400 mb-3 leading-relaxed">
                YuNet neural face detection with EMA smoothing to convert landscape footage into 9:16.
              </p>
              <div className="flex items-center gap-2.5 p-2.5 rounded-xl border border-white/10 bg-[#0C1018]">
                <Crop className="w-4 h-4 text-cyan-400 shrink-0" />
                <div className="flex flex-col">
                  <span className="font-mono text-xs font-semibold text-white">Split Screen 9:16</span>
                  <span className="font-mono text-[10px] text-slate-400">Speaker Top + Gameplay B-roll Bottom</span>
                </div>
              </div>
            </div>
            <div className="mt-3 pt-2 border-t border-white/5 flex items-center justify-between text-slate-400 font-mono text-[10px]">
              <span>Face Mesh: <strong className="text-slate-200">120 FPS</strong></span>
              <span className="text-emerald-400 font-semibold">● ONLINE</span>
            </div>
          </div>

          {/* PRESET C: KINETIC TYPOGRAPHY */}
          <div className="p-4 rounded-2xl bg-[#131824] border border-white/10 shadow-md flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between mb-2 pb-2 border-b border-white/5">
                <span className="font-mono text-xs uppercase font-semibold text-white">Kinetic Typography</span>
                <span className="font-mono text-[10px] font-semibold text-slate-400">ASS v2</span>
              </div>
              <p className="text-xs text-slate-400 mb-3 leading-relaxed">
                Word-aligned animated subtitles with high-contrast stroke edges and dynamic emphasis colors.
              </p>
              <div className="p-2.5 rounded-xl border border-white/10 bg-[#0C1018] flex items-center justify-between">
                <div className="flex flex-col">
                  <span className="font-mono text-xs font-semibold text-white">Bold Impact / Electric Cyan</span>
                  <span className="font-mono text-[10px] text-slate-400">7:1 Contrast Stroke + Pop Motion</span>
                </div>
                <div className="px-2 py-0.5 rounded-full bg-emerald-500/15 border border-emerald-400/30 text-emerald-300 font-mono text-[10px] font-semibold">
                  ACTIVE
                </div>
              </div>
            </div>
            <div className="mt-3 pt-2 border-t border-white/5 flex items-center justify-between text-slate-400 font-mono text-[10px]">
              <span>Lexicon: <strong className="text-slate-200">Acoustic Word Sync</strong></span>
              <Type className="w-3.5 h-3.5 text-indigo-400" />
            </div>
          </div>
        </div>
      </div>

      {/* SECTION 3: ACTIVE STUDIO ARCHIVE */}
      <div className="flex flex-col gap-3 my-2">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-2 border-b border-white/10">
          <div className="flex items-center gap-2.5">
            <FolderOpen className="w-5 h-5 text-cyan-400" />
            <h2 className="font-display text-base font-bold tracking-tight text-white">
              Active Studio Archive
            </h2>
            <span className="px-2 py-0.5 rounded-full bg-white/5 border border-white/10 font-mono text-[10px] text-slate-300 font-semibold">
              {filteredVideos.length.toString().padStart(2, "0")} READY
            </span>
          </div>

          <div className="relative w-full sm:w-64">
            <Search className="w-3.5 h-3.5 text-slate-500 absolute left-3 top-2.5" />
            <input
              type="text"
              placeholder="Filter projects..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-8 pr-3 py-1.5 rounded-xl border border-white/10 bg-[#131824] text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-indigo-400/60"
            />
          </div>
        </div>

        <div className="flex flex-col gap-3">
          {filteredVideos.length === 0 ? (
            <div className="p-8 text-center rounded-2xl border border-dashed border-white/15 bg-[#131824]/60 text-xs text-slate-400">
              No matching video ingests found. Paste a URL above to start clipping.
            </div>
          ) : (
            filteredVideos.map((vid) => (
              <div
                key={vid.id}
                className="p-3.5 sm:p-4 rounded-2xl bg-[#131824] border border-white/10 hover:border-indigo-400/40 shadow-md transition-all flex flex-col lg:flex-row lg:items-center justify-between gap-4"
              >
                <div className="flex items-center gap-4 min-w-0">
                  <div className="w-28 sm:w-36 aspect-video bg-[#0B0D12] relative rounded-xl border border-white/10 overflow-hidden shrink-0">
                    <img
                      src={vid.thumbnail}
                      alt={vid.title}
                      className="w-full h-full object-cover"
                    />
                    <span className="absolute bottom-1.5 right-1.5 px-1.5 py-0.5 rounded-md bg-black/80 text-white font-mono text-[9px] font-semibold border border-white/10">
                      {vid.duration_min || "14:20"}
                    </span>
                  </div>

                  <div className="min-w-0">
                    <div className="flex items-center gap-2 mb-1.5 flex-wrap">
                      <span className="font-mono text-[10px] px-2 py-0.5 rounded-full border border-rose-500/30 bg-rose-500/15 text-rose-300 font-semibold flex items-center gap-1">
                        <YoutubeIcon className="w-2.5 h-2.5 text-rose-400" />
                        YouTube
                      </span>
                      <span className="font-mono text-[10px] px-2 py-0.5 rounded-full border border-white/10 bg-white/5 text-slate-300 font-semibold">
                        9:16 VERTICAL
                      </span>
                      <span className="font-mono text-[10px] px-2 py-0.5 rounded-full border border-cyan-400/25 bg-cyan-500/10 text-cyan-300 font-semibold uppercase">
                        {vid.video_type || "Viral Clips"}
                      </span>
                    </div>

                    <h3 className="font-display font-bold text-sm text-white truncate max-w-lg">
                      {vid.title}
                    </h3>
                    <p className="font-mono text-[11px] text-slate-400 mt-0.5">
                      Imported: {vid.created_date || "Today"} • {vid.clip_count || 3} Clips Generated • High-Retention Pool Ready
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0 self-end lg:self-center">
                  <button
                    onClick={onOpenStudio}
                    className="flex items-center gap-2 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold shadow-[0_0_16px_rgba(99,102,241,0.3)] transition-all cursor-pointer"
                  >
                    <span>Open Studio</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
