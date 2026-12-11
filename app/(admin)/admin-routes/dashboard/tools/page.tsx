"use client";
import { PortfolioImage } from "@/components/PortfolioImage";

import { getApiErrorMessage } from "@/lib/getApiErrorMessage";
import { useState, useRef, ChangeEvent } from "react";
import {
  useGetAllToolsQuery,
  useAddToolMutation,
  useDeleteToolMutation,
} from "@/store/api/portfolioApi";
import { toast }    from "sonner";
import type { ToolApplication } from "@/types";
import { Skeleton } from "@/components/ui/skeleton";
import { Button }   from "@/components/ui/button";
import { Input }    from "@/components/ui/input";
import { Label }    from "@/components/ui/label";
import { Wrench, Plus, Trash2, Upload, X, AlertTriangle, Loader2 } from "lucide-react";

function DeleteDialog({ tool, onConfirm, onCancel, isDeleting }: {
  tool: ToolApplication; onConfirm: () => void; onCancel: () => void; isDeleting: boolean;
}) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm">
      <div className="w-full max-w-sm rounded-2xl border border-white/[0.08] bg-[#111] p-6">
        <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl bg-red-500/10">
          <AlertTriangle className="h-5 w-5 text-red-400" />
        </div>
        <h3 className="text-sm font-semibold text-white">Remove Tool</h3>
        <p className="mt-1.5 text-xs text-zinc-500">Remove <span className="font-medium text-zinc-300">&quot;{tool.name}&quot;</span>?</p>
        <div className="mt-5 flex gap-2">
          <Button variant="outline" size="sm" onClick={onCancel} disabled={isDeleting}
            className="flex-1 border-white/[0.08] bg-white/[0.04] text-zinc-300 hover:bg-white/[0.08]">Cancel</Button>
          <Button size="sm" onClick={onConfirm} disabled={isDeleting}
            className="flex-1 bg-red-500/90 text-white hover:bg-red-500">
            {isDeleting ? "Removing…" : "Remove"}
          </Button>
        </div>
      </div>
    </div>
  );
}

