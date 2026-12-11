"use client";
import { getApiErrorMessage } from "@/lib/getApiErrorMessage";
import { toPlainText } from "@/lib/text";
// app/(admin)/admin-routes/dashboard/timeline/page.tsx
//
// Fix: backend timelineSchema expects:
//   { title, description, timeline: { from: Date, to?: String } }
//
// The nested timeline.from field is required by the schema.
// We now send the payload with explicit Content-Type: application/json
// via the fixed addTimeline RTK Query endpoint.

import { useState } from "react";
import {
  useGetAllTimelinesQuery,
  useAddTimelineMutation,
  useDeleteTimelineMutation,
} from "@/store/api/portfolioApi";
import { toast } from "sonner";
import type { TimelineItem } from "@/types";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { format } from "date-fns";
import { Clock, Plus, Trash2, X, AlertTriangle, Loader2 } from "lucide-react";

// ─── Delete Confirm Dialog ──────────────────────────────────────────────────
function DeleteDialog({
  item,
  onConfirm,
  onCancel,
  isDeleting,
}: {
  item: TimelineItem;
  onConfirm: () => void;
  onCancel: () => void;
  isDeleting: boolean;
}) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm">
      <div className="w-full max-w-sm rounded-2xl border border-white/[0.08] bg-[#111] p-6">
        <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl bg-red-500/10">
          <AlertTriangle className="h-5 w-5 text-red-400" />
        </div>
        <h3 className="text-sm font-semibold text-white">
          Delete Timeline Entry
        </h3>
        <p className="mt-1.5 text-xs text-zinc-500">
          Remove{" "}
          <span className="font-medium text-zinc-300">&quot;{item.title}&quot;</span>?
        </p>
        <div className="mt-5 flex gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={onCancel}
            disabled={isDeleting}
            className="flex-1 border-white/[0.08] bg-white/[0.04] text-zinc-300 hover:bg-white/[0.08]"
          >
            Cancel
          </Button>
          <Button
            size="sm"
            onClick={onConfirm}
            disabled={isDeleting}
            className="flex-1 bg-red-500/90 text-white hover:bg-red-500"
          >
            {isDeleting ? "Removing…" : "Remove"}
          </Button>
        </div>
      </div>
    </div>
  );
}

