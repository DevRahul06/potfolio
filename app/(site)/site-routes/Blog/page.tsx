"use client";
import { PortfolioImage } from "@/components/PortfolioImage";

import { useState } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { useGetAllBlogsQuery } from "@/store/api/portfolioApi";
import { useScrollReveal } from "@/hooks/useScrollReveal";
import { format } from "date-fns";
import { ArrowUpRight, Search } from "lucide-react";

export default function BlogsPage() {
  const { data, isLoading } = useGetAllBlogsQuery();
  const blogs    = data?.blogs ?? [];
  const [search, setSearch] = useState("");
  const [tag,    setTag]    = useState("All");
  const ref = useScrollReveal();

  const allTags  = ["All", ...Array.from(new Set(blogs.map((b) => b.tag).filter(Boolean)))];
  const sorted   = [...blogs].sort((a, b) => new Date(b.Postdate ?? 0).getTime() - new Date(a.Postdate ?? 0).getTime());
  const filtered = sorted.filter((b) => {
    const matchSearch = b.title.toLowerCase().includes(search.toLowerCase()) ||
      b.description?.toLowerCase().includes(search.toLowerCase()) ||
      b.author?.toLowerCase().includes(search.toLowerCase());
    const matchTag = tag === "All" || b.tag === tag;
    return matchSearch && matchTag;
  });

  const [featured, ...rest] = filtered;

  return (
    <div className="pt-24" ref={ref}>
      {/* Header */}
      <section className="px-6 py-20 md:px-10">
        <div className="mx-auto max-w-7xl">
          <motion.div initial={{ opacity: 0, y: 40 }} animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}>
            <div className="mb-5 flex items-center gap-3">
              <span className="h-px w-8 bg-site-accent" />
              <span className="font-mono text-xs uppercase tracking-widest text-site-accent">Writing</span>
            </div>
            <h1 className="font-clash text-[clamp(48px,8vw,96px)] font-bold leading-[0.9] tracking-[-0.04em] text-white">
              Blog & Articles
            </h1>
            <p className="mt-6 max-w-lg text-base text-zinc-500">
              Thoughts on web development, design, and the craft of building things.
            </p>
          </motion.div>
        </div>
      </section>

      {/* Search + tags */}
      <section className="px-6 pb-8 md:px-10">
        <div className="mx-auto max-w-7xl flex flex-col gap-5 sm:flex-row sm:items-center">
          <div className="relative">
            <Search className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-600" />
            <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search posts…"
              className="w-full rounded-2xl border border-white/[0.07] bg-white/3 py-3 pl-11 pr-5 text-sm text-white placeholder:text-zinc-700 focus:border-white/20 focus:outline-none sm:w-64" />
          </div>
          <div className="flex flex-wrap gap-2">
            {allTags.map((t) => (
              <button key={t} onClick={() => setTag(t)}
                className={`rounded-full px-4 py-1.5 text-xs font-medium transition-all ${
                  tag === t ? "bg-site-accent text-black" : "border border-white/8 text-zinc-500 hover:text-white"
                }`}>{t}</button>
            ))}
          </div>
        </div>
      </section>

      {/* Content */}
      <section className="px-6 pb-32 md:px-10">
        <div className="mx-auto max-w-7xl">
          {isLoading ? (
            <div className="grid gap-6 md:grid-cols-3">
              {[...Array(6)].map((_, i) => (
                <div key={i} className="animate-pulse rounded-3xl border border-white/5 bg-white/2 overflow-hidden">
                  <div className="h-44 bg-white/4" />
                  <div className="p-5 space-y-3">
                    <div className="h-3 w-3/4 rounded bg-white/4" />
                    <div className="h-2.5 w-full rounded bg-white/3" />
                  </div>
                </div>
              ))}
            </div>
          ) : filtered.length === 0 ? (
            <div className="py-24 text-center text-zinc-600">No posts found.</div>
          ) : (
            <>
              {/* Featured post */}
              {featured && !search && tag === "All" && (
                <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }}
                  whileHover={{ y: -4 }}
                  className="card-shine group mb-8 overflow-hidden rounded-3xl border border-white/6 bg-[#0e0e0e] md:flex">
                  <div className="relative h-64 overflow-hidden bg-white/2 md:h-auto md:w-2/5 shrink-0">
                    {featured.blogImage?.url
                      ? <PortfolioImage src={featured.blogImage.url} alt={featured.title}
                          className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105" />
                      : <div className="flex h-full items-center justify-center">
                          <span className="font-clash text-8xl font-bold text-zinc-800">1</span>
                        </div>
                    }
                    {featured.tag && (
                      <span className="absolute left-4 top-4 rounded-full bg-site-accent px-3 py-1 text-[10px] font-bold text-black">
                        {featured.tag}
                      </span>
                    )}
                  </div>
                  <div className="flex flex-col justify-center p-8 md:p-10">
                    <p className="font-mono text-xs text-zinc-600 mb-3">
                      Featured · {featured.Postdate ? format(new Date(featured.Postdate), "dd MMM yyyy") : ""}
                    </p>
                    <h2 className="font-clash text-3xl font-bold text-white leading-tight">{featured.title}</h2>
                    <p className="mt-4 text-sm leading-relaxed text-zinc-500 line-clamp-3">{featured.description}</p>
                    <Link href={`/blogs/${featured._id}`}
                      className="mt-6 inline-flex items-center gap-2 text-sm font-medium text-site-accent hover:text-white transition-colors">
                      Read Article <ArrowUpRight className="h-4 w-4" />
                    </Link>
                  </div>
                </motion.div>
              )}

              {/* Rest grid */}
              <motion.div layout className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
                <AnimatePresence mode="popLayout">
                  {(search || tag !== "All" ? filtered : rest).map((blog, i) => (
                    <motion.div key={blog._id} layout
                      initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, scale: 0.96 }} transition={{ delay: i * 0.05 }}
                      whileHover={{ y: -6 }}
                      className="card-shine group overflow-hidden rounded-3xl border border-white/6 bg-[#0e0e0e]">
                      <div className="relative h-44 overflow-hidden bg-white/2">
                        {blog.blogImage?.url
                          ? <PortfolioImage src={blog.blogImage.url} alt={blog.title}
                              className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105" />
                          : <div className="flex h-full items-center justify-center text-zinc-800">
                              <span className="font-clash text-5xl font-bold">{i + 2}</span>
                            </div>
                        }
                        {blog.tag && (
                          <span className="absolute left-3 top-3 rounded-full bg-site-accent px-2.5 py-0.5 text-[9px] font-bold text-black">
                            {blog.tag}
                          </span>
                        )}
                      </div>
                      <div className="p-5">
                        <p className="font-mono text-[10px] text-zinc-600">
                          {blog.Postdate ? format(new Date(blog.Postdate), "dd MMM yyyy") : ""}
                          {blog.author ? ` · ${blog.author}` : ""}
                        </p>
                        <h3 className="mt-2 font-clash text-lg font-bold text-white line-clamp-2">{blog.title}</h3>
                        <p className="mt-2 text-xs leading-relaxed text-zinc-600 line-clamp-3">{blog.description}</p>
                        <Link href={`/blogs/${blog._id}`}
                          className="mt-4 flex items-center gap-1.5 text-xs font-medium text-zinc-500 hover:text-site-accent transition-colors">
                          Read more <ArrowUpRight className="h-3 w-3" />
                        </Link>
                      </div>
                    </motion.div>
                  ))}
                </AnimatePresence>
              </motion.div>
            </>
          )}
        </div>
      </section>
    </div>
  );
}