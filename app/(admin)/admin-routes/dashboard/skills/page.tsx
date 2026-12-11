"use client";
import { PortfolioImage } from "@/components/PortfolioImage";

import { getApiErrorMessage } from "@/lib/getApiErrorMessage";
import { useState, useRef, ChangeEvent } from "react";
import { useGetAllSkillsQuery, useAddSkillMutation, useDeleteSkillMutation } from "@/store/api/portfolioApi";
import { toast } from "sonner";
import type { Skill } from "@/types";
import { Skeleton } from "@/components/ui/skeleton";
import { Button }   from "@/components/ui/button";
import { Input }    from "@/components/ui/input";
import { Label }    from "@/components/ui/label";
import { Lightbulb, Trash2, Upload, Plus, X, AlertTriangle, Loader2 } from "lucide-react";

function DeleteDialog({ skill, onConfirm, onCancel, isDeleting }: {
  skill: Skill; onConfirm: () => void; onCancel: () => void; isDeleting: boolean;
}) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm">
      <div className="w-full max-w-sm rounded-2xl border border-white/8 bg-[#111] p-6">
        <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl bg-red-500/10">
          <AlertTriangle className="h-5 w-5 text-red-400" />
        </div>
        <h3 className="text-sm font-semibold font-poppins-semibold text-white">Delete Skill</h3>
        <p className="mt-1.5 text-xs text-zinc-500">
          Remove <span className="font-medium font-poppins-medium font-poppins-medium text-zinc-300">&quot;{skill.title}&quot;</span>?
        </p>
        <div className="mt-5 flex gap-2">
          <Button variant="outline" size="lg" onClick={onCancel} disabled={isDeleting}
            className="flex-1 border-white/8 bg-white/4 text-zinc-300 hover:bg-white/8">Cancel</Button>
          <Button size="lg" onClick={onConfirm} disabled={isDeleting}
            className="flex-1 bg-red-500/90 text-white hover:bg-red-500">
            {isDeleting ? "Removing…" : "Remove"}
          </Button>
        </div>
      </div>
    </div>
  );
}

