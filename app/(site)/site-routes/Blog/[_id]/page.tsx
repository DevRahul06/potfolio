"use client";
import { PortfolioImage } from "@/components/PortfolioImage";

import { useParams } from "next/navigation";
import Link from "next/link";
import { motion } from "framer-motion";
import { useGetSingleBlogQuery } from "@/store/api/portfolioApi";
import { ArrowLeft, Calendar, User, Tag } from "lucide-react";
import { format } from "date-fns";

export default function BlogDetailPage() {
  const { _id } = useParams<{ _id: string }>();
  const { data, isLoading } = useGetSingleBlogQuery(_id, { skip: !_id });
  const blog = data?.blog;
  console.log(_id)

  if (isLoading) return (
    <div className="flex min-h-screen items-center justify-center pt-24">
      <div className="h-6 w-6 animate-spin rounded-full border-2 border-white/10 border-t-white/60" />
    </div>
  );

  if (!blog) return (
    <div className="flex min-h-screen flex-col items-center justify-center pt-24 text-center">
      <p className="text-zinc-500">Post not found.</p>
      <Link href="/blogs" className="mt-4 text-sm text-zinc-600 hover:text-white transition-colors">
        ← Back to blog
      </Link>
    </div>
  );

  return (
    <div className="pt-24">
      <div className="mx-auto max-w-3xl px-6 py-16 md:px-10">
        {/* Back */}
        <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }}>
          <Link href="/blogs"
            className="mb-10 flex items-center gap-2 text-sm text-zinc-500 hover:text-white transition-colors">
            <ArrowLeft className="h-4 w-4" /> All Posts
          </Link>
        </motion.div>

        {/* Header */}
        <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}>
          {blog.tag && (
            <span className="mb-4 inline-flex items-center gap-1.5 rounded-full bg-site-accent px-3 py-1 text-xs font-bold text-black">
              <Tag className="h-3 w-3" /> {blog.tag}
            </span>
          )}
          <h1 className="font-clash text-[clamp(32px,5vw,60px)] font-bold leading-tight tracking-tight text-white">
            {blog.title}
          </h1>
          <div className="mt-5 flex flex-wrap items-center gap-5 text-xs text-zinc-500">
            {blog.author && (
              <span className="flex items-center gap-1.5 font-mono">
                <User className="h-3.5 w-3.5" /> {blog.author}
              </span>
            )}
            {blog.Postdate && (
              <span className="flex items-center gap-1.5 font-mono">
                <Calendar className="h-3.5 w-3.5" />
                {format(new Date(blog.Postdate), "dd MMMM yyyy")}
              </span>
            )}
          </div>
        </motion.div>

        {/* Cover image */}
        {blog.blogImage?.url && (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="mt-10 overflow-hidden rounded-3xl border border-white/6">
            <PortfolioImage src={blog.blogImage.url} alt={blog.title} className="w-full object-cover" />
          </motion.div>
        )}

        {/* Content — rendered HTML from TipTap ─────────────────────────────
            prose-content class is defined in app/editor.css
            It styles h1-h3, p, ul, ol, code, pre, blockquote, a, img etc.
        ──────────────────────────────────────────────────────────────────── */}
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.4 }}
          className="mt-12">
          {blog.description ? (
            <div
              className="prose-content"
              dangerouslySetInnerHTML={{ __html: blog.description }}
            />
          ) : (
            <p className="text-zinc-500">No content yet.</p>
          )}
        </motion.div>

        {/* Footer */}
        <div className="mt-16 border-t border-white/6 pt-10">
          <Link href="/blogs"
            className="inline-flex items-center gap-2 text-sm text-zinc-500 hover:text-white transition-colors">
            <ArrowLeft className="h-4 w-4" /> Back to blog
          </Link>
        </div>
      </div>
    </div>
  );
}