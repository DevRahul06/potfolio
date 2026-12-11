"use client";
import { PortfolioImage } from "@/components/PortfolioImage";

import { getApiErrorMessage } from "@/lib/getApiErrorMessage";
import { startTransition, useState, useRef, useEffect, ChangeEvent } from "react";
import { useRouter, useParams } from "next/navigation";
import { useGetSingleBlogQuery, useUpdateBlogMutation } from "@/store/api/portfolioApi";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input }  from "@/components/ui/input";
import { Label }  from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { ArrowLeft, Upload, Loader2 } from "lucide-react";
import { format } from "date-fns";
import Link from "next/link";
import { RichTextEditor } from "@/components/admin/RichTextEditor";

export default function EditBlogPage() {
  const { id }   = useParams<{ id: string }>();
  const router   = useRouter();
  const { data, isLoading: fetching } = useGetSingleBlogQuery(id, { skip: !id });
  const [updateBlog, { isLoading: saving }] = useUpdateBlogMutation();
  const fileRef = useRef<HTMLInputElement>(null);

  const [title,       setTitle]       = useState("");
  const [description, setDescription] = useState("");
  const [tag,         setTag]         = useState("");
  const [author,      setAuthor]      = useState("");
  const [postdate,    setPostdate]    = useState("");
  const [imageFile,   setImageFile]   = useState<File | null>(null);
  const [imagePreview,setImagePreview]= useState<string | null>(null);

  useEffect(() => {
    const b = data?.blog;
    if (!b) return;
    startTransition(() => {
      setTitle(b.title ?? "");
      setDescription(b.description ?? "");
      setTag(b.tag ?? "");
      setAuthor(b.author ?? "");
      setPostdate(b.Postdate ? format(new Date(b.Postdate), "yyyy-MM-dd") : "");
      setImagePreview(b.blogImage?.url ?? null);
    });
  }, [data]);

  const handleImage = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setImageFile(file);
    setImagePreview(URL.createObjectURL(file));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) { toast.error("Title is required"); return; }

    const fd = new FormData();
    fd.append("title",       title.trim());
    fd.append("description", description.trim());
    fd.append("tag",         tag.trim());
    fd.append("author",      author.trim());
    fd.append("Postdate",    postdate);
    if (imageFile) fd.append("blogImage", imageFile);

    try {
      await updateBlog({ id, body: fd }).unwrap();
      toast.success("Blog post updated!");
      router.push("/admin-routes/dashboard/blogs");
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
          <Skeleton className="h-52 w-full rounded-2xl bg-white/4" />
        </div>
      </div>
    );
  }

  return (
    <div className="px-8 py-8">
      <div className="mb-6 flex items-center gap-3">
        <Link href="/admin-routes/dashboard/blogs">
          <Button variant="ghost" size="icon" className="h-8 w-8 text-zinc-500 hover:text-white">
            <ArrowLeft className="h-4 w-4" />
          </Button>
        </Link>
        <div>
          <h2 className="text-lg font-bold font-poppins-bold text-white">Edit Blog Post</h2>
          <p className="text-xs text-zinc-600 truncate max-w-xs font-poppins-medium">{data?.blog?.title}</p>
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
            <Label className="text-xs font-medium font-poppins-medium text-zinc-400">Content</Label>
            {/* <textarea value={description} onChange={(e) => setDescription(e.target.value)} rows={6}
              className="w-full resize-none rounded-xl border border-white/8 bg-white/3 px-3 py-2.5 text-sm text-white focus:border-white/20 focus:outline-none" /> */}
              <RichTextEditor
              value={description}
              onChange={setDescription}
              // placeholder="Write your blog content here…"
              minHeight={360}
              maxHeight={600}
            />

          </div>

          <div className="grid grid-cols-3 gap-4">
            <div className="space-y-1.5">
              <Label className="text-xs font-medium font-poppins-medium text-zinc-400">Tag</Label>
              <Input value={tag} onChange={(e) => setTag(e.target.value)}
                className="border-white/8 bg-white/3 text-sm text-white focus-visible:border-white/20 focus-visible:ring-0" />
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs font-medium font-poppins-medium text-zinc-400">Author</Label>
              <Input value={author} onChange={(e) => setAuthor(e.target.value)}
                className="border-white/8 bg-white/3 text-sm text-white focus-visible:border-white/20 focus-visible:ring-0" />
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs font-medium font-poppins-medium text-zinc-400">Post Date</Label>
              <Input type="date" value={postdate} onChange={(e) => setPostdate(e.target.value)}
                className="border-white/8 bg-white/3 text-sm text-white focus-visible:border-white/20 focus-visible:ring-0 scheme-dark" />
            </div>
          </div>
        </div>

        <div className="space-y-5">
          <div className="space-y-1.5">
            <Label className="text-xs font-medium font-poppins-medium text-zinc-400">Cover Image</Label>
            <div onClick={() => fileRef.current?.click()}
              className="relative flex min-h-52 cursor-pointer flex-col items-center justify-center overflow-hidden rounded-2xl border border-dashed border-white/12 bg-white/2 hover:border-white/20 transition-colors">
              {imagePreview ? (
                <>
                  <PortfolioImage src={imagePreview} alt="Cover" className="h-full w-full object-cover" />
                  <div className="absolute inset-0 flex items-center justify-center bg-black/40 opacity-0 hover:opacity-100 transition-opacity">
                    <p className="text-xs font-medium font-poppins-medium text-white">Click to change</p>
                  </div>
                </>
              ) : (
                <>
                  <Upload className="mb-3 h-7 w-7 text-zinc-700" />
                  <p className="text-xs text-zinc-600">Upload cover</p>
                </>
              )}
            </div>
            <input ref={fileRef} type="file" accept="image/*" onChange={handleImage} className="hidden" />
          </div>

          <Button type="submit" size="lg" disabled={saving}
            className="w-full bg-white text-sm font-semibold text-black hover:bg-zinc-100 disabled:opacity-50">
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
