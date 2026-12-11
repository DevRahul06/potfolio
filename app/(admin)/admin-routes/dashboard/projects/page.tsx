"use client";
import { PortfolioImage } from "@/components/PortfolioImage";

import Link from "next/link";
import { useState } from "react";
import {
  useGetAllProjectsQuery,
  useDeleteProjectMutation,
} from "@/store/api/portfolioApi";
import { toast } from "sonner";
import { formatDistanceToNow } from "date-fns";
import type { Project } from "@/types";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Plus,
  Pencil,
  Trash2,
  ExternalLink,
  FolderKanban,
  Search,
  AlertTriangle,
  GitBranch,
} from "lucide-react";

// ─── Confirm Delete Dialog ─────────────────────────────────────────────────
function DeleteDialog({
  project,
  onConfirm,
  onCancel,
  isDeleting,
}: {
  project: Project;
  onConfirm: () => void;
  onCancel: () => void;
  isDeleting: boolean;
}) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm">
      <div className="w-full max-w-sm rounded-2xl border border-white/8 bg-[#111] p-6 shadow-2xl">
        <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl bg-red-500/10">
          <AlertTriangle className="h-5 w-5 text-red-400" />
        </div>
        <h3 className="text-sm tracking-wide font-poppins-medium text-white">
          Delete Project
        </h3>
        <p className="mt-1.5 text-xs text-zinc-500 font-poppins-regular">
          Are you sure you want to delete{" "}
          <span className="font-medium text-zinc-300 font-poppins-medium">
             &quot;{project.title}&quot;
          </span>
          ? This cannot be undone.
        </p>
        <div className="mt-5 flex gap-2">
          <Button
            variant="outline"
            size="lg"
            onClick={onCancel}
            disabled={isDeleting}
            className="flex-1 border-white/8 bg-white/4  text-zinc-300 hover:bg-white/8"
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

