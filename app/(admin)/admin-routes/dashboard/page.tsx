"use client";
import { PortfolioImage } from "@/components/PortfolioImage";

import Link              from "next/link";
import { useAppSelector } from "@/store/hooks";
import {
  useGetAllProjectsQuery,
  useGetAllBlogsQuery,
  useGetAllMessagesQuery,
  useGetAllSkillsQuery,
  useGetAllTimelinesQuery,
  useGetAllToolsQuery,
} from "@/store/api/portfolioApi";
import {
  FolderKanban, BookOpen, MessageSquare, Lightbulb,
  Clock, Wrench, ArrowUpRight, Inbox, ChevronRight,
  TrendingUp, Eye,
} from "lucide-react";
import { Badge }     from "@/components/ui/badge";
import { Button }    from "@/components/ui/button";
import { Skeleton }  from "@/components/ui/skeleton";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { formatDistanceToNow }    from "date-fns";
import type { Message, Project }  from "@/types";

// ─── Stat Card ────────────────────────────────────────────────────────────
interface StatCardProps {
  title: string;
  value: number;
  icon: React.ElementType;
  href: string;
  accent: string;
  loading: boolean;
  description: string;
}

function StatCard({ title, value, icon: Icon, href, accent, loading, description }: StatCardProps) {
  return (
    <Link href={href}>
      <div className="group relative cursor-pointer overflow-hidden rounded-2xl border border-white/6 bg-white/2 p-6 transition-all duration-300 hover:-translate-y-0.5 hover:border-white/10 hover:bg-white/4 hover:shadow-xl">
        {/* Ambient accent glow */}
        <div className={`pointer-events-none absolute -right-8 -top-8 h-28 w-28 rounded-full blur-2xl opacity-[0.12] transition-opacity duration-300 group-hover:opacity-[0.25] ${accent}`} />

        <div className="relative flex items-start justify-between">
          <div className="min-w-0">
            <p className="text-xs font-medium text-zinc-500 font-poppins-medium">{title}</p>
            {loading ? (
              <Skeleton className="mt-2 h-8 w-12 rounded-md bg-white/5" />
            ) : (
              <p className="mt-1 text-3xl font-bold tabular-nums text-white font-space-grotesk-light">{value}</p>
            )}
            <p className="mt-0.5 text-[11px] text-zinc-700 font-poppins-regular">{description}</p>
          </div>
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white/4 transition-colors group-hover:bg-white/8">
            <Icon className="h-4.5 w-4.5 text-zinc-400" />
          </div>
        </div>

        <div className="relative mt-4 flex items-center gap-1 text-[11px] font-medium font-poppins-medium text-zinc-700 transition-colors group-hover:text-zinc-400">
          <span>Manage</span>
          <ChevronRight className="h-3 w-3 transition-transform group-hover:translate-x-0.5" />
        </div>
      </div>
    </Link>
  );
}

// ─── Recent Message row ────────────────────────────────────────────────────
function MessageRow({ name, subject, message, date }: {
  name: string; subject: string; message: string; date: string;
}) {
  return (
    <div className="flex items-start gap-3 rounded-xl p-3 transition-colors hover:bg-white/2.5">
      <Avatar className="h-8 w-8 shrink-0 border border-white/8">
        <AvatarFallback className="bg-white/4 text-xs font-semibold font-poppins-semibold text-zinc-300">
          {name?.charAt(0)?.toUpperCase() ?? "?"}
        </AvatarFallback>
      </Avatar>
      <div className="min-w-0 flex-1">
        <div className="flex items-baseline justify-between gap-2">
          <p className="truncate text-xs font-semibold font-space-grotesk-light text-zinc-200">{name}</p>
          <span className="shrink-0 text-[10px] text-zinc-700">
            {formatDistanceToNow(new Date(date), { addSuffix: true })}
          </span>
        </div>
        <p className="truncate text-[11px] font-medium font-poppins-medium text-zinc-500">{subject}</p>
        <p className="truncate text-[11px] text-zinc-700 font-poppins-regular">{message}</p>
      </div>
    </div>
  );
}

