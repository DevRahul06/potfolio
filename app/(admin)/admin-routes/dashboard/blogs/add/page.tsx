"use client";
import { PortfolioImage } from "@/components/PortfolioImage";
// app/(admin)/admin-routes/dashboard/blogs/add/page.tsx

import { getApiErrorMessage } from "@/lib/getApiErrorMessage";
import { useState, useRef, ChangeEvent } from "react";
import { useRouter } from "next/navigation";
import { useAddBlogMutation } from "@/store/api/portfolioApi";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ArrowLeft, Upload, Loader2 } from "lucide-react";
import Link from "next/link";

export default function AddBlogPage() {
  const router = useRouter();
  const [addBlog, { isLoading }] = useAddBlogMutation();
  const fileRef = useRef<HTMLInputElement>(null);

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [tag, setTag] = useState("");
  const [author, setAuthor] = useState("");
  const [postdate, setPostdate] = useState("");
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);

  const handleImage = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setImageFile(file);
    setImagePreview(URL.createObjectURL(file));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const form = new FormData(e.currentTarget as HTMLFormElement);
    const textValue = (field: string, fallback: string) => {
      const submitted = form.get(field);
      return (typeof submitted === "string" ? submitted : fallback).trim();
    };
    const titleValue = textValue("title", title);
    const descriptionValue = textValue("description", description);
    const tagValue = textValue("tag", tag);
    const authorValue = textValue("author", author);
    const postDateValue = textValue("Postdate", postdate);
    const submittedImage = form.get("blogImage");
    const coverImage =
      submittedImage instanceof File && submittedImage.size > 0
        ? submittedImage
        : imageFile;

    if (!titleValue) {
      toast.error("Title is required");
      return;
    }
    if (!descriptionValue) {
      toast.error("Blog content is required");
      return;
    }
    if (!coverImage) {
      toast.error("Cover image is required");
      return;
    }

    const fd = new FormData();
    fd.append("title", titleValue);
    fd.append("description", descriptionValue);
    fd.append("tag", tagValue);
    fd.append("author", authorValue);
    fd.append("Postdate", postDateValue);
    fd.append("blogImage", coverImage);

    try {
      await addBlog(fd).unwrap();
      toast.success("Blog post published!");
      router.push("/admin-routes/dashboard/blogs");
    } catch (error: unknown) {
      toast.error(getApiErrorMessage(error, "Failed to publish"));
    }
  };

  return (
    <div className="px-8 py-8">
      <div className="mb-6 flex items-center gap-3">
        <Link href="/admin-routes/dashboard/blogs">
          <Button
            variant="ghost"
            size="icon"
            className="h-8 w-8 text-zinc-500 hover:text-white"
          >
            <ArrowLeft className="h-4 w-4" />
          </Button>
        </Link>
        <h2 className="text-lg font-bold text-white">New Blog Post</h2>
      </div>

      <form
        onSubmit={handleSubmit}
        className="grid grid-cols-1 gap-8 lg:grid-cols-3"
      >
        <div className="space-y-5 lg:col-span-2">
          <div className="space-y-1.5">
            <Label className="text-xs font-medium font-poppins-medium text-zinc-400">
              Title *
            </Label>
            <Input
              name="title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Post title…"
              className="border-white/8 bg-white/3 text-sm text-white placeholder:text-zinc-700 focus-visible:border-white/20 focus-visible:ring-0"
            />
          </div>

          <div className="space-y-1.5">
            <Label className="text-xs font-medium font-poppins-medium text-zinc-400">
              Content / Description
            </Label>
            <textarea
              name="description"
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              rows={14}
              required
              aria-label="Blog post content"
              placeholder="Write your blog post here. HTML paragraphs and headings are supported."
              className="min-h-[360px] w-full resize-y rounded-xl border border-white/8 bg-white/3 px-3 py-3 text-sm leading-7 text-white placeholder:text-zinc-700 focus:border-white/20 focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-3 gap-4">
            <div className="space-y-1.5">
              <Label className="text-xs font-medium font-poppins-medium text-zinc-400">
                Tag / Category
              </Label>
              <Input
                name="tag"
                value={tag}
                onChange={(e) => setTag(e.target.value)}
                placeholder="e.g. React"
                className="border-white/8 bg-white/3 text-sm text-white placeholder:text-zinc-700 focus-visible:border-white/20 focus-visible:ring-0"
              />
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs font-medium font-poppins-medium text-zinc-400">
                Author
              </Label>
              <Input
                name="author"
                value={author}
                onChange={(e) => setAuthor(e.target.value)}
                placeholder="Your name"
                className="border-white/8 bg-white/3 text-sm text-white placeholder:text-zinc-700 focus-visible:border-white/20 focus-visible:ring-0"
              />
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs font-medium font-poppins-medium text-zinc-400">
                Post Date
              </Label>
              <Input
                name="Postdate"
                type="date"
                value={postdate}
                onChange={(e) => setPostdate(e.target.value)}
                className="border-white/8 bg-white/3 text-sm text-white focus-visible:border-white/20 focus-visible:ring-0 scheme-dark"
              />
            </div>
          </div>
        </div>

        <div className="space-y-5">
          <div className="space-y-1.5">
            <Label className="text-xs font-medium font-poppins-medium text-zinc-400">
              Cover Image *
            </Label>
            <div
              onClick={() => fileRef.current?.click()}
              className="relative flex min-h-52 cursor-pointer flex-col items-center justify-center overflow-hidden rounded-2xl border border-dashed border-white/12 bg-white/2 hover:border-white/20 hover:bg-white/4 transition-colors"
            >
              {imagePreview ? (
                <>
                  <PortfolioImage
                    src={imagePreview}
                    alt="Cover preview"
                    className="h-full w-full object-cover"
                  />
                  <div className="absolute inset-0 flex items-center justify-center bg-black/40 opacity-0 hover:opacity-100 transition-opacity">
                    <p className="text-xs font-medium font-poppins-medium text-white">
                      Click to change
                    </p>
                  </div>
                </>
              ) : (
                <>
                  <Upload className="mb-3 h-7 w-7 text-zinc-700" />
                  <p className="text-xs text-zinc-600">Upload cover image</p>
                </>
              )}
            </div>
            <input
              ref={fileRef}
              name="blogImage"
              type="file"
              accept="image/*"
              onChange={handleImage}
              className="hidden"
            />
          </div>

          <Button
            type="submit"
            disabled={isLoading}
            size="lg"
            className="w-full bg-white text-sm font-semibold font-poppins-semibold text-black hover:bg-zinc-100 disabled:opacity-50"
          >
            {isLoading ? (
              <span className="flex items-center gap-2">
                <Loader2 className="h-4 w-4 animate-spin" /> Publishing…
              </span>
            ) : (
              "Publish Post"
            )}
          </Button>
        </div>
      </form>
    </div>
  );
}