// ─── Timeline Page ──────────────────────────────────────────────────────────
export default function TimelinePage() {
  const { data, isLoading } = useGetAllTimelinesQuery();
  const [addTimeline, { isLoading: adding }] = useAddTimelineMutation();
  const [deleteTimeline, { isLoading: deleting }] = useDeleteTimelineMutation();

  const [showForm, setShowForm] = useState(false);
  const [pendingDel, setPendingDel] = useState<TimelineItem | null>(null);

  // Form state
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");

  const timelines = data?.timelines ?? [];
  const sorted = [...timelines].sort(
    (a, b) =>
      new Date(b.timeline.from).getTime() - new Date(a.timeline.from).getTime(),
  );

  const resetForm = () => {
    setTitle("");
    setDescription("");
    setFrom("");
    setTo("");
    setShowForm(false);
  };

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();

    // ── Validations ──────────────────────────────────────────────────────────
    if (!title.trim()) {
      toast.error("Title is required");
      return;
    }
    if (!from) {
      toast.error("Start date is required");
      return;
    }

    // ── Payload — must match timelineSchema exactly ───────────────────────────
    //  Schema: { title, description, timeline: { from: Date, to?: String } }
    //  The endpoint now sets Content-Type: application/json explicitly.
    const payload = {
      title: title.trim(),
      description: description.trim(),
      from, // "2020-07-01" — backend parses to Date
      ...(to ? { to } : {}), // only include `to` if not empty
    };

    try {
      await addTimeline(payload).unwrap();
      toast.success("Timeline entry added!");
      resetForm();
    } catch (error: unknown) {
      // Show the exact backend error message for easier debugging
      toast.error(getApiErrorMessage(error, "Failed to add entry"));
    }
  };

  const handleDelete = async () => {
    if (!pendingDel) return;
    try {
      await deleteTimeline(pendingDel._id).unwrap();
      toast.success("Entry removed");
      setPendingDel(null);
    } catch (error: unknown) {
      toast.error(getApiErrorMessage(error, "Failed to remove entry"));
    }
  };

  return (
    <div className="px-8 py-8">
      {/* Header */}
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h2 className="text-lg font-bold text-white">Timeline</h2>
          <p className="text-xs text-zinc-600">
            {timelines.length} career milestone
            {timelines.length !== 1 ? "s" : ""}
          </p>
        </div>
        <Button
          size="sm"
          onClick={() => setShowForm((v) => !v)}
          className="gap-1.5 bg-white text-xs font-semibold text-black hover:bg-zinc-100"
        >
          {showForm ? (
            <>
              <X className="h-3.5 w-3.5" /> Cancel
            </>
          ) : (
            <>
              <Plus className="h-3.5 w-3.5" /> Add Entry
            </>
          )}
        </Button>
      </div>

      {/* Add form */}
      {showForm && (
        <form
          onSubmit={handleAdd}
          className="mb-8 rounded-2xl border border-white/[0.07] bg-white/[0.025] p-6"
        >
          <p className="mb-5 text-sm font-semibold text-white">
            New Timeline Entry
          </p>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {/* Title */}
            <div className="space-y-1.5 md:col-span-2">
              <Label className="text-xs font-medium text-zinc-400">
                Title *
              </Label>
              <Input
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Frontend Developer at Acme Corp"
                className="border-white/[0.08] bg-white/[0.03] text-sm text-white placeholder:text-zinc-700 focus-visible:border-white/20 focus-visible:ring-0"
              />
            </div>

            {/* Description */}
            <div className="space-y-1.5 md:col-span-2">
              <Label className="text-xs font-medium text-zinc-400">
                Description
              </Label>
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                rows={3}
                placeholder="What did you do / achieve?"
                className="w-full resize-none rounded-xl border border-white/[0.08] bg-white/[0.03] px-3 py-2.5 text-sm text-white placeholder:text-zinc-700 focus:border-white/20 focus:outline-none"
              />
            </div>

            {/* From date */}
            <div className="space-y-1.5">
              <Label className="text-xs font-medium text-zinc-400">
                From (Start Date) *
              </Label>
              <Input
                type="date"
                value={from}
                onChange={(e) => setFrom(e.target.value)}
                className="border-white/[0.08] bg-white/[0.03] text-sm text-white focus-visible:border-white/20 focus-visible:ring-0 [color-scheme:dark]"
              />
              {/* Hint: show what will be sent */}
              {from && (
                <p className="text-[10px] text-zinc-700 font-mono">
                  Sending as: {from}
                </p>
              )}
            </div>

            {/* To date */}
            <div className="space-y-1.5">
              <Label className="text-xs font-medium text-zinc-400">
                To (End Date) — leave blank if current
              </Label>
              <Input
                type="date"
                value={to}
                onChange={(e) => setTo(e.target.value)}
                className="border-white/[0.08] bg-white/[0.03] text-sm text-white focus-visible:border-white/20 focus-visible:ring-0 [color-scheme:dark]"
              />
              {!to && (
                <p className="text-[10px] text-zinc-700">
                  Will show as &quot;Present&quot;
                </p>
              )}
            </div>
          </div>

          {/* Preview of what will be sent — helps catch issues before submit */}
          {(title || from) && (
            <div className="mt-4 rounded-xl border border-white/[0.05] bg-white/[0.02] p-3">
              <p className="text-[10px] font-mono text-zinc-700 mb-1">
                Preview payload:
              </p>
              <pre className="text-[10px] font-mono text-zinc-500 whitespace-pre-wrap">
                {JSON.stringify(
                  {
                    title: title.trim() || "(empty)",
                    description: description.trim() || undefined,
                    timeline: {
                      from: from || "(required)",
                      ...(to ? { to } : {}),
                    },
                  },
                  null,
                  2,
                )}
              </pre>
            </div>
          )}

          <div className="mt-5 flex justify-end gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={resetForm}
              className="border-white/[0.08] bg-white/[0.04] text-zinc-400 hover:bg-white/[0.08]"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              size="sm"
              disabled={adding}
              className="bg-white text-xs font-semibold text-black hover:bg-zinc-100"
            >
              {adding ? (
                <span className="flex items-center gap-2">
                  <Loader2 className="h-3.5 w-3.5 animate-spin" /> Adding…
                </span>
              ) : (
                "Add Entry"
              )}
            </Button>
          </div>
        </form>
      )}

      {/* Timeline list */}
      {isLoading ? (
        <div className="space-y-4">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="flex gap-4">
              <div className="flex flex-col items-center gap-1">
                <Skeleton className="h-3 w-3 rounded-full bg-white/[0.06]" />
                <Skeleton className="w-0.5 flex-1 bg-white/[0.04]" />
              </div>
              <div className="mb-6 flex-1 space-y-2 pb-2">
                <Skeleton className="h-3 w-48 bg-white/[0.04]" />
                <Skeleton className="h-2.5 w-full bg-white/[0.04]" />
                <Skeleton className="h-2 w-24 bg-white/[0.04]" />
              </div>
            </div>
          ))}
        </div>
      ) : sorted.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-16">
          <Clock className="mb-3 h-8 w-8 text-zinc-800" />
          <p className="text-sm text-zinc-500">No timeline entries yet</p>
          <p className="mt-1 text-xs text-zinc-700">
            Click &quot;Add Entry&quot; to add your career milestones
          </p>
        </div>
      ) : (
        <div className="relative">
          {sorted.map((item, idx) => (
            <div key={item._id} className="group flex gap-5">
              {/* Dot + line */}
              <div className="flex flex-col items-center">
                <div className="relative z-10 mt-1 h-2.5 w-2.5 rounded-full border border-white/20 bg-white/30" />
                {idx < sorted.length - 1 && (
                  <div className="mt-1 w-px flex-1 bg-white/[0.06]" />
                )}
              </div>

              {/* Content card */}
              <div className="mb-8 min-w-0 flex-1 rounded-2xl border border-white/[0.06] bg-white/[0.015] p-5">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="text-sm font-semibold text-white">
                      {item.title}
                    </p>
                    <p className="mt-0.5 font-mono text-[11px] text-zinc-600">
                      {format(new Date(item.timeline.from), "MMM yyyy")}
                      {" – "}
                      {item.timeline.to
                        ? format(new Date(item.timeline.to), "MMM yyyy")
                        : "Present"}
                    </p>
                  </div>
                  <button
                    onClick={() => setPendingDel(item)}
                    className="shrink-0 rounded-lg p-1.5 text-zinc-700 opacity-0 transition-all group-hover:opacity-100 hover:bg-red-500/10 hover:text-red-400"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
                {item.description && (
                  <p className="mt-2 text-xs leading-relaxed text-zinc-500">
                    {toPlainText(item.description)}
                  </p>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Confirm delete */}
      {pendingDel && (
        <DeleteDialog
          item={pendingDel}
          onConfirm={handleDelete}
          onCancel={() => setPendingDel(null)}
          isDeleting={deleting}
        />
      )}
    </div>
  );
}