// ─── Recent Project row ────────────────────────────────────────────────────
function ProjectRow({ title, techStack, date, imageUrl }: {
  title: string; techStack: string[]; date: string; imageUrl?: string;
}) {
  return (
    <div className="flex items-center gap-3 rounded-xl p-3 transition-colors hover:bg-white/2.5">
      <div className="h-9 w-9 shrink-0 overflow-hidden rounded-lg border border-white/8 bg-white/4">
        {imageUrl
          ? <PortfolioImage src={imageUrl} alt={title} className="h-full w-full object-cover" />
          : <div className="flex h-full w-full items-center justify-center">
              <FolderKanban className="h-3.5 w-3.5 text-zinc-700" />
            </div>
        }
      </div>
      <div className="min-w-0 flex-1">
        <p className="truncate text-xs font-semibold font-space-grotesk-light mb-1 text-zinc-200">{title}</p>
        <div className="mt-1 flex flex-wrap gap-1">
          {techStack?.slice(0, 3).map((t) => (
            <Badge key={t} variant="outline" className="border-white/[0.07] font-poppins-light bg-white/3 px-1.5 py-0 text-[9px] text-zinc-600">
              {t}
            </Badge>
          ))}
          {(techStack?.length ?? 0) > 3 && (
            <span className="text-[9px] text-zinc-700">+{techStack.length - 3} more</span>
          )}
        </div>
      </div>
      <span className="shrink-0 text-[10px] text-zinc-700 font-poppins-regular">
        {formatDistanceToNow(new Date(date), { addSuffix: true })}
      </span>
    </div>
  );
}

// ─── Panel skeleton ────────────────────────────────────────────────────────
function PanelSkeleton({ rows = 4, avatar = false }: { rows?: number; avatar?: boolean }) {
  return (
    <div className="space-y-1">
      {[...Array(rows)].map((_, i) => (
        <div key={i} className="flex items-start gap-3 p-3">
          <Skeleton className={`shrink-0 bg-white/4 ${avatar ? "h-8 w-8 rounded-full" : "h-9 w-9 rounded-lg"}`} />
          <div className="flex-1 space-y-2 pt-0.5">
            <Skeleton className="h-2.5 w-24 rounded bg-white/4" />
            <Skeleton className="h-2 w-40 rounded bg-white/4" />
          </div>
        </div>
      ))}
    </div>
  );
}

