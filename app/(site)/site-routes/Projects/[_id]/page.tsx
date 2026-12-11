"use client";
import { PortfolioImage } from "@/components/PortfolioImage";

import { useParams } from "next/navigation";
import Link from "next/link";
import { motion } from "framer-motion";
import { useGetSingleProjectQuery } from "@/store/api/portfolioApi";
import { ArrowLeft, ExternalLink, Calendar } from "lucide-react";
import { format } from "date-fns";

export default function ProjectDetailPage() {
  const { _id } = useParams<{ _id: string }>();
  const { data, isLoading } = useGetSingleProjectQuery(_id, { skip: !_id });
  const project = data?.project;

  if (isLoading) return (
    <div className="flex min-h-screen items-center justify-center pt-24">
      <div className="h-6 w-6 animate-spin rounded-full border-2 border-white/10 border-t-white/60" />
    </div>
  );

  if (!project) return (
    <div className="flex min-h-screen flex-col items-center justify-center pt-24 text-center">
      <p className="text-zinc-500">Project not found.</p>
      <Link href="/projects" className="mt-4 text-sm text-zinc-600 hover:text-white transition-colors">
        ← Back to projects
      </Link>
    </div>
  );

  return (
    <div className="pt-24">
      <div className="mx-auto max-w-5xl px-6 py-16 md:px-10">
        {/* Back */}
        <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.4 }}>
          <Link href="/projects"
            className="mb-10 flex items-center gap-2 text-sm text-zinc-500 hover:text-white transition-colors">
            <ArrowLeft className="h-4 w-4" /> All Projects
          </Link>
        </motion.div>

        {/* Header */}
        <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}>
          <div className="flex flex-wrap gap-2 mb-4">
            {project.techStack?.map((t) => (
              <span key={t} className="rounded-full border border-white/8 bg-white/4 px-3 py-1 text-xs font-medium text-zinc-400">
                {t}
              </span>
            ))}
          </div>
          <h1 className="font-clash text-[clamp(36px,6vw,72px)] font-bold leading-tight tracking-tight text-white">
            {project.title}
          </h1>
          {project.createdAt && (
            <p className="mt-3 flex items-center gap-2 font-mono text-xs text-zinc-600">
              <Calendar className="h-3.5 w-3.5" />
              {format(new Date(project.createdAt), "MMMM yyyy")}
            </p>
          )}
        </motion.div>

        {/* Links */}
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.3 }}
          className="mt-6 flex gap-4">
          {project.GitLink && (
            <a href={project.GitLink} target="_blank" rel="noreferrer"
              className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/4 px-5 py-2.5 text-sm font-medium text-white hover:bg-white/8 transition-colors">
              {/* <Github className="h-4 w-4" />  */} View Code
            </a>
          )}
          {project.liveLink && (
            <a href={project.liveLink} target="_blank" rel="noreferrer"
              className="inline-flex items-center gap-2 rounded-full bg-site-accent px-5 py-2.5 text-sm font-bold text-black hover:bg-white transition-colors">
              <ExternalLink className="h-4 w-4" /> Live Demo
            </a>
          )}
        </motion.div>

        {/* Screenshot */}
        {project.images?.url && (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4, duration: 0.7 }}
            className="mt-10 overflow-hidden rounded-3xl border border-white/6">
            <PortfolioImage src={project.images.url} alt={project.title} className="w-full object-cover" />
          </motion.div>
        )}

        {/* Description — rendered HTML from TipTap ────────────────────────
            prose-content class from app/editor.css handles all styling.
            Falls back to plain text render if it's not HTML.
        ──────────────────────────────────────────────────────────────────── */}
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.5 }}
          className="mt-12">
          <h2 className="font-clash text-2xl font-bold text-white mb-6">About this project</h2>
          {project.description ? (
            // Detect if content is HTML (starts with <) or plain text
            project.description.startsWith("<") ? (
              <div
                className="prose-content"
                dangerouslySetInnerHTML={{ __html: project.description }}
              />
            ) : (
              <p className="prose-content whitespace-pre-line">{project.description}</p>
            )
          ) : (
            <p className="text-zinc-500">No description available.</p>
          )}
        </motion.div>

        {/* Back link */}
        <div className="mt-16 border-t border-white/6 pt-10">
          <Link href="/projects"
            className="inline-flex items-center gap-2 text-sm text-zinc-500 hover:text-white transition-colors">
            <ArrowLeft className="h-4 w-4" /> Back to all projects
          </Link>
        </div>
      </div>
    </div>
  );
}