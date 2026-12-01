"use client";

import React, { useState, useEffect } from "react";
import {
  Calendar,
  Clock,
  Trash2,
  Rocket,
  RefreshCw,
  Sparkles,
  AlertTriangle,
} from "lucide-react";
import { YoutubeIcon } from "./YoutubeIcon";

interface SchedulerViewProps {
  currentChannel: any;
  onOpenConnectModal: () => void;
  onSwitchToStudio: () => void;
}

export function SchedulerView({
  currentChannel,
  onOpenConnectModal,
  onSwitchToStudio,
}: SchedulerViewProps) {
  const [queue, setQueue] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [actionInProgress, setActionInProgress] = useState<string | null>(null);
  const [workerStatus, setWorkerStatus] = useState<any>({
    is_running: true,
    emergency_stop: false,
    jobs_processed: 0,
  });

  useEffect(() => {
    fetchQueue();
    fetchWorkerStatus();
    const interval = setInterval(() => {
      fetchQueue();
      fetchWorkerStatus();
    }, 15000);
    return () => clearInterval(interval);
  }, []);

  const fetchWorkerStatus = async () => {
    try {
      const res = await fetch("http://localhost:8000/api/v1/youtube/worker/status");
      if (res.ok) {
        const data = await res.json();
        setWorkerStatus(data);
      }
    } catch {
      // offline fallback
    }
  };

  const handleToggleEmergencyStop = async () => {
    const nextState = !workerStatus?.emergency_stop;
    try {
      const res = await fetch("http://localhost:8000/api/v1/youtube/worker/emergency-stop", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ stopped: nextState }),
      });
      if (res.ok) {
        const data = await res.json();
        setWorkerStatus(data.worker_status || { ...workerStatus, emergency_stop: nextState });
      }
    } catch (err: any) {
      alert(`Emergency stop failed: ${err.message}`);
    }
  };

  const fetchQueue = async () => {
    setIsLoading(true);
    try {
      const res = await fetch("http://localhost:8000/api/v1/youtube/queue");
      if (res.ok) {
        const data = await res.json();
        setQueue(data.queue || []);
      }
    } catch {
      // offline fallback
    } finally {
      setIsLoading(false);
    }
  };

  const handlePublishNow = async (jobId: string) => {
    setActionInProgress(jobId);
    try {
      const res = await fetch(`http://localhost:8000/api/v1/youtube/queue/${jobId}/publish-now`, {
        method: "POST",
      });
      if (res.ok) {
        await fetchQueue();
      } else {
        const err = await res.json().catch(() => ({}));
        alert(err.detail || `Publishing failed (${res.status}). Please reconnect your YouTube channel.`);
        await fetchQueue();
      }
    } catch (e: any) {
      alert(`Network error: ${e.message}`);
    } finally {
      setActionInProgress(null);
    }
  };

  const handleCancelJob = async (jobId: string) => {
    try {
      const res = await fetch(`http://localhost:8000/api/v1/youtube/queue/${jobId}`, {
        method: "DELETE",
      });
      if (res.ok) {
        setQueue((prev) => prev.filter((j) => j.job_id !== jobId));
      }
    } catch (err: any) {
      alert(`Cancel failed: ${err.message}`);
    }
  };

  return (
    <div className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8 space-y-6 bg-[#0B0D12] text-slate-100 font-body selection:bg-indigo-500/30">
      {/* Top Banner */}
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 p-5 rounded-2xl bg-[#131824] border border-white/10 shadow-lg shadow-black/30">
        <div className="flex items-center gap-3.5">
          <div className="w-11 h-11 rounded-xl border border-indigo-400/30 bg-indigo-500/15 text-indigo-300 flex items-center justify-center shrink-0">
            <Calendar className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h2 className="font-display font-bold text-base text-white tracking-tight">
                Automated Publishing Queue
              </h2>
              <span className="font-mono text-[10px] px-2 py-0.5 rounded-full border border-cyan-400/30 bg-cyan-500/10 text-cyan-300 font-semibold uppercase tracking-wider">
                Persistent Scheduler
              </span>
              <span className="inline-flex items-center gap-1.5 font-mono text-[10px] px-2 py-0.5 rounded-full border border-emerald-400/25 bg-emerald-500/10 text-emerald-300 font-semibold uppercase">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
                POLLING: 15s LOOP
              </span>
            </div>
            <p className="text-xs text-slate-400 mt-1">
              Background daemon polls scheduled jobs every 15s and uploads directly to YouTube without manual intervention.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2.5 flex-wrap">
          <button
            onClick={fetchQueue}
            disabled={isLoading}
            className="px-3.5 py-2 rounded-xl border border-white/15 bg-white/5 hover:bg-white/10 text-slate-200 text-xs font-semibold transition-all flex items-center gap-1.5 cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? "animate-spin" : ""}`} />
            <span>Refresh Queue</span>
          </button>
          <button
            onClick={onSwitchToStudio}
            className="px-4 py-2 rounded-xl bg-gradient-to-r from-indigo-600 to-cyan-500 hover:brightness-110 text-white text-xs font-semibold shadow-[0_0_20px_rgba(99,102,241,0.35)] transition-all flex items-center gap-2 cursor-pointer"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>Create More Clips</span>
          </button>
        </div>
      </div>

      {/* Authorization Expired Warning Banner */}
      {(currentChannel?.status === "reauth_required" || (!currentChannel?.refresh_token && !currentChannel?.is_sandbox && currentChannel)) && (
        <div className="p-4 rounded-2xl bg-amber-500/10 border border-amber-400/30 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <AlertTriangle className="w-6 h-6 text-amber-400 shrink-0" />
            <div>
              <p className="font-semibold text-sm text-amber-200">YouTube Authorization Expired</p>
              <p className="text-xs text-amber-200/75 font-mono mt-0.5">
                Your Google OAuth session for <strong>{currentChannel?.channel_title || "your channel"}</strong> has expired or was revoked. Reconnect to resume live uploads.
              </p>
            </div>
          </div>
          <button
            onClick={onOpenConnectModal}
            className="px-4 py-2 rounded-xl bg-amber-400 text-slate-950 font-semibold text-xs hover:bg-amber-300 transition-all cursor-pointer whitespace-nowrap"
          >
            Reconnect Channel
          </button>
        </div>
      )}

      {/* Grid: 4 Metric & Worker Status Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
        <div className="p-4 rounded-2xl bg-[#131824] border border-white/10 space-y-2">
          <div className="flex items-center justify-between pb-1.5 border-b border-white/5">
            <span className="font-mono text-[10px] font-semibold text-slate-400 uppercase tracking-wider">
              Autopilot Engine
            </span>
            <span className="font-mono text-[10px] px-2 py-0.5 rounded-full bg-emerald-500/15 border border-emerald-400/30 text-emerald-300 font-semibold">
              ACTIVE
            </span>
          </div>
          <div className="font-display text-xl font-bold text-white tracking-tight">
            1 Clip / Day
          </div>
          <p className="text-xs text-slate-400 leading-relaxed">
            Auto-packages top scored candidate via editorial agent at 18:00 UTC daily.
          </p>
        </div>

        <div className="p-4 rounded-2xl bg-[#131824] border border-white/10 space-y-2">
          <div className="flex items-center justify-between pb-1.5 border-b border-white/5">
            <span className="font-mono text-[10px] font-semibold text-slate-400 uppercase tracking-wider">
              YouTube Quota
            </span>
            <span className="font-mono text-[10px] text-slate-400 font-semibold">10,000 Limit</span>
          </div>
          <div className="font-display text-xl font-bold text-white tracking-tight">
            1,600 / 10,000
          </div>
          <div className="w-full h-2 rounded-full bg-white/5 border border-white/10 overflow-hidden">
            <div className="h-full bg-gradient-to-r from-indigo-500 to-cyan-400 w-[16%]" />
          </div>
          <p className="font-mono text-[10px] text-slate-400">
            Protected against quota depletion. Max 5 uploads / 24 hours.
          </p>
        </div>

        <div className="p-4 rounded-2xl bg-[#131824] border border-white/10 space-y-2">
          <div className="flex items-center justify-between pb-1.5 border-b border-white/5">
            <span className="font-mono text-[10px] font-semibold text-slate-400 uppercase tracking-wider">
              Target Channel
            </span>
            <button
              onClick={onOpenConnectModal}
              className="font-mono text-[10px] text-cyan-400 hover:underline font-semibold uppercase cursor-pointer"
            >
              Change
            </button>
          </div>
          <div className="flex items-center gap-2.5 pt-1">
            <img
              src={currentChannel?.thumbnail_url || "https://api.dicebear.com/7.x/bottts/svg?seed=yuvrajclips"}
              alt=""
              className="w-9 h-9 rounded-lg border border-white/15 object-cover"
            />
            <div className="truncate min-w-0">
              <span className="font-display font-bold text-xs text-white block truncate">
                {currentChannel?.channel_title || "ClipForge Channel"}
              </span>
              <span className="font-mono text-[11px] text-slate-400 truncate block">
                {currentChannel?.custom_url || "@yuvrajclips"}
              </span>
            </div>
          </div>
        </div>

        <div className="p-4 rounded-2xl bg-[#131824] border border-white/10 space-y-2">
          <div className="flex items-center justify-between pb-1.5 border-b border-white/5">
            <span className="font-mono text-[10px] font-semibold text-slate-400 uppercase tracking-wider">
              Background Worker
            </span>
            <span
              className={`font-mono text-[10px] px-2 py-0.5 rounded-full border font-semibold ${
                workerStatus?.emergency_stop
                  ? "bg-rose-500/15 border-rose-400/30 text-rose-300"
                  : "bg-emerald-500/15 border-emerald-400/30 text-emerald-300"
              }`}
            >
              {workerStatus?.emergency_stop ? "PAUSED" : "ACTIVE (15s)"}
            </span>
          </div>
          <div className="flex items-center justify-between pt-1">
            <div>
              <span className="font-display text-lg font-bold text-white block tracking-tight">
                {workerStatus?.jobs_processed || 0} Published
              </span>
              <span className="font-mono text-[10px] text-slate-400">
                Atomic Lock Active
              </span>
            </div>
            <button
              onClick={handleToggleEmergencyStop}
              className={`px-3 py-1.5 rounded-xl border text-xs font-semibold transition-all cursor-pointer ${
                workerStatus?.emergency_stop
                  ? "bg-indigo-600 border-indigo-400/50 text-white hover:bg-indigo-500"
                  : "bg-rose-500/10 border-rose-400/30 text-rose-300 hover:bg-rose-500/20"
              }`}
            >
              {workerStatus?.emergency_stop ? "Resume" : "Stop"}
            </button>
          </div>
        </div>
      </div>

      {/* Scheduled Upload Queue Table */}
      <div className="rounded-2xl border border-white/10 bg-[#131824] shadow-lg overflow-hidden">
        <div className="p-4 border-b border-white/10 flex items-center justify-between bg-[#10141F]">
          <div className="flex items-center gap-2">
            <Calendar className="w-4 h-4 text-cyan-400" />
            <h3 className="font-display font-bold text-sm text-white tracking-tight">
              Upload Queue ({queue.length})
            </h3>
          </div>
          <span className="font-mono text-[11px] text-slate-400 uppercase">
            Persistent SQLite queue with restart recovery
          </span>
        </div>

        {queue.length === 0 ? (
          <div className="py-12 text-center space-y-3 p-4">
            <Calendar className="w-10 h-10 text-slate-500 mx-auto" />
            <div className="space-y-1">
              <h4 className="font-display font-bold text-sm text-white">No scheduled uploads pending</h4>
              <p className="text-xs text-slate-400 max-w-sm mx-auto leading-relaxed">
                Open the Video Studio, generate candidate clips from your video, and click &ldquo;Post / Schedule&rdquo; to schedule automatic YouTube uploads.
              </p>
            </div>
            <button
              onClick={onSwitchToStudio}
              className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold transition-all cursor-pointer"
            >
              Open Video Studio
            </button>
          </div>
        ) : (
          <div className="divide-y divide-white/10">
            {queue.map((job) => {
              const isPublished = job.status === "published";
              return (
                <div
                  key={job.job_id}
                  className="p-3.5 sm:p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 hover:bg-white/[0.03] transition-colors"
                >
                  <div className="flex items-center gap-3.5 min-w-0">
                    <div className="w-16 h-20 rounded-xl bg-[#0B0D12] shrink-0 relative flex items-center justify-center border border-white/10 overflow-hidden">
                      {job.thumbnail_url ? (
                        <video
                          src={job.thumbnail_url}
                          className="w-full h-full object-cover"
                          muted
                        />
                      ) : (
                        <YoutubeIcon className="w-6 h-6 text-rose-500" />
                      )}
                      <span className="absolute bottom-1 right-1 px-1 py-0.5 rounded bg-black/80 text-white font-mono text-[8px] font-semibold">
                        9:16
                      </span>
                    </div>

                    <div className="min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <h5 className="font-display font-bold text-xs text-white truncate max-w-md">
                          {job.title}
                        </h5>
                        <span
                          className={`font-mono text-[9px] px-2 py-0.5 rounded-full border font-semibold uppercase tracking-wider ${
                            isPublished
                              ? "bg-emerald-500/15 border-emerald-400/30 text-emerald-300"
                              : "bg-indigo-500/15 border-indigo-400/30 text-indigo-300"
                          }`}
                        >
                          {job.status}
                        </span>
                      </div>

                      <div className="flex items-center gap-2 font-mono text-[11px] text-slate-400 mt-1 flex-wrap">
                        <span className="flex items-center gap-1">
                          <Clock className="w-3 h-3 text-cyan-400" />
                          {job.scheduled_time?.replace("T", " ")}
                        </span>
                        <span>•</span>
                        <span className="capitalize">{job.visibility}</span>
                        {job.youtube_url && (
                          <>
                            <span>•</span>
                            <a
                              href={job.youtube_url}
                              target="_blank"
                              rel="noreferrer"
                              className="text-cyan-400 hover:underline font-semibold"
                            >
                              View on YouTube ➔
                            </a>
                          </>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0 self-end sm:self-center">
                    {!isPublished && (
                      <button
                        onClick={() => handlePublishNow(job.job_id)}
                        disabled={actionInProgress === job.job_id}
                        className="px-3 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold transition-all flex items-center gap-1.5 cursor-pointer"
                      >
                        <Rocket className="w-3.5 h-3.5" />
                        <span>{actionInProgress === job.job_id ? "Publishing..." : "Publish Now"}</span>
                      </button>
                    )}
                    <button
                      onClick={() => handleCancelJob(job.job_id)}
                      className="p-2 rounded-xl border border-white/10 bg-white/5 hover:bg-rose-500/15 hover:border-rose-400/30 text-slate-400 hover:text-rose-300 transition-colors cursor-pointer"
                      title="Delete from schedule"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
