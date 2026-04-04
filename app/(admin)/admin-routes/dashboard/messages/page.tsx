"use client";

import { useState } from "react";
import { useGetAllMessagesQuery, useDeleteMessageMutation } from "@/store/api/portfolioApi";
import { toast } from "sonner";
import { format, formatDistanceToNow } from "date-fns";
import type { Message } from "@/types";
import { Skeleton } from "@/components/ui/skeleton";
import { Button }   from "@/components/ui/button";
import { Inbox, Trash2, ChevronDown, ChevronUp, AlertTriangle, Search } from "lucide-react";

function DeleteDialog({ onConfirm, onCancel, isDeleting }: {
  onConfirm: () => void; onCancel: () => void; isDeleting: boolean;
}) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm">
      <div className="w-full max-w-sm rounded-2xl border border-white/8 bg-[#111] p-6">
        <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl bg-red-500/10">
          <AlertTriangle className="h-5 w-5 text-red-400" />
        </div>
        <h3 className="text-sm font-semibold font-poppins-semibold text-white">Delete Message</h3>
        <p className="mt-1.5 text-xs text-zinc-500 font-poppins-regular">This message will be permanently removed.</p>
        <div className="mt-5 flex gap-2">
          <Button variant="outline" size="lg" onClick={onCancel} disabled={isDeleting}
            className="flex-1 border-white/8 bg-white/4 text-zinc-300 hover:bg-white/8">Cancel</Button>
          <Button size="lg" onClick={onConfirm} disabled={isDeleting}
            className="flex-1 bg-red-500/90 text-white hover:bg-red-500">
            {isDeleting ? "Deleting…" : "Delete"}
          </Button>
        </div>
      </div>
    </div>
  );
}

function MessageCard({ msg, onDelete }: { msg: Message; onDelete: (id: string) => void }) {
  const [expanded, setExpanded] = useState(false);

  return (
    <div className="overflow-hidden rounded-2xl border border-white/6 bg-white/1.5 transition-colors hover:border-white/9">
      <div className="flex items-start gap-4 p-5">
        {/* Avatar */}
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white/6 text-sm font-poppins-bold font-bold text-zinc-300">
          {msg.senderName?.charAt(0)?.toUpperCase() ?? "?"}
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0">
              <p className="text-sm font-semibold font-space-grotesk-light text-white">{msg.senderName}</p>
              <p className="mt-0.5 text-xs font-medium text-zinc-400 font-poppins-medium">{msg.subject}</p>
            </div>
            <div className="flex shrink-0 items-center gap-2">
              <span className="text-[10px] text-zinc-700 font-poppins-regular">
                {formatDistanceToNow(new Date(msg.createdAt), { addSuffix: true })}
              </span>
              <button onClick={() => onDelete(msg._id)}
                className="rounded-lg p-1.5 text-zinc-600 font-poppins-regular hover:bg-red-500/10 hover:text-red-400 transition-colors">
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>

          {/* Message preview / full */}
          <div className="mt-2">
            <p className={`text-xs text-zinc-500 font-poppins-regular ${!expanded ? "line-clamp-2" : ""}`}>
              {msg.message}
            </p>
            {msg.message?.length > 100 && (
              <button onClick={() => setExpanded((v) => !v)}
                className="mt-1.5 flex items-center gap-1 text-[10px] font-medium text-zinc-600 hover:text-zinc-300 transition-colors">
                {expanded ? <><ChevronUp className="h-3 w-3" /> Show less</> : <><ChevronDown className="h-3 w-3" /> Read more</>}
              </button>
            )}
          </div>

          <p className="mt-2 text-[10px] text-zinc-800">
            {format(new Date(msg.createdAt), "dd MMM yyyy · HH:mm")}
          </p>
        </div>
      </div>
    </div>
  );
}

export default function MessagesPage() {
  const { data, isLoading }                  = useGetAllMessagesQuery();
  const [deleteMessage, { isLoading: deleting }] = useDeleteMessageMutation();
  const [pendingId,  setPendingId]           = useState<string | null>(null);
  const [search,     setSearch]             = useState("");

  const messages = data?.messages ?? [];
  const sorted   = [...messages].sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );
  const filtered = sorted.filter(
    (m) =>
      m.senderName.toLowerCase().includes(search.toLowerCase()) ||
      m.subject.toLowerCase().includes(search.toLowerCase()) ||
      m.message.toLowerCase().includes(search.toLowerCase())
  );

  const handleDelete = async () => {
    if (!pendingId) return;
    try {
      await deleteMessage(pendingId).unwrap();
      toast.success("Message deleted");
      setPendingId(null);
    } catch {
      toast.error("Failed to delete message");
    }
  };

  return (
    <div className="px-8 py-8">
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h2 className="text-lg font-bold text-white">Messages</h2>
          <p className="text-xs text-zinc-600">
            {messages.length} message{messages.length !== 1 ? "s" : ""} in inbox
          </p>
        </div>
      </div>

      <div className="relative mb-5">
        <Search className="absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-zinc-600" />
        <input type="text" placeholder="Search messages…" value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full rounded-xl border border-white/[0.07] bg-white/3 py-2.5 pl-9 pr-4 text-sm text-white placeholder:text-zinc-700 focus:border-white/20 focus:outline-none" />
      </div>

      {isLoading ? (
        <div className="space-y-3">
          {[...Array(5)].map((_, i) => (
            <div key={i} className="rounded-2xl border border-white/6 p-5">
              <div className="flex gap-4">
                <Skeleton className="h-10 w-10 shrink-0 rounded-xl bg-white/4" />
                <div className="flex-1 space-y-2">
                  <Skeleton className="h-3 w-32 bg-white/4" />
                  <Skeleton className="h-2.5 w-48 bg-white/4" />
                  <Skeleton className="h-2.5 w-full bg-white/4" />
                  <Skeleton className="h-2.5 w-3/4 bg-white/4" />
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-16">
          <Inbox className="mb-3 h-8 w-8 text-zinc-800" />
          <p className="text-sm text-zinc-500">
            {search ? "No messages match your search" : "Your inbox is empty"}
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((msg) => (
            <MessageCard key={msg._id} msg={msg} onDelete={setPendingId} />
          ))}
        </div>
      )}

      {pendingId && (
        <DeleteDialog onConfirm={handleDelete} onCancel={() => setPendingId(null)} isDeleting={deleting} />
      )}
    </div>
  );
}