export default function SkillsPage() {
  const { data, isLoading }                 = useGetAllSkillsQuery();
  const [addSkill,    { isLoading: adding }]   = useAddSkillMutation();
  const [deleteSkill, { isLoading: deleting }] = useDeleteSkillMutation();

  const fileRef = useRef<HTMLInputElement>(null);
  const [showForm,    setShowForm]    = useState(false);
  const [pendingDel,  setPendingDel]  = useState<Skill | null>(null);
  const [title,       setTitle]       = useState("");
  const [text,        setText]        = useState("");
  const [proficiency, setProficiency] = useState("80");
  const [svgFile,     setSvgFile]     = useState<File | null>(null);
  const [svgPreview,  setSvgPreview]  = useState<string | null>(null);

  const skills = data?.skills ?? [];

  const handleFile = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setSvgFile(file);
    setSvgPreview(URL.createObjectURL(file));
  };

  const resetForm = () => {
    setTitle(""); setText(""); setProficiency("80");
    setSvgFile(null); setSvgPreview(null); setShowForm(false);
  };

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) { toast.error("Title is required"); return; }
    if (!svgFile)      { toast.error("Skill icon is required"); return; }

    const fd = new FormData();
    fd.append("title",       title.trim());
    fd.append("text",        text.trim());
    fd.append("proficiency", proficiency);
    fd.append("svg",         svgFile);

    try {
      await addSkill(fd).unwrap();
      toast.success("Skill added!");
      resetForm();
    } catch (error: unknown) {
      toast.error(getApiErrorMessage(error, "Failed to add skill"));
    }
  };

  const handleDelete = async () => {
    if (!pendingDel) return;
    try {
      await deleteSkill(pendingDel._id).unwrap();
      toast.success("Skill removed");
      setPendingDel(null);
    } catch {
      toast.error("Failed to remove skill");
    }
  };

  return (
    <div className="px-8 py-8">
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h2 className="text-lg font-bold font-poppins-bold text-white">Skills</h2>
          <p className="text-xs text-zinc-600">{skills.length} skill{skills.length !== 1 ? "s" : ""} tracked</p>
        </div>
        <Button size="lg" onClick={() => setShowForm((v) => !v)}
          className="gap-1.5 bg-white text-xs font-semibold font-poppins-semibold text-black hover:bg-zinc-100">
          {showForm ? <><X className="h-3.5 w-3.5" /> Cancel</> : <><Plus className="h-3.5 w-3.5" /> Add Skill</>}
        </Button>
      </div>

      {/* Add form */}
      {showForm && (
        <form onSubmit={handleAdd} className="mb-8 rounded-2xl border border-white/[0.07] bg-white/2.5 p-6">
          <p className="mb-5 text-sm font-semibold font-poppins-semibold text-white">New Skill</p>
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-4">
            <div className="space-y-1.5">
              <Label className="text-xs font-medium font-poppins-medium text-zinc-400">Title *</Label>
              <Input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g. React"
                className="border-white/8 bg-white/3 text-sm text-white placeholder:text-zinc-700 focus-visible:border-white/20 focus-visible:ring-0" />
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs font-medium font-poppins-medium text-zinc-400">Description</Label>
              <Input value={text} onChange={(e) => setText(e.target.value)} placeholder="Short description"
                className="border-white/8 bg-white/3 text-sm text-white placeholder:text-zinc-700 focus-visible:border-white/20 focus-visible:ring-0" />
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs font-medium font-poppins-medium text-zinc-400">Proficiency: {proficiency}%</Label>
              <input type="range" min="0" max="100" value={proficiency}
                onChange={(e) => setProficiency(e.target.value)}
                className="w-full accent-white" />
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs font-medium font-poppins-medium text-zinc-400">Icon / SVG *</Label>
              <div onClick={() => fileRef.current?.click()}
                className="flex h-10 cursor-pointer items-center gap-2 rounded-xl border border-dashed border-white/12 bg-white/2 px-3 hover:border-white/20 transition-colors">
                {svgPreview
                  ? <PortfolioImage src={svgPreview} alt="icon preview" className="h-6 w-6 object-contain" />
                  : <Upload className="h-4 w-4 text-zinc-700" />
                }
                <span className="text-xs text-zinc-600">{svgFile ? svgFile.name : "Upload icon"}</span>
              </div>
              <input ref={fileRef} type="file" accept="image/*,.svg" onChange={handleFile} className="hidden" />
            </div>
          </div>
          <div className="mt-5 flex justify-end gap-2">
            <Button type="button" variant="outline" size="lg" onClick={resetForm}
              className="border-white/8 bg-white/4 text-zinc-400 hover:bg-white/8">Cancel</Button>
            <Button type="submit" size="lg" disabled={adding}
              className="bg-white text-xs font-semibold text-black hover:bg-zinc-100">
              {adding ? <span className="flex items-center gap-2"><Loader2 className="h-3.5 w-3.5 animate-spin" /> Adding…</span> : "Add Skill"}
            </Button>
          </div>
        </form>
      )}

      {/* Skills grid */}
      {isLoading ? (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
          {[...Array(10)].map((_, i) => (
            <div key={i} className="rounded-2xl border border-white/6 p-5 space-y-3">
              <Skeleton className="h-12 w-12 rounded-xl bg-white/4" />
              <Skeleton className="h-3 w-24 bg-white/4" />
              <Skeleton className="h-1.5 w-full rounded bg-white/4" />
            </div>
          ))}
        </div>
      ) : skills.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-16">
          <Lightbulb className="mb-3 h-8 w-8 text-zinc-800" />
          <p className="text-sm text-zinc-500 font-poppins-regular">No skills added yet</p>
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
          {skills.map((skill) => (
            <div key={skill._id}
              className="group relative overflow-hidden rounded-2xl border border-white/6 bg-white/2 p-5 transition-colors hover:border-white/10">
              {/* Delete button */}
              <button onClick={() => setPendingDel(skill)}
                className="absolute right-3 top-3 rounded-lg p-1.5 text-zinc-700 opacity-0 transition-all group-hover:opacity-100 hover:bg-red-500/10 hover:text-red-400">
                <Trash2 className="h-3.5 w-3.5" />
              </button>

              {/* Icon */}
              <div className="mb-3 flex h-12 w-12 items-center justify-center overflow-hidden rounded-xl bg-white/5">
                {skill.svg?.url
                  ? <PortfolioImage src={skill.svg.url} alt={skill.title} className="h-8 w-8 object-contain" />
                  : <Lightbulb className="h-6 w-6 text-zinc-600" />
                }
              </div>

              <p className="text-sm font-semibold font-space-grotesk-light text-white">{skill.title}</p>
              {skill.text && <p className="mt-0.5 text-[11px] text-zinc-600 font-poppins-regular line-clamp-2">{skill.text}</p>}

              {/* Proficiency bar */}
              <div className="mt-3">
                <div className="flex items-center justify-between mb-1">
                  <span className="text-[10px] text-zinc-700 font-poppins-medium">Proficiency</span>
                  <span className="text-[10px] font-medium font-poppins-medium text-zinc-500">{skill.proficiency}%</span>
                </div>
                <div className="h-1 w-full overflow-hidden rounded-full bg-white/6">
                  <div
                    className="h-full rounded-full bg-white/40 transition-all"
                    style={{ width: `${Math.min(Number(skill.proficiency), 100)}%` }}
                  />
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {pendingDel && (
        <DeleteDialog skill={pendingDel} onConfirm={handleDelete}
          onCancel={() => setPendingDel(null)} isDeleting={deleting} />
      )}
    </div>
  );
}
