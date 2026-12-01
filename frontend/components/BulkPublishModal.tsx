"use client";

import React, { useState, useEffect } from "react";
import {
  X,
  Sparkles,
  Calendar,
  Globe,
  Lock,
  EyeOff,
  Rocket,
  RefreshCw,
  CheckCircle2,
  AlertCircle,
  Clock,
  Send,
  ExternalLink,
  ChevronRight,
} from "lucide-react";
import { YoutubeIcon } from "./YoutubeIcon";

interface BulkPublishModalProps {
  isOpen: boolean;
  onClose: () => void;
  clips: any[];
  renderedClips: any[];
  currentChannel: any;
  onSuccess?: () => void;
}

export function BulkPublishModal({
  isOpen,
  onClose,
  clips,
  renderedClips,
  currentChannel,
  onSuccess,
}: BulkPublishModalProps) {
  const [activeTab, setActiveTab] = useState<"publish" | "schedule">("publish");

  // Scheduling state (IST)
  const [startIstTime, setStartIstTime] = useState<string>(() => {
    const now = new Date();
    // Default to +2 hours lead in IST
    const istTime = new Date(now.getTime() + (5.5 + 2) * 3600 * 1000);
    return istTime.toISOString().slice(0, 16);
  });
  const [intervalMinutes, setIntervalMinutes] = useState<number>(30);
  const [bulkVisibility, setBulkVisibility] = useState<"public" | "unlisted" | "private">("unlisted");

  // Scheduled sequence preview
  interface ScheduleRow {
    clip_id: string;
    title: string;
    description: string;
    tags: string[];
    video_file_path: string;
    ist_display: string;
    utc_iso: string;
    scheduled_time: string;
    visibility: "public" | "unlisted" | "private";
    status?: string;
  }
  const [scheduleRows, setScheduleRows] = useState<ScheduleRow[]>([]);

  // Bulk publish execution state
  interface PublishStatus {
    clip_id: string;
    title: string;
    status: "idle" | "publishing" | "published" | "failed";
    youtube_url?: string;
    error?: string;
  }
  const [publishStatuses, setPublishStatuses] = useState<Record<string, PublishStatus>>({});
  const [isPublishing, setIsPublishing] = useState(false);
  const [publishSummary, setPublishSummary] = useState<{ total: number; published: number; failed: number } | null>(null);

  // Recalculate IST Schedule rows whenever target clips, start time, or interval changes
  useEffect(() => {
    if (!isOpen || clips.length === 0) return;

    try {
      // Calculate sequence from start time
      const startDate = new Date(startIstTime);
      const rows: ScheduleRow[] = clips.map((clip, index) => {
        const itemDate = new Date(startDate.getTime() + index * intervalMinutes * 60 * 1000);
        const isoLocal = itemDate.toISOString().slice(0, 16);

        // Compute UTC instant assuming startIstTime was input as IST (+05:30)
        // itemDate in UTC is itemDate - 5.5 hours
        const utcInstant = new Date(itemDate.getTime() - 5.5 * 3600 * 1000);
        const utcStr = utcInstant.toISOString().replace(/\.\d{3}/, "");

        const formattedIst = itemDate.toLocaleString("en-IN", {
          day: "2-digit",
          month: "short",
          year: "numeric",
          hour: "2-digit",
          minute: "2-digit",
          hour12: true,
        }) + " IST";

        return {
          clip_id: clip.clip_id,
          title: clip.title || clip.headline || `Short #${index + 1}`,
          description: clip.description || "",
          tags: Array.isArray(clip.tags) ? clip.tags : [],
          video_file_path: clip.rendered_video_url || `short_${clip.clip_id}.mp4`,
          ist_display: formattedIst,
          utc_iso: utcStr,
          scheduled_time: isoLocal,
          visibility: bulkVisibility,
        };
      });

      setScheduleRows(rows);
    } catch (e) {
      console.error("Error generating IST schedule sequence:", e);
    }
  }, [isOpen, clips, startIstTime, intervalMinutes, bulkVisibility]);

  if (!isOpen) return null;

  // Execute Bulk Publish Now (Part C)
  const handleExecuteBulkPublish = async () => {
    if (renderedClips.length === 0) return;
    setIsPublishing(true);
    setPublishSummary(null);

    const initialStatuses: Record<string, PublishStatus> = {};
    renderedClips.forEach((c) => {
      initialStatuses[c.clip_id] = {
        clip_id: c.clip_id,
        title: c.title || `Short #${c.index}`,
        status: "publishing",
      };
    });
    setPublishStatuses(initialStatuses);

    try {
      const payload = {
        items: renderedClips.map((c) => ({
          clip_id: c.clip_id,
          title: c.title || c.headline || "Viral Short",
          description: c.description || "",
          tags: Array.isArray(c.tags) ? c.tags : [],
          video_file_path: c.rendered_video_url || `short_${c.clip_id}.mp4`,
          thumbnail_url: c.preview_url || "",
          visibility: bulkVisibility,
          target_channel_id: currentChannel?.channel_id || "UC_yuvrajclips_sandbox",
        })),
      };

      const res = await fetch("http://localhost:8000/api/v1/youtube/bulk-publish", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (!res.ok) {
        throw new Error(`Bulk publish failed with status ${res.status}`);
      }

      const data = await res.json();
      const updated = { ...initialStatuses };

      // Mark successes
      (data.published || []).forEach((p: any) => {
        if (updated[p.clip_id]) {
          updated[p.clip_id].status = "published";
          updated[p.clip_id].youtube_url = p.youtube_url;
        }
      });

      // Mark failures
      (data.failed || []).forEach((f: any) => {
        if (updated[f.clip_id]) {
          updated[f.clip_id].status = "failed";
          updated[f.clip_id].error = f.error;
        }
      });

      setPublishStatuses(updated);
      setPublishSummary({
        total: data.total_requested || renderedClips.length,
        published: data.published_count || 0,
        failed: data.failed_count || 0,
      });

      onSuccess?.();
    } catch (err: any) {
      alert(`Bulk Publish Error: ${err.message}`);
    } finally {
      setIsPublishing(false);
    }
  };

  // Execute Bulk Schedule (Parts D & E)
  const handleExecuteBulkSchedule = async () => {
    if (scheduleRows.length === 0) return;
    setIsPublishing(true);

    try {
      const payload = {
        start_time_ist: startIstTime,
        interval_minutes: intervalMinutes,
        items: scheduleRows.map((r) => ({
          clip_id: r.clip_id,
          title: r.title,
          description: r.description,
          tags: r.tags,
          video_file_path: r.video_file_path,
          scheduled_time: r.scheduled_time,
          visibility: r.visibility,
          target_channel_id: r.visibility ? (currentChannel?.channel_id || "UC_yuvrajclips_sandbox") : "UC_yuvrajclips_sandbox",
        })),
      };

      const res = await fetch("http://localhost:8000/api/v1/youtube/bulk-schedule", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (!res.ok) {
        throw new Error(`Bulk scheduling failed with status ${res.status}`);
      }

      const data = await res.json();
      alert(
        `Successfully scheduled ${data.total_scheduled} Shorts in Indian Standard Time (IST — Asia/Kolkata)!`
      );
      onSuccess?.();
      onClose();
    } catch (err: any) {
      alert(`Bulk Schedule Error: ${err.message}`);
    } finally {
      setIsPublishing(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4 animate-in fade-in duration-200">
      <div className="w-full max-w-3xl rounded-2xl bg-[#121622] border border-white/15 shadow-2xl overflow-hidden flex flex-col max-h-[92vh] text-slate-100">
        {/* Modal Header */}
        <div className="p-4 border-b border-white/10 bg-[#0F131D] flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl border border-white/10 bg-[#1A2133] flex items-center justify-center">
              <YoutubeIcon className="w-5 h-5 text-rose-500" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-display font-bold text-sm tracking-tight text-white">
                  Bulk YouTube Operations
                </h3>
                <span className="font-mono text-[10px] px-2 py-0.5 rounded-full bg-cyan-500/15 border border-cyan-400/30 text-cyan-300 font-semibold">
                  IST (Asia/Kolkata)
                </span>
              </div>
              <p className="text-[11px] text-slate-400 mt-0.5">
                Channel: {currentChannel?.channel_title || "Sandbox Channel"} • Dynamic Workflow
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-lg border border-white/10 bg-white/5 flex items-center justify-center hover:bg-white/10 text-slate-300 transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Tab Strip */}
        <div className="flex border-b border-white/10 bg-[#0F131D] text-xs">
          <button
            onClick={() => setActiveTab("publish")}
            className={`flex-1 py-3 px-4 font-semibold border-r border-white/10 transition-all flex items-center justify-center gap-2 cursor-pointer ${
              activeTab === "publish"
                ? "bg-indigo-600/20 text-cyan-300 border-b-2 border-b-cyan-400"
                : "text-slate-400 hover:text-white hover:bg-white/5"
            }`}
          >
            <Rocket className="w-4 h-4" />
            <span>Publish All Rendered ({renderedClips.length} Shorts)</span>
          </button>

          <button
            onClick={() => setActiveTab("schedule")}
            className={`flex-1 py-3 px-4 font-semibold transition-all flex items-center justify-center gap-2 cursor-pointer ${
              activeTab === "schedule"
                ? "bg-indigo-600/20 text-cyan-300 border-b-2 border-b-cyan-400"
                : "text-slate-400 hover:text-white hover:bg-white/5"
            }`}
          >
            <Clock className="w-4 h-4" />
            <span>IST Automated Scheduling ({clips.length} Shorts)</span>
          </button>
        </div>

        {/* Content Body */}
        <div className="p-5 overflow-y-auto space-y-4 flex-1">
          {activeTab === "publish" && (
            <div className="space-y-4">
              <div className="p-3.5 rounded-xl border border-white/10 bg-[#171D2C] flex items-center justify-between text-xs">
                <div>
                  <span className="font-semibold font-display block text-white">
                    Verified Rendered Clips Pool
                  </span>
                  <span className="text-slate-400 text-[11px]">
                    Only Shorts with verified output files on disk are eligible for immediate publishing.
                  </span>
                </div>
                <span className="px-2.5 py-1 rounded-full font-mono font-semibold text-xs bg-indigo-500/15 border border-indigo-400/30 text-indigo-300">
                  {renderedClips.length} Eligible
                </span>
              </div>

              {renderedClips.length === 0 ? (
                <div className="p-8 rounded-2xl border border-dashed border-white/15 bg-[#171D2C]/50 text-center space-y-2">
                  <AlertCircle className="w-8 h-8 text-amber-400 mx-auto" />
                  <p className="text-xs font-semibold text-white">
                    No Rendered Shorts Available to Publish
                  </p>
                  <p className="text-[11px] text-slate-400">
                    Please click &ldquo;Render All&rdquo; on the main studio screen to generate video files first.
                  </p>
                </div>
              ) : (
                <div className="space-y-2">
                  <div className="max-h-60 overflow-y-auto rounded-xl border border-white/10 divide-y divide-white/10 bg-[#0F131D]">
                    {renderedClips.map((clip, idx) => {
                      const st = publishStatuses[clip.clip_id];
                      return (
                        <div
                          key={clip.clip_id}
                          className="p-3 flex items-center justify-between gap-3 text-xs"
                        >
                          <div className="flex items-center gap-2 flex-1 min-w-0">
                            <span className="font-mono font-semibold text-[11px] px-1.5 py-0.5 rounded bg-white/5 border border-white/10 text-cyan-300">
                              #{idx + 1}
                            </span>
                            <span className="font-semibold truncate text-white">
                              {clip.title || clip.headline || `Short #${idx + 1}`}
                            </span>
                          </div>

                          <div className="flex items-center gap-2 shrink-0">
                            {st?.status === "publishing" && (
                              <span className="font-mono text-[10px] text-cyan-300 font-semibold flex items-center gap-1">
                                <RefreshCw className="w-3 h-3 animate-spin" /> Publishing...
                              </span>
                            )}
                            {st?.status === "published" && (
                              <a
                                href={st.youtube_url || "#"}
                                target="_blank"
                                rel="noreferrer"
                                className="font-mono text-[10px] text-emerald-300 font-semibold flex items-center gap-1 hover:underline"
                              >
                                <CheckCircle2 className="w-3 h-3 text-emerald-400" /> Published{" "}
                                <ExternalLink className="w-2.5 h-2.5" />
                              </a>
                            )}
                            {st?.status === "failed" && (
                              <span className="font-mono text-[10px] text-rose-400 font-semibold flex items-center gap-1" title={st.error}>
                                <AlertCircle className="w-3 h-3" /> Failed
                              </span>
                            )}
                            {!st && (
                              <span className="font-mono text-[10px] text-slate-400 font-semibold">
                                Ready
                              </span>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  {publishSummary && (
                    <div className="p-3 rounded-xl border border-cyan-400/30 bg-cyan-500/10 flex items-center justify-between text-xs font-mono text-cyan-200">
                      <span>
                        Result: <strong>{publishSummary.published} published</strong>,{" "}
                        <strong>{publishSummary.failed} failed</strong> of {publishSummary.total} Shorts.
                      </span>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

          {activeTab === "schedule" && (
            <div className="space-y-4">
              <div className="p-4 rounded-xl border border-white/10 bg-[#171D2C] space-y-3">
                <div className="flex items-center gap-2">
                  <Clock className="w-4 h-4 text-cyan-400" />
                  <span className="font-display font-bold text-xs text-white">
                    Indian Standard Time (IST — Asia/Kolkata) Parameters
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div className="space-y-1">
                    <label className="font-mono text-[11px] font-semibold text-slate-300 block">
                      First Short Time (IST)
                    </label>
                    <input
                      type="datetime-local"
                      value={startIstTime}
                      onChange={(e) => setStartIstTime(e.target.value)}
                      className="w-full px-2.5 py-1.5 rounded-lg border border-white/10 bg-[#0F131D] font-mono text-xs text-white"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="font-mono text-[11px] font-semibold text-slate-300 block">
                      Publishing Interval
                    </label>
                    <select
                      value={intervalMinutes}
                      onChange={(e) => setIntervalMinutes(Number(e.target.value))}
                      className="w-full px-2.5 py-1.5 rounded-lg border border-white/10 bg-[#0F131D] font-mono text-xs text-white"
                    >
                      <option value={15}>Every 15 Minutes</option>
                      <option value={30}>Every 30 Minutes</option>
                      <option value={45}>Every 45 Minutes</option>
                      <option value={60}>Every 1 Hour</option>
                      <option value={120}>Every 2 Hours</option>
                      <option value={1440}>Every 24 Hours (Daily)</option>
                    </select>
                  </div>

                  <div className="space-y-1">
                    <label className="font-mono text-[11px] font-semibold text-slate-300 block">
                      Visibility
                    </label>
                    <select
                      value={bulkVisibility}
                      onChange={(e) => setBulkVisibility(e.target.value as any)}
                      className="w-full px-2.5 py-1.5 rounded-lg border border-white/10 bg-[#0F131D] font-mono text-xs text-white"
                    >
                      <option value="unlisted">Unlisted (Recommended)</option>
                      <option value="public">Public</option>
                      <option value="private">Private</option>
                    </select>
                  </div>
                </div>

                <p className="font-mono text-[10px] text-slate-400">
                  * All timestamps are computed in Indian Standard Time (UTC+05:30) and converted to UTC RFC 3339 for YouTube Data API status.publishAt compliance.
                </p>
              </div>

              {/* Sequence Preview Table */}
              <div className="space-y-2">
                <span className="font-mono text-[11px] font-semibold uppercase text-slate-300 block">
                  Generated Schedule Sequence ({scheduleRows.length} Shorts)
                </span>
                <div className="max-h-60 overflow-y-auto rounded-xl border border-white/10 divide-y divide-white/10 bg-[#0F131D] font-mono text-xs">
                  {scheduleRows.map((row, idx) => (
                    <div
                      key={row.clip_id}
                      className="p-2.5 flex items-center justify-between gap-3"
                    >
                      <div className="flex items-center gap-2 flex-1 min-w-0">
                        <span className="font-semibold px-1.5 py-0.5 rounded bg-white/5 border border-white/10 text-cyan-300 text-[10px]">
                          #{idx + 1}
                        </span>
                        <span className="truncate font-medium text-white">{row.title}</span>
                      </div>

                      <div className="flex items-center gap-3 shrink-0 text-right">
                        <span className="text-cyan-300 font-semibold">{row.ist_display}</span>
                        <span className="text-[10px] text-slate-500 hidden sm:inline">
                          ({row.utc_iso.slice(11, 16)} UTC)
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Modal Footer */}
        <div className="p-4 border-t border-white/10 bg-[#0F131D] flex items-center justify-between">
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-xl border border-white/15 bg-white/5 text-slate-200 text-xs font-semibold hover:bg-white/10 transition-colors cursor-pointer"
          >
            Cancel
          </button>

          {activeTab === "publish" ? (
            <button
              onClick={handleExecuteBulkPublish}
              disabled={renderedClips.length === 0 || isPublishing}
              className="inline-flex items-center gap-2 px-5 py-2 rounded-xl bg-gradient-to-r from-indigo-600 to-cyan-500 hover:brightness-110 text-white text-xs font-semibold shadow-lg transition-all disabled:opacity-50 cursor-pointer"
            >
              {isPublishing ? (
                <>
                  <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                  <span>Publishing Shorts...</span>
                </>
              ) : (
                <>
                  <Rocket className="w-3.5 h-3.5" />
                  <span>Publish All Rendered ({renderedClips.length} Shorts)</span>
                </>
              )}
            </button>
          ) : (
            <button
              onClick={handleExecuteBulkSchedule}
              disabled={scheduleRows.length === 0 || isPublishing}
              className="inline-flex items-center gap-2 px-5 py-2 rounded-xl bg-gradient-to-r from-indigo-600 to-cyan-500 hover:brightness-110 text-white text-xs font-semibold shadow-lg transition-all disabled:opacity-50 cursor-pointer"
            >
              {isPublishing ? (
                <>
                  <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                  <span>Scheduling in IST...</span>
                </>
              ) : (
                <>
                  <Send className="w-3.5 h-3.5" />
                  <span>Confirm Bulk Schedule ({scheduleRows.length} Shorts)</span>
                </>
              )}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
