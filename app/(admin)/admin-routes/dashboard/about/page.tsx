"use client";
import { PortfolioImage } from "@/components/PortfolioImage";

import { getApiErrorMessage } from "@/lib/getApiErrorMessage";
import { startTransition, useState, useRef, useEffect, ChangeEvent } from "react";
import {
  useGetAboutQuery,
  useCreateAboutMutation,
  useUpdateAboutMutation,
} from "@/store/api/portfolioApi";
import { toast }    from "sonner";
import { Button }   from "@/components/ui/button";
import { Input }    from "@/components/ui/input";
import { Label }    from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { Upload, Loader2, Save } from "lucide-react";

export default function AboutPage() {
  const { data, isLoading }                    = useGetAboutQuery();
  const [createAbout, { isLoading: creating }] = useCreateAboutMutation();
  const [updateAbout, { isLoading: updating }] = useUpdateAboutMutation();

  const img1Ref = useRef<HTMLInputElement>(null);
  const img2Ref = useRef<HTMLInputElement>(null);

  const [title,    setTitle]    = useState("");
  const [text1,    setText1]    = useState("");
  const [text2,    setText2]    = useState("");
  const [img1File, setImg1File] = useState<File | null>(null);
  const [img2File, setImg2File] = useState<File | null>(null);
  const [img1Preview, setImg1Preview] = useState<string | null>(null);
  const [img2Preview, setImg2Preview] = useState<string | null>(null);

  const existing = data?.about;

  useEffect(() => {
    if (!existing) return;
    startTransition(() => {
      setTitle(existing.title ?? "");
      setText1(existing.text1 ?? "");
      setText2(existing.text2 ?? "");
      setImg1Preview(existing.image1?.url ?? null);
      setImg2Preview(existing.image2?.url ?? null);
    });
  }, [existing]);

  const handleImg = (n: 1 | 2) => (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (n === 1) { setImg1File(file); setImg1Preview(URL.createObjectURL(file)); }
    else         { setImg2File(file); setImg2Preview(URL.createObjectURL(file)); }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) { toast.error("Title is required"); return; }
    if (!existing && !img1File) { toast.error("Primary image is required"); return; }

    const fd = new FormData();
    fd.append("title", title.trim());
    fd.append("text1", text1.trim());
    if (text2) fd.append("text2", text2.trim());
    if (img1File) fd.append("image1", img1File);
    if (img2File) fd.append("image2", img2File);

    try {
      if (existing) {
        await updateAbout(fd).unwrap();
        toast.success("About section updated!");
      } else {
        await createAbout(fd).unwrap();
        toast.success("About section created!");
      }
    } catch (error: unknown) {
      toast.error(getApiErrorMessage(error, "Save failed"));
    }
  };

  const isSaving = creating || updating;

  if (isLoading) {
    return (
      <div className="px-8 py-8 space-y-6">
        <Skeleton className="h-7 w-40 bg-white/[0.04]" />
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
          <div className="space-y-4 lg:col-span-2">
            {[...Array(4)].map((_, i) => <Skeleton key={i} className="h-10 w-full bg-white/[0.04]" />)}
          </div>
          <div className="space-y-4">
            <Skeleton className="h-40 w-full rounded-2xl bg-white/[0.04]" />
            <Skeleton className="h-40 w-full rounded-2xl bg-white/[0.04]" />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="px-8 py-8">
      <div className="mb-6">
        <h2 className="text-lg font-bold text-white">About Section</h2>
        <p className="text-xs text-zinc-600">
          {existing ? "Update your about page content" : "Set up your about page for the first time"}
        </p>
      </div>

      <form onSubmit={handleSubmit} className="grid grid-cols-1 gap-8 lg:grid-cols-3">

        {/* Text fields */}
        <div className="space-y-5 lg:col-span-2">
          <div className="space-y-1.5">
            <Label className="text-xs font-medium text-zinc-400">Section Title *</Label>
            <Input value={title} onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. About Me" 
              className="border-white/[0.08] bg-white/[0.03] text-sm text-white placeholder:text-zinc-700 focus-visible:border-white/20 focus-visible:ring-0" />
          </div>

          <div className="space-y-1.5">
            <Label className="text-xs font-medium text-zinc-400">Primary Text *</Label>
            <textarea value={text1} onChange={(e) => setText1(e.target.value)} rows={5}
              placeholder="Write your main about me paragraph…"
              className="w-full resize-none rounded-xl border border-white/[0.08] bg-white/[0.03] px-3 py-2.5 text-sm text-white placeholder:text-zinc-700 focus:border-white/20 focus:outline-none" />
          </div>

          <div className="space-y-1.5">
            <Label className="text-xs font-medium text-zinc-400">Secondary Text (optional)</Label>
            <textarea value={text2} onChange={(e) => setText2(e.target.value)} rows={4}
              placeholder="Additional paragraph…"
              className="w-full resize-none rounded-xl border border-white/[0.08] bg-white/[0.03] px-3 py-2.5 text-sm text-white placeholder:text-zinc-700 focus:border-white/20 focus:outline-none" />
          </div>
        </div>

        {/* Images + save */}
        <div className="space-y-5">
          {/* Image 1 */}
          <div className="space-y-1.5">
            <Label className="text-xs font-medium text-zinc-400">Primary Image {!existing && "*"}</Label>
            <div onClick={() => img1Ref.current?.click()}
              className="relative flex min-h-40 cursor-pointer flex-col items-center justify-center overflow-hidden rounded-2xl border border-dashed border-white/[0.12] bg-white/[0.02] hover:border-white/20 transition-colors">
              {img1Preview ? (
                <>
                  <PortfolioImage src={img1Preview} alt="Primary" className="h-full w-full object-cover" />
                  <div className="absolute inset-0 flex items-center justify-center bg-black/40 opacity-0 hover:opacity-100 transition-opacity">
                    <p className="text-xs font-medium text-white">Click to change</p>
                  </div>
                </>
              ) : (
                <>
                  <Upload className="mb-2 h-6 w-6 text-zinc-700" />
                  <p className="text-xs text-zinc-600">Primary image</p>
                </>
              )}
            </div>
            <input ref={img1Ref} type="file" accept="image/*" onChange={handleImg(1)} className="hidden" />
          </div>

          {/* Image 2 */}
          <div className="space-y-1.5">
            <Label className="text-xs font-medium text-zinc-400">Secondary Image (optional)</Label>
            <div onClick={() => img2Ref.current?.click()}
              className="relative flex min-h-32 cursor-pointer flex-col items-center justify-center overflow-hidden rounded-2xl border border-dashed border-white/[0.12] bg-white/[0.02] hover:border-white/20 transition-colors">
              {img2Preview ? (
                <>
                  <PortfolioImage src={img2Preview} alt="Secondary" className="h-full w-full object-cover" />
                  <div className="absolute inset-0 flex items-center justify-center bg-black/40 opacity-0 hover:opacity-100 transition-opacity">
                    <p className="text-xs font-medium text-white">Click to change</p>
                  </div>
                </>
              ) : (
                <>
                  <Upload className="mb-2 h-5 w-5 text-zinc-700" />
                  <p className="text-xs text-zinc-600">Secondary image</p>
                </>
              )}
            </div>
            <input ref={img2Ref} type="file" accept="image/*" onChange={handleImg(2)} className="hidden" />
          </div>

          <Button type="submit" disabled={isSaving}
            className="w-full gap-2 bg-white text-sm font-semibold text-black hover:bg-zinc-100 disabled:opacity-50">
            {isSaving
              ? <span className="flex items-center gap-2"><Loader2 className="h-4 w-4 animate-spin" /> Saving…</span>
              : <><Save className="h-4 w-4" /> {existing ? "Save Changes" : "Create About"}</>
            }
          </Button>
        </div>
      </form>
    </div>
  );
}
