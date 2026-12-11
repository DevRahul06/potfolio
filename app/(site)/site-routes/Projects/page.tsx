"use client";
import { PortfolioImage } from "@/components/PortfolioImage";

import { useState } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { useGetAllProjectsQuery } from "@/store/api/portfolioApi";
import { useScrollReveal } from "@/hooks/useScrollReveal";
import { ExternalLink, ArrowUpRight, Search } from "lucide-react";

function Section({ className = "", children }: { className?: string; children: React.ReactNode }) {
  const ref = useScrollReveal();
  return <section ref={ref} className={`relative ${className}`}>{children}</section>;
}

export default function ProjectsPage() {
  const { data, isLoading } = useGetAllProjectsQuery();
  const projects = data?.projects ?? [];

  const [search,      setSearch]      = useState("");
  const [activeFilter,setActiveFilter]= useState("All");

  // Collect all unique tech tags
  const allTech = ["All", ...Array.from(new Set(projects.flatMap((p) => p.techStack ?? [])))].slice(0, 12);

  const filtered = projects.filter((p) => {
    const matchSearch = p.title.toLowerCase().includes(search.toLowerCase()) ||
      p.description?.toLowerCase().includes(search.toLowerCase()) ||
      p.techStack?.some((t) => t.toLowerCase().includes(search.toLowerCase()));
    const matchFilter = activeFilter === "All" || p.techStack?.includes(activeFilter);
    return matchSearch && matchFilter;
  });

  return (
    <div className="pt-24">
      {/* Header */}
      <Section className="px-6 py-20 md:px-10">
        <div className="mx-auto max-w-7xl">
          <motion.div initial={{ opacity: 0, y: 40 }} animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}>
            <div className="mb-5 flex items-center gap-3">
              <span className="h-px w-8 bg-site-accent" />
              <span className="font-mono text-xs uppercase tracking-widest text-site-accent">Work</span>
            </div>
            <h1 className="font-clash text-[clamp(48px,8vw,96px)] font-bold leading-[0.9] tracking-[-0.04em] text-white">
              All Projects
            </h1>
            <p className="mt-6 max-w-lg text-base text-zinc-500">
              A collection of things I&apos;ve built — from side projects to production applications.
            </p>
          </motion.div>
        </div>
      </Section>

      {/* Filters + Search */}
      <Section className="px-6 pb-8 md:px-10">
        <div className="mx-auto max-w-7xl">
          {/* Search */}
          <div className="relative mb-6">
            <Search className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-600" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search projects…"
              className="w-full rounded-2xl border border-white/[0.07] bg-white/3 py-3 pl-11 pr-5 text-sm text-white placeholder:text-zinc-700 focus:border-white/20 focus:outline-none md:w-80"
            />
          </div>

          {/* Tech filters */}
          <div className="flex flex-wrap gap-2">
            {allTech.map((tag) => (
              <motion.button
                key={tag}
                onClick={() => setActiveFilter(tag)}
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.97 }}
                className={`rounded-full px-4 py-1.5 text-xs font-medium transition-all ${
                  activeFilter === tag
                    ? "bg-site-accent text-black"
                    : "border border-white/8 text-zinc-500 hover:text-white"
                }`}
              >
                {tag}
              </motion.button>
            ))}
          </div>
        </div>
      </Section>

      {/* Grid */}
      <Section className="px-6 pb-32 md:px-10">
        <div className="mx-auto max-w-7xl">
          {isLoading ? (
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
              {[...Array(6)].map((_, i) => (
                <div key={i} className="animate-pulse rounded-3xl border border-white/5 bg-white/2 p-6 space-y-4">
                  <div className="h-48 rounded-2xl bg-white/4" />
                  <div className="h-4 w-3/4 rounded bg-white/4" />
                  <div className="h-3 w-full rounded bg-white/3" />
                </div>
              ))}
            </div>
          ) : filtered.length === 0 ? (
            <div className="py-24 text-center text-zinc-600">No projects match your search.</div>
          ) : (
            <motion.div layout className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
              <AnimatePresence mode="popLayout">
                {filtered.map((project, i) => (
                  <motion.div
                    key={project._id}
                    layout
                    initial={{ opacity: 0, y: 24 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.96 }}
                    transition={{ delay: i * 0.05 }}
                    whileHover={{ y: -8 }}
                    className="card-shine group overflow-hidden rounded-3xl border border-white/6 bg-[#0e0e0e]"
                  >
                    {/* Image */}
                    <div className="relative h-52 overflow-hidden bg-white/2">
                      {project.images?.url
                        ? <PortfolioImage src={project.images.url} alt={project.title}
                            className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105" />
                        : <div className="flex h-full items-center justify-center">
                            <span className="font-clash text-6xl font-bold text-zinc-800">{i + 1}</span>
                          </div>
                      }
                      <div className="absolute inset-0 bg-linear-to-t from-[#0e0e0e] via-transparent to-transparent" />
                    </div>

                    <div className="p-6">
                      <div className="mb-3 flex flex-wrap gap-1.5">
                        {project.techStack?.slice(0, 4).map((t) => (
                          <span key={t} className="rounded-full border border-white/[0.07] bg-white/3 px-2.5 py-0.5 text-[10px] font-medium text-zinc-600">
                            {t}
                          </span>
                        ))}
                      </div>

                      <h3 className="font-clash text-xl font-bold text-white">{project.title}</h3>
                      <p className="mt-2 text-sm leading-relaxed text-zinc-500 line-clamp-3"  dangerouslySetInnerHTML={{
                        __html: project.description || "",
                      }}></p>

                      <div className="mt-5 flex items-center justify-between">
                        <div className="flex gap-3">
                          {project.GitLink && (
                            <a href={project.GitLink} target="_blank" rel="noreferrer"
                              className="flex items-center gap-1.5 text-xs text-zinc-600 hover:text-white transition-colors">
                              {/* <Github className="h-3.5 w-3.5" />  */} Code
                            </a>
                          )}
                          {project.liveLink && (
                            <a href={project.liveLink} target="_blank" rel="noreferrer"
                              className="flex items-center gap-1.5 text-xs text-zinc-600 hover:text-white transition-colors">
                              <ExternalLink className="h-3.5 w-3.5" /> Live
                            </a>
                          )}
                        </div>
                        <Link href={`/projects/${project._id}`}
                          className="flex h-8 w-8 items-center justify-center rounded-full border border-white/8 text-zinc-600 hover:border-site-accent hover:text-site-accent transition-all">
                          <ArrowUpRight className="h-3.5 w-3.5" />
                        </Link>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </AnimatePresence>
            </motion.div>
          )}
        </div>
      </Section>
    </div>
  );
}