export default function ToolsPage() {
  const { data, isLoading }                 = useGetAllToolsQuery();
  const [addTool,    { isLoading: adding }]   = useAddToolMutation();
  const [deleteTool, { isLoading: deleting }] = useDeleteToolMutation();

  const fileRef = useRef<HTMLInputElement>(null);
  const [showForm,   setShowForm]   = useState(false);
  const [pendingDel, setPendingDel] = useState<ToolApplication | null>(null);
  const [name,       setName]       = useState("");
  const [svgFile,    setSvgFile]    = useState<File | null>(null);
  const [svgPreview, setSvgPreview] = useState<string | null>(null);

  const tools = data?.toolsApplications ?? [];

  const handleFile = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setSvgFile(file);
    setSvgPreview(URL.createObjectURL(file));
  };

  const resetForm = () => { setName(""); setSvgFile(null); setSvgPreview(null); setShowForm(false); };

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) { toast.error("Tool name is required"); return; }
    if (!svgFile)     { toast.error("Tool icon is required"); return; }

    const fd = new FormData();
    fd.append("name", name.trim());
    fd.append("svg",  svgFile);

    try {
      await addTool(fd).unwrap();
      toast.success(`${name} added!`);
      resetForm();
    } catch (error: unknown) {
      toast.error(getApiErrorMessage(error, "Failed to add tool"));
    }
  };

  const handleDelete = async () => {
    if (!pendingDel) return;
    try {
      await deleteTool(pendingDel._id).unwrap();
      toast.success("Tool removed");
      setPendingDel(null);
    } catch {
      toast.error("Failed to remove tool");
    }
  };

  return (
    <div className="px-8 py-8">
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h2 className="text-lg font-bold text-white">Tools & Apps</h2>
          <p className="text-xs text-zinc-600">{tools.length} tool{tools.length !== 1 ? "s" : ""} in your arsenal</p>
        </div>
        <Button size="sm" onClick={() => setShowForm((v) => !v)}
          className="gap-1.5 bg-white text-xs font-semibold text-black hover:bg-zinc-100">
          {showForm ? <><X className="h-3.5 w-3.5" /> Cancel</> : <><Plus className="h-3.5 w-3.5" /> Add Tool</>}
        </Button>
      </div>

      {/* Add form */}
      {showForm && (
        <form onSubmit={handleAdd}
          className="mb-8 flex items-end gap-4 rounded-2xl border border-white/[0.07] bg-white/[0.025] p-6">
          <div className="flex-1 space-y-1.5">
            <Label className="text-xs font-medium text-zinc-400">Tool Name *</Label>
            <Input value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. VS Code, Figma, Docker…"
              className="border-white/[0.08] bg-white/[0.03] text-sm text-white placeholder:text-zinc-700 focus-visible:border-white/20 focus-visible:ring-0" />
          </div>

          <div className="space-y-1.5">
            <Label className="text-xs font-medium text-zinc-400">Icon *</Label>
            <div onClick={() => fileRef.current?.click()}
              className="flex h-10 w-40 cursor-pointer items-center gap-2 rounded-xl border border-dashed border-white/[0.12] bg-white/[0.02] px-3 hover:border-white/20 transition-colors">
              {svgPreview
                ? <PortfolioImage src={svgPreview} alt="icon" className="h-6 w-6 object-contain" />
                : <Upload className="h-4 w-4 text-zinc-700" />
              }
              <span className="truncate text-xs text-zinc-600">{svgFile ? svgFile.name : "Upload icon"}</span>
            </div>
            <input ref={fileRef} type="file" accept="image/*,.svg" onChange={handleFile} className="hidden" />
          </div>

          <Button type="submit" size="sm" disabled={adding}
            className="bg-white text-xs font-semibold text-black hover:bg-zinc-100">
            {adding ? <span className="flex items-center gap-2"><Loader2 className="h-3.5 w-3.5 animate-spin" /> Adding…</span> : "Add"}
          </Button>
        </form>
      )}

      {/* Tools grid */}
      {isLoading ? (
        <div className="grid grid-cols-3 gap-4 sm:grid-cols-4 lg:grid-cols-6 xl:grid-cols-8">
          {[...Array(12)].map((_, i) => (
            <div key={i} className="flex flex-col items-center gap-2 rounded-2xl border border-white/[0.06] p-4">
              <Skeleton className="h-10 w-10 rounded-xl bg-white/[0.04]" />
              <Skeleton className="h-2.5 w-16 bg-white/[0.04]" />
            </div>
          ))}
        </div>
      ) : tools.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-16">
          <Wrench className="mb-3 h-8 w-8 text-zinc-800" />
          <p className="text-sm text-zinc-500">No tools added yet</p>
        </div>
      ) : (
        <div className="grid grid-cols-3 gap-3 sm:grid-cols-4 lg:grid-cols-6 xl:grid-cols-8">
          {tools.map((tool) => (
            <div key={tool._id}
              className="group relative flex flex-col items-center gap-2 rounded-2xl border border-white/[0.06] bg-white/[0.02] p-4 transition-colors hover:border-white/10">
              {/* Delete button */}
              <button onClick={() => setPendingDel(tool)}
                className="absolute right-2 top-2 rounded-lg p-1 text-zinc-700 opacity-0 transition-all group-hover:opacity-100 hover:bg-red-500/10 hover:text-red-400">
                <Trash2 className="h-3 w-3" />
              </button>

              <div className="flex h-10 w-10 items-center justify-center overflow-hidden rounded-xl bg-white/[0.06]">
                {tool.svg?.url
                  ? <PortfolioImage src={tool.svg.url} alt={tool.name} className="h-7 w-7 object-contain" />
                  : <Wrench className="h-5 w-5 text-zinc-600" />
                }
              </div>
              <p className="text-center text-[11px] font-medium text-zinc-300 line-clamp-1">{tool.name}</p>
            </div>
          ))}
        </div>
      )}

      {pendingDel && (
        <DeleteDialog tool={pendingDel} onConfirm={handleDelete}
          onCancel={() => setPendingDel(null)} isDeleting={deleting} />
      )}
    </div>
  );
}