// ─── Dashboard Overview Page ───────────────────────────────────────────────
export default function DashboardOverviewPage() {
  const { user } = useAppSelector((s) => s.auth);

  // RTK Query hooks — serve from cache on navigation, no re-fetch unless stale or invalidated
  const { data: projData,  isFetching: projFetching  } = useGetAllProjectsQuery();
  const { data: blogData,  isFetching: blogFetching  } = useGetAllBlogsQuery();
  const { data: msgData,   isFetching: msgFetching   } = useGetAllMessagesQuery();
  const { data: skillData, isFetching: skillFetching } = useGetAllSkillsQuery();
  const { data: tlData,    isFetching: tlFetching    } = useGetAllTimelinesQuery();
  const { data: toolData,  isFetching: toolFetching  } = useGetAllToolsQuery();

  const projects  = projData?.projects           ?? [];
  const blogs     = blogData?.blogs              ?? [];
  const messages  = msgData?.messages            ?? [];
  const skills    = skillData?.skills            ?? [];
  const timelines = tlData?.timelines            ?? [];
  const tools     = toolData?.toolsApplications  ?? [];

  const STATS: StatCardProps[] = [
    { title: "Projects",    value: projects.length,  icon: FolderKanban,  href: "/admin-routes/dashboard/projects", accent: "bg-violet-500", loading: projFetching,  description: "Portfolio showcases" },
    { title: "Blog Posts",  value: blogs.length,     icon: BookOpen,      href: "/admin-routes/dashboard/blogs",    accent: "bg-blue-500",   loading: blogFetching,  description: "Published articles" },
    { title: "Messages",    value: messages.length,  icon: MessageSquare, href: "/admin-routes/dashboard/messages", accent: "bg-emerald-500",loading: msgFetching,   description: "Contact form inbox" },
    { title: "Skills",      value: skills.length,    icon: Lightbulb,     href: "/admin-routes/dashboard/skills",   accent: "bg-amber-500",  loading: skillFetching, description: "Tracked competencies" },
    { title: "Timeline",    value: timelines.length, icon: Clock,         href: "/admin-routes/dashboard/timeline", accent: "bg-pink-500",   loading: tlFetching,    description: "Career milestones" },
    { title: "Tools & Apps",value: tools.length,     icon: Wrench,        href: "/admin-routes/dashboard/tools",    accent: "bg-cyan-500",   loading: toolFetching,  description: "Tech arsenal" },
  ];

  const recentMessages = [...messages]
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    .slice(0, 5);

  const recentProjects = [...projects]
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    .slice(0, 5);

  const hour     = new Date().getHours();
  const greeting = hour < 12 ? "morning" : hour < 17 ? "afternoon" : "evening";

  

  return (
    <div className="relative px-8 py-8">

      {/* Subtle grid background */}
      <div className="pointer-events-none fixed inset-0 -z-10 bg-[linear-gradient(rgba(255,255,255,0.011)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.011)_1px,transparent_1px)] bg-size-[72px_72px]" />

      {/* ── Welcome banner ──────────────────────────────────────────── */}
      <div className="relative mb-8 overflow-hidden rounded-2xl border border-white/6 bg-linear-to-r from-white/[0.035] to-transparent p-6">
        <div className="pointer-events-none absolute right-0 top-0 h-full w-56 bg-linear-to-l from-violet-500/4 to-transparent" />
        <div className="relative flex items-center justify-between gap-4">
          <div>
            <p className="text-xs text-zinc-600">Good {greeting}</p>
            <h2 className="mt-0.5 text-xl font-bold font-space-grotesk-light tracking-tight text-white">
              {user?.fullName ?? "Admin"} 👋
            </h2>
            <p className="mt-1 text-sm text-zinc-500">
              {user?.post ? "user?.post" : "Total Count" } ·{" "}
              <span className="font-medium font-poppins-medium text-zinc-300">
                {projects.length + blogs.length}
              </span>{" "}
              published items total
            </p>
          </div>
          <div className="hidden shrink-0 items-center gap-2 md:flex">
            <Link href="/admin-routes/dashboard/projects/add">
              <Button size="lg" className="gap-1.5 bg-white text-xs font-poppins-semibold font-semibold text-black hover:bg-zinc-100">
                <FolderKanban className="h-3.5 w-3.5" />
                Add Project
              </Button>
            </Link>
            <Link href="/admin-routes/dashboard/blogs/add">
              <Button size="lg" variant="outline" className="gap-1.5 border-white/8 bg-white/4 text-xs text-zinc-200 hover:bg-white/8 hover:text-white">
                <BookOpen className="h-3.5 w-3.5" />
                New Blog
              </Button>
            </Link>
          </div>
        </div>
      </div>

      {/* ── Stats grid ───────────────────────────────────────────────── */}
      <div className="mb-8 grid grid-cols-2 gap-4 lg:grid-cols-3">
        {STATS.map((s) => <StatCard key={s.title} {...s} />)}
      </div>

      {/* ── Two panels ───────────────────────────────────────────────── */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">

        {/* Messages */}
        <section className="rounded-2xl border border-white/6 bg-white/1.5 p-5">
          <div className="mb-4 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <MessageSquare className="h-4 w-4 text-zinc-600" />
              <h3 className="text-sm font-semibold font-poppins-semibold text-zinc-200">Recent Messages</h3>
            </div>
            <Link href="/admin-routes/dashboard/messages">
              <Button variant="ghost" size="sm" className="h-7 gap-1 px-2 font-poppins-regular text-xs text-zinc-600 hover:text-zinc-300">
                View all <ArrowUpRight className="h-3 w-3" />
              </Button>
            </Link>
          </div>

          {msgFetching && messages.length === 0 ? (
            <PanelSkeleton avatar />
          ) : recentMessages.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-center">
              <Inbox className="mb-3 h-7 w-7 text-zinc-800" />
              <p className="text-xs text-zinc-600">No messages yet</p>
              <p className="mt-0.5 text-[10px] text-zinc-800">Messages from your contact form appear here</p>
            </div>
          ) : (
            <div className="space-y-0.5">
              {recentMessages.map((m: Message) => (
                <MessageRow
                  key={m._id}
                  name={m.senderName}
                  subject={m.subject}
                  message={m.message}
                  date={m.createdAt}
                />
              ))}
            </div>
          )}
        </section>

        {/* Projects */}
        <section className="rounded-2xl border border-white/6 bg-white/1.5 p-5">
          <div className="mb-4 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <FolderKanban className="h-4 w-4 text-zinc-600" />
              <h3 className="text-sm font-semibold font-poppins-semibold text-zinc-200">Recent Projects</h3>
            </div>
            <Link href="/admin-routes/dashboard/projects">
              <Button variant="ghost" size="sm" className="h-7 gap-1 px-2 text-xs font-poppins-regular text-zinc-600 hover:text-zinc-300">
                View all <ArrowUpRight className="h-3 w-3" />
              </Button>
            </Link>
          </div>

          {projFetching && projects.length === 0 ? (
            <PanelSkeleton />
          ) : recentProjects.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-center">
              <FolderKanban className="mb-3 h-7 w-7 text-zinc-800" />
              <p className="text-xs text-zinc-600">No projects yet</p>
              <Link href="/admin-routes/dashboard/projects/add">
                <Button size="sm" variant="outline" className="mt-3 border-white/8 bg-white/4 text-[11px] text-zinc-400 hover:bg-white/8">
                  Add your first project
                </Button>
              </Link>
            </div>
          ) : (
            <div className="space-y-0.5">
              {recentProjects.map((p: Project) => (
                <ProjectRow
                  key={p._id}
                  title={p.title}
                  techStack={p.techStack}
                  date={p.createdAt}
                  imageUrl={p.images?.url}
                />
              ))}
            </div>
          )}
        </section>
      </div>

      {/* ── Quick stats footer ───────────────────────────────────────── */}
      <div className="mt-6 grid grid-cols-3 gap-4 rounded-2xl border border-white/6 bg-white/1.5 p-5 lg:grid-cols-6">
        {[
          { label: "Total Content",  value: projects.length + blogs.length, icon: TrendingUp },
          { label: "Unread msgs",    value: messages.length,  icon: MessageSquare },
          { label: "Tech skills",    value: skills.length,    icon: Lightbulb },
          { label: "Career events",  value: timelines.length, icon: Clock },
          { label: "Tools used",     value: tools.length,     icon: Wrench },
          { label: "Blog posts",     value: blogs.length,     icon: Eye },
        ].map(({ label, value, icon: Icon }) => (
          <div key={label} className="flex flex-col items-center gap-1.5 text-center">
            <Icon className="h-3.75 w-3.75 text-zinc-700" />
            <p className="text-lg font-bold tabular-nums text-white font-space-grotesk-light">{value}</p>
            <p className="text-xs text-zinc-700 font-poppins-medium">{label}</p>
          </div>
        ))}
      </div>
    </div>
  );
}