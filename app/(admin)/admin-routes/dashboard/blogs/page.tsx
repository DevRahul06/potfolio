"use client";
import { PortfolioImage } from "@/components/PortfolioImage";

import Link from "next/link";
import { useState } from "react";
import {
  useGetAllBlogsQuery,
  useDeleteBlogMutation,
} from "@/store/api/portfolioApi";
import { toast } from "sonner";
import { format } from "date-fns";
import type { Blog } from "@/types";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Plus,
  Pencil,
  Trash2,
  BookOpen,
  Search,
  AlertTriangle,
} from "lucide-react";

function DeleteDialog({
  blog,
  onConfirm,
  onCancel,
  isDeleting,
}: {
  blog: Blog;
  onConfirm: () => void;
  onCancel: () => void;
  isDeleting: boolean;
}) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm">
      <div className="w-full max-w-sm rounded-2xl border border-white/8 bg-[#111] p-6">
        <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl bg-red-500/10">
          <AlertTriangle className="h-5 w-5 text-red-400" />
        </div>
        <h3 className="text-sm font-semibold font-poppins-semibold text-white">
          Delete Blog Post
        </h3>
        <p className="mt-1.5 text-xs text-zinc-500 font-poppins-regular">
          Delete{" "}
          <span className="font-medium text-zinc-300 font-poppins-medium">
             &quot;{blog.title}&quot;
          </span>
          ? This cannot be undone.
        </p>
        <div className="mt-5 flex gap-2">
          <Button
            variant="outline"
            size="lg"
            onClick={onCancel}
            disabled={isDeleting}
            className="flex-1 border-white/8 bg-white/4 text-zinc-300 hover:bg-white/8"
          >
            Cancel
          </Button>
          <Button
            size="lg"
            onClick={onConfirm}
            disabled={isDeleting}
            className="flex-1 bg-red-500/90 text-white hover:bg-red-500"
          >
            {isDeleting ? "Deleting…" : "Delete"}
          </Button>
        </div>
      </div>
    </div>
  );
}

export default function BlogsPage() {
  const { data, isLoading } = useGetAllBlogsQuery();
  const [deleteBlog, { isLoading: deleting }] = useDeleteBlogMutation();
  const [search, setSearch] = useState("");
  const [pendingDelete, setPendingDelete] = useState<Blog | null>(null);

  const blogs = data?.blogs ?? [];
  const filtered = blogs.filter(
    (b) =>
      b.title.toLowerCase().includes(search.toLowerCase()) ||
      b.tag?.toLowerCase().includes(search.toLowerCase()),
  );

  const handleDelete = async () => {
    if (!pendingDelete) return;
    try {
      await deleteBlog(pendingDelete._id).unwrap();
      toast.success("Blog post deleted");
      setPendingDelete(null);
    } catch {
      toast.error("Failed to delete");
    }
  };

  return (
    <div className="px-8 py-8">
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h2 className="text-lg font-bold font-poppins-bold text-white">
            Blog Posts
          </h2>
          <p className="text-xs text-zinc-600 font-poppins-medium">
            {blogs.length} post{blogs.length !== 1 ? "s" : ""} total
          </p>
        </div>
        <Link href="/admin-routes/dashboard/blogs/add">
          <Button
            size="lg"
            className="gap-1.5 bg-white text-xs font-semibold text-black hover:bg-zinc-100"
          >
            <Plus className="h-3.5 w-3.5" /> New Post
          </Button>
        </Link>
      </div>

      <div className="relative mb-5">
        <Search className="absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-zinc-600" />
        <input
          type="text"
          placeholder="Search by title or tag…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full rounded-xl border border-white/[0.07] bg-white/3 py-2.5 pl-9 pr-4 text-sm text-white placeholder:text-zinc-700 focus:border-white/20 focus:outline-none"
        />
      </div>

      {/* Grid of cards */}
      {isLoading ? (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {[...Array(6)].map((_, i) => (
            <div
              key={i}
              className="rounded-2xl border border-white/6 p-5 space-y-3"
            >
              <Skeleton className="h-36 w-full rounded-xl bg-white/4" />
              <Skeleton className="h-3 w-3/4 bg-white/4" />
              <Skeleton className="h-2.5 w-1/2 bg-white/4" />
            </div>
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-16">
          <BookOpen className="mb-3 h-8 w-8 text-zinc-800" />
          <p className="text-sm text-zinc-500 font-poppins-semibold">
            {search ? "No posts match your search" : "No blog posts yet"}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {filtered.map((blog) => (
            <div
              key={blog._id}
              className="group overflow-hidden rounded-2xl border border-white/6 bg-white/2 transition-colors hover:border-white/10"
            >
              {/* Cover image */}
              <div className="relative h-36 overflow-hidden bg-white/3">
                {blog.blogImage?.url ? (
                  <PortfolioImage
                    src={blog.blogImage.url}
                    alt={blog.title}
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                ) : (
                  <div className="flex h-full items-center justify-center">
                    <BookOpen className="h-8 w-8 text-zinc-800" />
                  </div>
                )}
                {blog.tag && (
                  <Badge className="absolute left-3 font-poppins-medium top-3 border-0 bg-black/50 px-2 text-[10px] text-white backdrop-blur-sm">
                    {blog.tag}
                  </Badge>
                )}
              </div>

              <div className="p-4">
                <p className="line-clamp-2 text-sm font-semibold text-white font-space-grotesk-light min-h-10">
                  {blog.title}
                </p>
                <p
                  className="mt-1 line-clamp-2 text-[11px] text-zinc-600 min-h-8.5"
                  dangerouslySetInnerHTML={{
                    __html: blog.description?.slice(0, 60) || "",
                  }}
                ></p>

                <div className="mt-3 flex items-center justify-between">
                  <div>
                    <p className="text-xs font-poppins-medium text-zinc-700">{blog.author}</p>
                    {blog.Postdate && (
                      <p className="text-[10px] font-poppins-regular text-zinc-600">
                        {format(new Date(blog.Postdate), "dd MMM yyyy")}
                      </p>
                    )}
                  </div>
                  <div className="flex gap-1">
                    <Link
                      href={`/admin-routes/dashboard/blogs/edit/${blog._id}`}
                    >
                      <button className="rounded-lg p-2 text-zinc-600 hover:bg-white/5 hover:text-white transition-colors">
                        <Pencil className="h-3.5 w-3.5" />
                      </button>
                    </Link>
                    <button
                      onClick={() => setPendingDelete(blog)}
                      className="rounded-lg p-2 text-zinc-600 hover:bg-red-500/10 hover:text-red-400 transition-colors"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {pendingDelete && (
        <DeleteDialog
          blog={pendingDelete}
          onConfirm={handleDelete}
          onCancel={() => setPendingDelete(null)}
          isDeleting={deleting}
        />
      )}
    </div>
  );
}
