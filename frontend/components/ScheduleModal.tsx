"use client";

import React, { useState, useEffect } from "react";
import {
  Calendar,
  Globe,
  Lock,
  EyeOff,
  X,
  Rocket,
  Sparkles,
  RefreshCw,
  CheckCircle2,
  Tag,
  AlertTriangle,
} from "lucide-react";
import { YoutubeIcon } from "./YoutubeIcon";

interface TitleAlternative {
  text: string;
  angle?: string;
  accuracy_note?: string;
}

interface ScheduleModalProps {
  isOpen: boolean;
  onClose: () => void;
  clip: any;
  currentChannel: any;
  onScheduled: (job: any) => void;
  onMetadataUpdate?: (updatedFields: {
    title: string;
    description: string;
    tags: string[];
    title_alternatives?: TitleAlternative[];
  }) => void;
}

export function ScheduleModal({
  isOpen,
  onClose,
  clip,
  currentChannel,
  onScheduled,
  onMetadataUpdate,
}: ScheduleModalProps) {
  const [scheduledDate, setScheduledDate] = useState<string>(() => {
    // Current IST instant + 2 hours default lead
    const now = new Date();
    const istTime = new Date(now.getTime() + (5.5 + 2) * 3600 * 1000);
    return istTime.toISOString().slice(0, 16);
  });
  const [visibility, setVisibility] = useState<"public" | "unlisted" | "private">("unlisted");
  const [title, setTitle] = useState<string>("");
  const [titleAlternatives, setTitleAlternatives] = useState<TitleAlternative[]>([]);
  const [description, setDescription] = useState<string>("");
  const [tags, setTags] = useState<string>("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isLoadingMetadata, setIsLoadingMetadata] = useState(false);
  const [metadataSource, setMetadataSource] = useState<string | null>(null);
  const [metadataWarnings, setMetadataWarnings] = useState<string[]>([]);
  const [seoAudit, setSeoAudit] = useState<{
    seo_score?: number;
    query_test_passed?: boolean;
    tag_char_count?: number;
    tag_char_limit?: number;
    trending_matches?: string[];
  } | null>(null);
  const [trendingQueries, setTrendingQueries] = useState<string[]>([]);

  // Function to fetch or force-regenerate transcript-grounded AI metadata from backend
  const fetchAiMetadata = async (forceRegenerate: boolean = false) => {
    if (!clip?.clip_id) return;
    setIsLoadingMetadata(true);
    try {
      const url = `http://localhost:8000/api/v1/shorts/clips/${clip.clip_id}/metadata${
        forceRegenerate ? "?regenerate=true" : ""
      }`;
      const payload = {
        transcript:
          clip.spoken_text ||
          clip.transcript_segment ||
          (clip.cues ? clip.cues.map((c: any) => c.text).join(" ") : ""),
        opening_hook: clip.opening_hook || clip.visual_headline || "",
        headline: clip.visual_headline || clip.headline || clip.title || "",
        title: clip.title || "",
        video_title: clip.video_title || currentChannel?.channel_title || "",
        regenerate: forceRegenerate,
      };
      const res = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (!res.ok) {
        throw new Error(`Failed to load AI metadata (${res.status})`);
      }
      const data = await res.json();
      const newTitle = data.title || clip?.headline || "Viral Short";
      const newDesc = data.description || "";
      const newTagsList: string[] = Array.isArray(data.tags)
        ? data.tags
        : typeof data.tags === "string"
        ? data.tags.split(",").map((t: string) => t.trim())
        : [];
      const newTagsStr = newTagsList.join(", ");
      const alts: TitleAlternative[] = data.title_alternatives || [];

      setTitle(newTitle);
      setDescription(newDesc);
      setTags(newTagsStr);
      setTitleAlternatives(alts);
      setMetadataSource(data.source || (forceRegenerate ? "ai_generated" : "cached_session"));
      setMetadataWarnings(data.metadata_warnings || []);
      setSeoAudit(data.seo_audit || null);
      setTrendingQueries(Array.isArray(data.trending_queries) ? data.trending_queries : []);
      setSeoAudit(data.seo_audit || null);
      setTrendingQueries(Array.isArray(data.trending_queries) ? data.trending_queries : []);

      onMetadataUpdate?.({
        title: newTitle,
        description: newDesc,
        tags: newTagsList,
        title_alternatives: alts,
      });
    } catch (err: any) {
      console.warn("AI metadata fetch fallback:", err.message);
      // Clean fallback avoiding repetitive transcript excerpts and legacy templates
      const rawTitle = clip.title || clip.headline || "Viral Short";
      const cleanTitle = rawTitle.replace(/^#\d+\s*/, "").replace(/\s*\|\s*#Shorts.*$/, "");

      let cleanDesc = clip.description || "";
      if (
        !cleanDesc ||
        cleanDesc.includes("Key Takeaway from") ||
        cleanDesc.includes("Key Takeaway:") ||
        cleanDesc.includes("Did you know this? Drop a comment below!") ||
        cleanDesc.includes("#Knowledge #Productivity") ||
        cleanDesc.includes("Discover the production technique that makes this hook stick") ||
        cleanDesc.includes("We break down why the repetition works so effectively")
      ) {
        cleanDesc = `${cleanTitle}.\n\nAn unforgettable highlight with dynamic rhythm and energy.\n\n#Shorts #YouTubeShorts #Trending`;
      }

      let cleanTagsStr = "";
      if (Array.isArray(clip.tags) && clip.tags.length > 0) {
        cleanTagsStr = clip.tags.join(", ");
      } else {
        const titleWords = cleanTitle.replace(/[^a-zA-Z0-9\s]/g, "").split(/\s+/).filter((w: string) => w.length > 3);
        const autoTags = ["Shorts", "YouTubeShorts", "ViralVideo", "TrendingNow"];
        for (const tw of titleWords) {
          if (!autoTags.includes(tw)) autoTags.push(tw);
        }
        cleanTagsStr = autoTags.slice(0, 10).join(", ");
      }

      setTitle(rawTitle);
      setDescription(cleanDesc);
      setTags(cleanTagsStr);
    } finally {
      setIsLoadingMetadata(false);
    }
  };

  // Re-synchronize and hydrate metadata when clip or modal open state changes
  useEffect(() => {
    if (!isOpen || !clip) return;

    // Reset default schedule time to 2 hours from now in IST
    const now = new Date();
    const istTime = new Date(now.getTime() + (5.5 + 2) * 3600 * 1000);
    setScheduledDate(istTime.toISOString().slice(0, 16));

    // Detect if current clip description is stale legacy boilerplate or category mismatch
    const isStaleDesc =
      !clip.description ||
      clip.description.includes("Key Takeaway from") ||
      clip.description.includes("Key Takeaway:") ||
      clip.description.includes("Did you know this? Drop a comment below!") ||
      clip.description.includes("#Knowledge #Productivity") ||
      clip.description.includes("Discover the production technique that makes this hook stick") ||
      clip.description.includes("We break down why the repetition works so effectively");

    // If clip already has clean rich AI metadata with 5 title candidates, hydrate directly
    const hasRichMeta =
      !isStaleDesc &&
      Boolean(clip.title) &&
      Array.isArray(clip.tags) &&
      clip.tags.length >= 4 &&
      Array.isArray(clip.title_alternatives) &&
      clip.title_alternatives.length >= 5;

    if (hasRichMeta) {
      setTitle(clip.title);
      setDescription(clip.description || "");
      setTags(clip.tags.join(", "));
      setTitleAlternatives(clip.title_alternatives || []);
      setMetadataSource("cached_session");
      setIsLoadingMetadata(false);
    } else {
      // Auto-fetch or regenerate clean transcript-grounded metadata from backend
      fetchAiMetadata(true);
    }
  }, [clip?.clip_id, isOpen]);

  if (!isOpen || !clip) return null;

  const handleSubmit = async () => {
    setIsSubmitting(true);
    try {
      const tagList = tags
        .split(",")
        .map((t) => t.trim().replace(/^#/, ""))
        .filter(Boolean);

      const res = await fetch("http://localhost:8000/api/v1/youtube/schedule", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          clip_id: clip.clip_id,
          title: title,
          description: description,
          tags: tagList,
          video_file_path: clip.rendered_video_url || `short_${clip.clip_id}.mp4`,
          thumbnail_url: clip.preview_url || "",
          scheduled_time: scheduledDate,
          target_channel_id: currentChannel?.channel_id || "UC_yuvrajclips_sandbox",
          visibility: visibility,
        }),
      });

      if (!res.ok) {
        throw new Error("Failed to schedule clip");
      }

      const data = await res.json();
      onScheduled(data.scheduled_job);
      onClose();
    } catch (err: any) {
      alert(`Scheduling error: ${err.message}`);
    } finally {
      setIsSubmitting(false);
    }
  };

  const parsedTagList = tags.split(",").map((t) => t.trim()).filter(Boolean);
  const parsedTagCount = parsedTagList.length;
  const tagCharCount = parsedTagList.reduce((sum, t) => sum + t.length, 0);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4 animate-in fade-in duration-200">
      <div className="w-full max-w-xl rounded-2xl bg-[#121622] border border-white/15 shadow-2xl overflow-hidden flex flex-col max-h-[92vh] text-slate-100">
        {/* Header */}
        <div className="p-4 border-b border-white/10 flex items-center justify-between bg-[#0F131D]">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl border border-white/10 bg-[#1A2133] flex items-center justify-center">
              <YoutubeIcon className="w-5 h-5 text-rose-500" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-display font-bold text-sm tracking-tight text-white">
                  Schedule YouTube Short — IST (Asia/Kolkata)
                </h3>
                <span className="font-mono text-[10px] px-2 py-0.5 rounded-full bg-cyan-500/15 border border-cyan-400/30 text-cyan-300 font-semibold flex items-center gap-1">
                  <Sparkles className="w-2.5 h-2.5" />
                  <span>AI GROUNDED</span>
                </span>
              </div>
              <p className="text-[11px] text-slate-400 mt-0.5">
                Automated publishing with search-optimized metadata
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg border border-white/10 bg-white/5 hover:bg-white/10 text-slate-300 transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Form Body */}
        <div className="p-4 sm:p-5 overflow-y-auto space-y-4 text-xs">
          {/* Target Channel Banner */}
          <div className="p-3 rounded-xl bg-[#171D2C] border border-white/10 flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <img
                src={currentChannel?.thumbnail_url || "https://api.dicebear.com/7.x/bottts/svg?seed=yuvrajclips"}
                alt=""
                className="w-8 h-8 rounded-lg border border-white/15 object-cover"
              />
              <div>
                <span className="font-display font-bold text-xs text-white block">
                  {currentChannel?.channel_title || "ClipForge Channel"}
                </span>
                <span className="font-mono text-[10px] text-slate-400">
                  {currentChannel?.custom_url || "@yuvrajclips"} • Quota Protected
                </span>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => fetchAiMetadata(true)}
                disabled={isLoadingMetadata}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-white/15 bg-white/5 hover:bg-indigo-600/30 text-slate-200 font-mono text-[10px] font-semibold transition-all cursor-pointer"
              >
                <RefreshCw className={`w-3 h-3 ${isLoadingMetadata ? "animate-spin" : ""}`} />
                <span>{isLoadingMetadata ? "Generating..." : "Regenerate AI"}</span>
              </button>
              <span className="font-mono text-[10px] px-2 py-0.5 rounded-full border border-emerald-400/30 bg-emerald-500/15 text-emerald-300 font-semibold uppercase">
                ACTIVE
              </span>
            </div>
          </div>

          {/* AI Metadata Notice */}
          {isLoadingMetadata ? (
            <div className="p-2.5 rounded-xl border border-indigo-400/30 bg-indigo-500/10 font-mono text-[11px] text-indigo-200 flex items-center gap-2 animate-pulse">
              <RefreshCw className="w-3.5 h-3.5 animate-spin text-cyan-400" />
              <span>Generating transcript-grounded title, SEO tags &amp; description...</span>
            </div>
          ) : metadataWarnings.length > 0 ? (
            <div className="p-2.5 rounded-xl border border-amber-400/30 bg-amber-500/10 font-mono text-[11px] text-amber-200 flex items-start gap-2">
              <AlertTriangle className="w-3.5 h-3.5 text-amber-400 shrink-0 mt-0.5" />
              <span>{metadataWarnings.join(". ")}</span>
            </div>
          ) : null}

          {/* Title with Character & Mobile Safe Linting */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <label className="font-mono text-xs font-semibold text-slate-200 uppercase">
                Short Title (AI Generated)
              </label>
              <span
                className={`font-mono text-[10px] font-semibold px-2 py-0.5 rounded-full border ${
                  title.length <= 40
                    ? "bg-emerald-500/15 border-emerald-400/30 text-emerald-300"
                    : title.length <= 60
                    ? "bg-cyan-500/15 border-cyan-400/30 text-cyan-300"
                    : "bg-rose-500/15 border-rose-400/30 text-rose-300"
                }`}
              >
                {title.length} chars{" "}
                {title.length <= 40
                  ? "• Mobile Safe (<40)"
                  : title.length <= 60
                  ? "• Optimal (<60)"
                  : "• May Truncate"}
              </span>
            </div>
            <input
              type="text"
              value={title}
              onChange={(e) => {
                setTitle(e.target.value);
                onMetadataUpdate?.({
                  title: e.target.value,
                  description,
                  tags: tags.split(",").map((t) => t.trim()).filter(Boolean),
                  title_alternatives: titleAlternatives,
                });
              }}
              placeholder="e.g. Stop Making This Editing Mistake | #Shorts"
              className="w-full px-3 py-2 rounded-xl border border-white/10 bg-[#0F131D] font-mono text-xs text-white focus:outline-none focus:border-indigo-400"
            />

            {/* Alternative Titles Selector */}
            {titleAlternatives.length > 0 && (
              <div className="space-y-1 pt-1">
                <span className="font-mono text-[10px] uppercase font-semibold text-slate-400 block">
                  Select Alternative Title:
                </span>
                <div className="grid grid-cols-1 gap-1.5">
                  {titleAlternatives.map((alt, idx) => {
                    const isSelected = title === alt.text;
                    return (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => {
                          setTitle(alt.text);
                          onMetadataUpdate?.({
                            title: alt.text,
                            description,
                            tags: tags.split(",").map((t) => t.trim()).filter(Boolean),
                            title_alternatives: titleAlternatives,
                          });
                        }}
                        className={`text-left px-3 py-1.5 rounded-xl border text-[11px] font-mono transition-all flex items-center justify-between gap-2 cursor-pointer ${
                          isSelected
                            ? "bg-indigo-600/25 text-white border-indigo-400/60 font-semibold"
                            : "bg-[#0F131D] text-slate-300 border-white/10 hover:border-white/25 hover:bg-white/5"
                        }`}
                      >
                        <span className="truncate flex-1">
                          <span className="uppercase text-[9px] px-1.5 py-0.5 mr-2 rounded bg-white/10 text-cyan-300">
                            {alt.angle || `Alt ${idx + 1}`}
                          </span>
                          {alt.text}
                        </span>
                        {isSelected && (
                          <CheckCircle2 className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          {/* Schedule Date & Time */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="font-mono text-xs font-semibold text-slate-200 uppercase flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5 text-cyan-400" />
                <span>Publish Time — IST (Asia/Kolkata)</span>
              </label>
              <input
                type="datetime-local"
                value={scheduledDate}
                onChange={(e) => setScheduledDate(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-white/10 bg-[#0F131D] font-mono text-xs text-white focus:outline-none focus:border-indigo-400"
              />
              <span className="font-mono text-[9px] text-slate-400 block mt-0.5">
                Indian Standard Time (UTC+05:30) • Converted to UTC for YouTube
              </span>
            </div>

            {/* Visibility */}
            <div className="space-y-1">
              <label className="font-mono text-xs font-semibold text-slate-200 uppercase block">
                Visibility
              </label>
              <div className="grid grid-cols-3 gap-1.5">
                <button
                  type="button"
                  onClick={() => setVisibility("public")}
                  className={`py-2 px-1 rounded-xl border text-center transition-all flex flex-col items-center justify-center gap-1 cursor-pointer ${
                    visibility === "public"
                      ? "bg-indigo-600 border-indigo-400 text-white font-semibold"
                      : "bg-[#0F131D] border-white/10 text-slate-400 hover:text-white"
                  }`}
                >
                  <Globe className="w-3.5 h-3.5" />
                  <span className="font-mono text-[10px] uppercase font-semibold">Public</span>
                </button>
                <button
                  type="button"
                  onClick={() => setVisibility("unlisted")}
                  className={`py-2 px-1 rounded-xl border text-center transition-all flex flex-col items-center justify-center gap-1 cursor-pointer ${
                    visibility === "unlisted"
                      ? "bg-indigo-600 border-indigo-400 text-white font-semibold"
                      : "bg-[#0F131D] border-white/10 text-slate-400 hover:text-white"
                  }`}
                >
                  <EyeOff className="w-3.5 h-3.5" />
                  <span className="font-mono text-[10px] uppercase font-semibold">Unlisted</span>
                </button>
                <button
                  type="button"
                  onClick={() => setVisibility("private")}
                  className={`py-2 px-1 rounded-xl border text-center transition-all flex flex-col items-center justify-center gap-1 cursor-pointer ${
                    visibility === "private"
                      ? "bg-indigo-600 border-indigo-400 text-white font-semibold"
                      : "bg-[#0F131D] border-white/10 text-slate-400 hover:text-white"
                  }`}
                >
                  <Lock className="w-3.5 h-3.5" />
                  <span className="font-mono text-[10px] uppercase font-semibold">Private</span>
                </button>
              </div>
            </div>
          </div>

          {/* Description & Hashtags */}
          <div className="space-y-1">
            <div className="flex items-center justify-between">
              <label className="font-mono text-xs font-semibold text-slate-200 uppercase block">
                Description &amp; Hashtags
              </label>
              <span className="font-mono text-[10px] text-slate-400">
                Transcript grounded • Hashtags included
              </span>
            </div>
            <textarea
              rows={4}
              value={description}
              onChange={(e) => {
                setDescription(e.target.value);
                onMetadataUpdate?.({
                  title,
                  description: e.target.value,
                  tags: tags.split(",").map((t) => t.trim()).filter(Boolean),
                  title_alternatives: titleAlternatives,
                });
              }}
              placeholder="Summary and key takeaway with relevant #Shorts hashtags..."
              className="w-full p-2.5 rounded-xl border border-white/10 bg-[#0F131D] font-mono text-xs text-white focus:outline-none focus:border-indigo-400 leading-relaxed"
            />
          </div>

          {/* SEO Tags */}
          <div className="space-y-1">
            <div className="flex items-center justify-between">
              <label className="font-mono text-xs font-semibold text-slate-200 uppercase flex items-center gap-1">
                <Tag className="w-3 h-3 text-cyan-400" />
                <span>YouTube Search Tags (Up to 15 Substantive Keywords)</span>
              </label>
              <span className={`font-mono text-[10px] font-semibold ${tagCharCount > 500 ? "text-rose-400" : "text-slate-400"}`}>
                {tagCharCount} / 500 chars • {parsedTagCount} / 15 tags
              </span>
            </div>
            <input
              type="text"
              value={tags}
              onChange={(e) => {
                setTags(e.target.value);
                onMetadataUpdate?.({
                  title,
                  description,
                  tags: e.target.value.split(",").map((t) => t.trim()).filter(Boolean),
                  title_alternatives: titleAlternatives,
                });
              }}
              placeholder="e.g. creator workflow, video editing, shorts hook, storytelling"
              className="w-full px-3 py-2 rounded-xl border border-white/10 bg-[#0F131D] font-mono text-xs text-white focus:outline-none focus:border-indigo-400"
            />
            {(seoAudit || trendingQueries.length > 0) && (
              <div className="pt-1.5 space-y-1.5">
                {seoAudit && (
                  <div className="flex flex-wrap items-center gap-2 font-mono text-[10px]">
                    <span className="px-2 py-0.5 rounded-full border border-cyan-400/30 bg-cyan-500/15 text-cyan-300 font-semibold">
                      SEO Score: {seoAudit.seo_score ?? 0}/100
                    </span>
                    <span className={`px-2 py-0.5 rounded-full border font-semibold ${seoAudit.query_test_passed ? "bg-emerald-500/15 border-emerald-400/30 text-emerald-300" : "bg-amber-500/15 border-amber-400/30 text-amber-300"}`}>
                      Query Test: {seoAudit.query_test_passed ? "PASS" : "NEEDS KEYWORD IN SNIPPET"}
                    </span>
                  </div>
                )}
                {trendingQueries.length > 0 && (
                  <div className="flex flex-wrap items-center gap-1">
                    <span className="font-mono text-[10px] font-semibold text-slate-400 uppercase mr-1">
                      Live Trends (+click):
                    </span>
                    {trendingQueries.slice(0, 6).map((tq) => {
                      const alreadyAdded = parsedTagList.some((pt) => pt.toLowerCase() === tq.toLowerCase());
                      return (
                        <button
                          key={tq}
                          type="button"
                          disabled={alreadyAdded || parsedTagCount >= 15 || tagCharCount + tq.length > 500}
                          onClick={() => {
                            const updated = [...parsedTagList, tq];
                            setTags(updated.join(", "));
                            onMetadataUpdate?.({
                              title,
                              description,
                              tags: updated,
                              title_alternatives: titleAlternatives,
                            });
                          }}
                          className={`px-2 py-0.5 rounded-lg border font-mono text-[10px] transition-all ${
                            alreadyAdded
                              ? "bg-white/5 border-white/10 text-slate-500 cursor-default"
                              : "bg-[#0F131D] border-white/15 text-slate-200 hover:border-cyan-400/50 hover:text-cyan-200 cursor-pointer"
                          }`}
                        >
                          {alreadyAdded ? `✓ ${tq}` : `+ ${tq}`}
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            )}
            <p className="text-[10px] text-slate-400">
              Targeted search keywords (comma-separated, without #). Distinct from hashtags in the description.
            </p>
          </div>
        </div>

        {/* Footer */}
        <div className="p-3.5 border-t border-white/10 bg-[#0F131D] flex items-center justify-between">
          <span className="font-mono text-[11px] text-slate-400 uppercase font-semibold">
            Cost: 1,600 Quota Units
          </span>
          <div className="flex gap-2">
            <button
              onClick={onClose}
              className="px-3.5 py-1.5 rounded-xl border border-white/15 bg-white/5 hover:bg-white/10 text-slate-200 text-xs font-semibold transition-all cursor-pointer"
            >
              Cancel
            </button>
            <button
              onClick={handleSubmit}
              disabled={isSubmitting || isLoadingMetadata}
              className="px-4 py-1.5 rounded-xl bg-gradient-to-r from-indigo-600 to-cyan-500 hover:brightness-110 text-white text-xs font-semibold shadow-lg transition-all flex items-center gap-1.5 disabled:opacity-50 cursor-pointer"
            >
              <Rocket className="w-3.5 h-3.5" />
              <span>{isSubmitting ? "Scheduling..." : "Confirm Schedule"}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