// ─── Projects Page ─────────────────────────────────────────────────────────
export default function ProjectsPage() {
  const { data, isLoading } = useGetAllProjectsQuery();
  const [deleteProject, { isLoading: isDeleting }] = useDeleteProjectMutation();

  const [search, setSearch] = useState("");
  const [pendingDelete, setPendingDelete] = useState<Project | null>(null);

  const projects = data?.projects ?? [];

  const filtered = projects.filter(
    (p) =>
      p.title.toLowerCase().includes(search.toLowerCase()) ||
      p.techStack?.some((t) => t.toLowerCase().includes(search.toLowerCase())),
  );

  const handleDelete = async () => {
    if (!pendingDelete) return;
    try {
      await deleteProject(pendingDelete._id).unwrap();
      toast.success("Project deleted");
      setPendingDelete(null);
    } catch {
      toast.error("Failed to delete project");
    }
  };

  return (
    <div className="px-8 py-8">
      {/* Header */}
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h2 className="text-lg font-bold font-poppins-bold text-white">
            All Projects
          </h2>
          <p className="text-xs text-zinc-600 font-poppins-medium">
            {projects.length} project{projects.length !== 1 ? "s" : ""} total
          </p>
        </div>
        <Link href="/admin-routes/dashboard/projects/add">
          <Button
            size="lg"
            className="gap-1.5 bg-white text-xs font-semibold text-black hover:bg-zinc-100"
          >
            <Plus className="h-3.5 w-3.5" />
            Add Project
          </Button>
        </Link>
      </div>

      {/* Search */}
      <div className="relative mb-5">
        <Search className="absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-zinc-600" />
        <input
          type="text"
          placeholder="Search by title or tech stack…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full rounded-xl border border-white/[0.07] bg-white/3 py-2.5 pl-9 pr-4 text-sm text-white placeholder:text-zinc-700 focus:border-white/20 focus:outline-none"
        />
      </div>

      {/* Table */}
      <div className="overflow-hidden rounded-2xl border border-white/6">
        {/* Table header */}
        <div className="grid grid-cols-[2fr_3fr_1fr_1fr_80px] gap-4 border-b border-white/6 bg-white/2 px-5 py-3">
          {["Project", "Tech Stack", "Links", "Added", ""].map((h) => (
            <p
              key={h}
              className="text-[10px] font-semibold font-poppins-semibold uppercase tracking-widest text-zinc-600"
            >
              {h}
            </p>
          ))}
        </div>

        {isLoading ? (
          <div className="divide-y divide-white/4]">
            {[...Array(5)].map((_, i) => (
              <div
                key={i}
                className="grid grid-cols-[2fr_3fr_1fr_1fr_80px] gap-4 px-5 py-4"
              >
                <div className="flex items-center gap-3">
                  <Skeleton className="h-9 w-9 shrink-0 rounded-lg bg-white/4" />
                  <Skeleton className="h-3 w-28 rounded bg-white/4" />
                </div>
                <Skeleton className="h-3 w-40 rounded bg-white/4" />
                <Skeleton className="h-3 w-12 rounded bg-white/4" />
                <Skeleton className="h-3 w-16 rounded bg-white/4" />
                <Skeleton className="h-3 w-12 rounded bg-white/4" />
              </div>
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 text-center">
            <FolderKanban className="mb-3 h-8 w-8 text-zinc-800" />
            <p className="text-sm text-zinc-500">
              {search ? "No projects match your search" : "No projects yet"}
            </p>
            {!search && (
              <Link href="/admin-routes/dashboard/projects/add">
                <Button
                  size="sm"
                  variant="outline"
                  className="mt-3 border-white/8 bg-white/4 text-xs text-zinc-400"
                >
                  Add your first project
                </Button>
              </Link>
            )}
          </div>
        ) : (
          <div className="divide-y divide-white/4">
            {filtered.map((project) => (
              <div
                key={project._id}
                className="grid grid-cols-[2fr_3fr_1fr_1fr_80px] items-center gap-4 px-5 py-4 transition-colors hover:bg-white/2"
              >
                {/* Title + image */}
                <div className="flex items-center gap-3 min-w-0">
                  <div className="h-9 w-9 shrink-0 overflow-hidden rounded-lg border border-white/8 bg-white/4">
                    {project.images?.url ? (
                      <PortfolioImage
                        src={project.images.url}
                        alt={project.title}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <FolderKanban className="m-auto mt-2 h-4 w-4 text-zinc-700" />
                    )}
                  </div>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold font-space-grotesk-light text-white">
                      {project.title}
                    </p>
                    <p
                      className="truncate text-[11px] text-zinc-600 mt-0.5 max-w-60.5 overflow-hidden line-clamp-1 text-ellipsis"
                      dangerouslySetInnerHTML={{
                        __html: project.description?.slice(0, 60) || "",
                      }}
                    ></p>
                  </div>
                </div>

                {/* Tech stack */}
                <div className="flex flex-wrap gap-1">
                  {project.techStack?.slice(0, 4).map((t) => (
                    <Badge
                      key={t}
                      variant="outline"
                      className="border-white/[0.07] font-poppins-regular bg-white/3 px-1.5 py-0 text-[10px] text-zinc-500"
                    >
                      {t}
                    </Badge>
                  ))}
                  {(project.techStack?.length ?? 0) > 4 && (
                    <span className="text-[10px] font-poppins-regular text-zinc-700">
                      +{project.techStack.length - 4}
                    </span>
                  )}
                </div>

                {/* Links */}
                <div className="flex items-center gap-2">
                  {project.GitLink && (
                    <a
                      href={project.GitLink}
                      target="_blank"
                      rel="noreferrer"
                      className="text-zinc-600 transition-colors hover:text-white"
                    >
                      <GitBranch className="h-4 w-4" />
                    </a>
                  )}
                  {project.liveLink && (
                    <a
                      href={project.liveLink}
                      target="_blank"
                      rel="noreferrer"
                      className="text-zinc-600 transition-colors hover:text-white"
                    >
                      <ExternalLink className="h-4 w-4" />
                    </a>
                  )}
                  {!project.GitLink && !project.liveLink && (
                    <span className="text-[10px] text-zinc-800">—</span>
                  )}
                </div>

                {/* Date */}
                <p className="text-xs text-zinc-600 font-poppins-regular">
                  {formatDistanceToNow(new Date(project.createdAt), {
                    addSuffix: true,
                  })}
                </p>

                {/* Actions */}
                <div className="flex items-center justify-end gap-1">
                  <Link
                    href={`/admin-routes/dashboard/projects/edit/${project._id}`}
                  >
                    <button className="rounded-lg p-2 text-zinc-600 transition-colors hover:bg-white/5 hover:text-white">
                      <Pencil className="h-3.5 w-3.5" />
                    </button>
                  </Link>
                  <button
                    onClick={() => setPendingDelete(project)}
                    className="rounded-lg p-2 text-zinc-600 transition-colors hover:bg-red-500/10 hover:text-red-400"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Confirm delete */}
      {pendingDelete && (
        <DeleteDialog
          project={pendingDelete}
          onConfirm={handleDelete}
          onCancel={() => setPendingDelete(null)}
          isDeleting={isDeleting}
        />
      )}
    </div>
  );
}
