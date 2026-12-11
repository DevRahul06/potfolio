"use client";
import { PortfolioImage } from "@/components/PortfolioImage";

import { getApiErrorMessage } from "@/lib/getApiErrorMessage";
import { startTransition, useState, useRef, useEffect, ChangeEvent } from "react";
import { useRouter, useParams } from "next/navigation";
import {
  useGetSingleProjectQuery,
  useUpdateProjectMutation,
} from "@/store/api/portfolioApi";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input }  from "@/components/ui/input";
import { Label }  from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { ArrowLeft, Upload, X, Loader2, Plus } from "lucide-react";
import Link from "next/link";
import { RichTextEditor } from "@/components/admin/RichTextEditor";
// import RichTextEditor from "@/components/admin/RichTextEditor";

export default function EditProjectPage() {
  const { id }   = useParams<{ id: string }>();
  const router   = useRouter();
  const { data, isLoading: fetching } = useGetSingleProjectQuery(id, { skip: !id });
  const [updateProject, { isLoading: saving }] = useUpdateProjectMutation();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [title,        setTitle]        = useState("");
  const [description,  setDescription]  = useState("");
  const [gitLink,      setGitLink]      = useState("");
  const [liveLink,     setLiveLink]     = useState("");
  const [techInput,    setTechInput]    = useState("");
  const [techStack,    setTechStack]    = useState<string[]>([]);
  const [imageFile,    setImageFile]    = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);

  // Pre-fill form once data loads
  useEffect(() => {
    const p = data?.project;
    if (!p) return;
    startTransition(() => {
      setTitle(p.title ?? "");
      setDescription(p.description ?? "");
      setGitLink(p.GitLink ?? "");
      setLiveLink(p.liveLink ?? "");
      setTechStack(p.techStack ?? []);
      setImagePreview(p.images?.url ?? null);
    });
  }, [data]);

  const handleImage = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) { toast.error("Image must be under 5 MB"); return; }
    setImageFile(file);
    setImagePreview(URL.createObjectURL(file));
  };

  const addTech = () => {
    const val = techInput.trim();
    if (!val || techStack.includes(val)) return;
    setTechStack((p) => [...p, val]);
    setTechInput("");
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) { toast.error("Title is required"); return; }

    const fd = new FormData();
    fd.append("title",       title.trim());
    fd.append("description", description.trim());
    fd.append("GitLink",     gitLink.trim());
    fd.append("liveLink",    liveLink.trim());
    techStack.forEach((t) => fd.append("techStack", t));
    if (imageFile) fd.append("images", imageFile);

    try {
      await updateProject({ id, body: fd }).unwrap();
      toast.success("Project updated!");
      router.push("/admin-routes/dashboard/projects");
    } catch (error: unknown) {
      toast.error(getApiErrorMessage(error, "Update failed"));
    }
  };

  if (fetching) {
    return (
      <div className="px-8 py-8 space-y-6">
        <Skeleton className="h-8 w-48 bg-white/4" />
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
          <div className="space-y-5 lg:col-span-2">
            {[...Array(4)].map((_, i) => <Skeleton key={i} className="h-10 w-full bg-white/4" />)}
          </div>
          <Skeleton className="h-48 w-full bg-white/4 rounded-2xl" />
        </div>
      </div>
    );
  }

  return (
    <div className="px-8 py-8">
      <div className="mb-6 flex items-center gap-3">
        <Link href="/admin-routes/dashboard/projects">
          <Button variant="ghost" size="icon" className="h-8 w-8 text-zinc-500 hover:text-white">
            <ArrowLeft className="h-4 w-4" />
          </Button>
        </Link>
        <div>
          <h2 className="text-lg font-bold font-poppins-bold text-white">Edit Project</h2>
          <p className="text-xs text-zinc-600 font-poppins-medium">{data?.project?.title}</p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="grid grid-cols-1 gap-8 lg:grid-cols-3">
        <div className="space-y-5 lg:col-span-2">
          <div className="space-y-1.5">
            <Label className="text-xs font-medium font-poppins-medium text-zinc-400">Title *</Label>
            <Input value={title} onChange={(e) => setTitle(e.target.value)}
              className="border-white/8 bg-white/3 text-sm text-white focus-visible:border-white/20 focus-visible:ring-0" />
          </div>

          <div className="space-y-1.5">
            <Label className="text-xs font-medium font-poppins-medium text-zinc-400">Description</Label>
            {/* <textarea value={description} onChange={(e) => setDescription(e.target.value)} rows={4}
              className="w-full resize-none rounded-xl border border-white/8 bg-white/3 px-3 py-2.5 text-sm text-white focus:border-white/20 focus:outline-none" /> */}
              <RichTextEditor value={description} onChange={setDescription} />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label className="text-xs font-medium font-poppins-medium text-zinc-400">GitHub URL</Label>
              <Input value={gitLink} onChange={(e) => setGitLink(e.target.value)} placeholder="https://github.com/…"
                className="border-white/8 bg-white/3 text-sm text-white placeholder:text-zinc-700 focus-visible:border-white/20 focus-visible:ring-0" />
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs font-medium font-poppins-medium text-zinc-400">Live URL</Label>
              <Input value={liveLink} onChange={(e) => setLiveLink(e.target.value)} placeholder="https://…"
                className="border-white/8 bg-white/3 text-sm text-white placeholder:text-zinc-700 focus-visible:border-white/20 focus-visible:ring-0" />
            </div>
          </div>

          <div className="space-y-1.5">
            <Label className="text-xs font-medium font-poppins-medium text-zinc-400">Tech Stack</Label>
            <div className="flex gap-2">
              <Input value={techInput} onChange={(e) => setTechInput(e.target.value)}
                onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); addTech(); }}}
                placeholder="Add technology…"
                className="border-white/8 bg-white/3 text-sm text-white placeholder:text-zinc-700 focus-visible:border-white/20 focus-visible:ring-0" />
              <Button type="button" onClick={addTech} variant="outline" size="sm"
                className="shrink-0 border-white/8 bg-white/4 text-zinc-300 hover:bg-white/8">
                <Plus className="h-4 w-4" />
              </Button>
            </div>
            {techStack.length > 0 && (
              <div className="flex flex-wrap gap-1.5 pt-1">
                {techStack.map((t) => (
                  <span key={t} className="flex items-center gap-1 rounded-lg border border-white/8 bg-white/4 px-2.5 py-1 text-xs text-zinc-300">
                    {t}
                    <button type="button" onClick={() => setTechStack((p) => p.filter((x) => x !== t))} className="text-zinc-600 hover:text-red-400">
                      <X className="h-3 w-3" />
                    </button>
                  </span>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="space-y-5">
          <div className="space-y-1.5">
            <Label className="text-xs font-medium font-poppins-medium text-zinc-400">Project Image</Label>
            <div onClick={() => fileInputRef.current?.click()}
              className="relative flex min-h-48 cursor-pointer flex-col items-center justify-center overflow-hidden rounded-2xl border border-dashed border-white/12 bg-white/2 transition-colors hover:border-white/20">
              {imagePreview ? (
                <>
                  <PortfolioImage src={imagePreview} alt="Preview" className="h-full w-full object-cover" />
                  <div className="absolute inset-0 flex items-center justify-center bg-black/40 opacity-0 transition-opacity hover:opacity-100">
                    <p className="text-xs font-medium font-poppins-medium text-white">Click to change</p>
                  </div>
                </>
              ) : (
                <>
                  <Upload className="mb-3 h-7 w-7 text-zinc-700" />
                  <p className="text-xs text-zinc-600">Click to upload new image</p>
                </>
              )}
            </div>
            <input ref={fileInputRef} type="file" accept="image/*" onChange={handleImage} className="hidden" />
          </div>

          <Button type="submit" disabled={saving} size="lg"
            className="w-full bg-white text-sm font-semibold font-poppins-semibold text-black hover:bg-zinc-100 disabled:opacity-50">
            {saving
              ? <span className="flex items-center gap-2"><Loader2 className="h-4 w-4 animate-spin" /> Saving…</span>
              : "Save Changes"
            }
          </Button>
        </div>
      </form>
    </div>
  );
}
