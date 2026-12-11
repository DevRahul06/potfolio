"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { format } from "date-fns";
import { Activity, ArrowUpRight, BookOpen, ExternalLink, Eye, FolderKanban, Mail, Users } from "lucide-react";
import { useGetAllBlogsQuery, useGetAllMessagesQuery, useGetAllProjectsQuery, useGetAnalyticsSummaryQuery } from "@/store/api/portfolioApi";
import { Skeleton } from "@/components/ui/skeleton";
import type { Blog, Project } from "@/types";

type RangeDays = 7 | 30 | 90;

function MetricCard({ label, value, detail, icon: Icon, loading }: {
  label: string;
  value: number;
  detail: string;
  icon: React.ElementType;
  loading: boolean;
}) {
  return (
    <section className="rounded-2xl border border-white/6 bg-white/[0.02] p-5">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-xs text-zinc-500">{label}</p>
          {loading ? <Skeleton className="mt-3 h-8 w-16 bg-white/5" /> : <p className="mt-2 text-3xl font-semibold tabular-nums text-white">{value.toLocaleString()}</p>}
          <p className="mt-1 text-[11px] text-zinc-600">{detail}</p>
        </div>
        <span className="rounded-xl border border-white/6 bg-white/[0.03] p-2.5 text-zinc-400"><Icon className="h-4 w-4" /></span>
      </div>
    </section>
  );
}

function pageTitle(path: string, projects: Project[], blogs: Blog[]) {
  const projectMatch = path.match(/^\/projects\/([^/]+)/);
  if (projectMatch) return projects.find((project) => project._id === projectMatch[1])?.title ?? "Project detail";

  const blogMatch = path.match(/^\/blogs\/([^/]+)/);
  if (blogMatch) return blogs.find((blog) => blog._id === blogMatch[1])?.title ?? "Blog article";

  const staticTitles: Record<string, string> = {
    "/": "Home",
    "/about": "About",
    "/projects": "Projects",
    "/blogs": "Blogs",
    "/contact": "Contact",
  };
  return staticTitles[path] ?? path;
}

export default function AnalyticsPage() {
  const [range, setRange] = useState<RangeDays>(7);
  const { data: projectsData, isFetching: projectsLoading } = useGetAllProjectsQuery();
  const { data: blogsData, isFetching: blogsLoading } = useGetAllBlogsQuery();
  const { data: messagesData, isFetching: messagesLoading } = useGetAllMessagesQuery();
  const { data: analytics, isFetching: analyticsLoading, isError: analyticsError } = useGetAnalyticsSummaryQuery(range, { refetchOnMountOrArgChange: true });

  const projects = projectsData?.projects ?? [];
  const blogs = blogsData?.blogs ?? [];
  const messages = messagesData?.messages;
  const days = useMemo(() => {
    const today = new Date();
    const utcToday = new Date(Date.UTC(today.getUTCFullYear(), today.getUTCMonth(), today.getUTCDate()));
    const dailyByDate = new Map((analytics?.daily ?? []).map((point) => [point.date, point]));

    return Array.from({ length: range }, (_, index) => {
      const date = new Date(utcToday);
      date.setUTCDate(date.getUTCDate() - (range - index - 1));
      const dateKey = date.toISOString().slice(0, 10);
      const dailyPoint = dailyByDate.get(dateKey);
      return { date, dateKey, pageViews: dailyPoint?.pageViews ?? 0, visitors: dailyPoint?.visitors ?? 0 };
    });
  }, [analytics?.daily, range]);

  const recentEnquiries = useMemo(() => {
    const cutoff = Date.now() - range * 24 * 60 * 60 * 1000;
    return (messages ?? []).filter((message) => {
      const timestamp = new Date(message.createdAt).getTime();
      return Number.isFinite(timestamp) && timestamp >= cutoff;
    }).length;
  }, [messages, range]);

  const maxPageViews = Math.max(1, ...days.map(({ pageViews }) => pageViews));
  const rangeLabel = `Last ${range} days`;
  const popularPages = analytics?.popularPages ?? [];
  const referrers = analytics?.referrers ?? [];

  return (
    <div className="space-y-7 px-8 py-8">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="mb-2 flex items-center gap-2 text-[11px] uppercase tracking-[0.18em] text-zinc-600"><Activity className="h-3.5 w-3.5" /> Portfolio insights</p>
          <h1 className="text-2xl font-semibold tracking-tight text-white">Analytics</h1>
          <p className="mt-1 text-sm text-zinc-500">Traffic, popular pages, and contact activity.</p>
        </div>
        <Link href="/admin-routes/dashboard/messages" className="inline-flex items-center gap-1.5 rounded-lg border border-white/8 px-3 py-2 text-xs text-zinc-300 transition hover:bg-white/5">
          Open inbox <ArrowUpRight className="h-3.5 w-3.5" />
        </Link>
      </header>

      {analyticsError && (
        <div role="alert" className="rounded-xl border border-red-400/15 bg-red-400/[0.04] p-4 text-xs text-red-200/80">
          Couldn’t load visitor analytics. Confirm the backend is deployed with the analytics routes and try again.
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
        <MetricCard label="Page views" value={analytics?.totalPageViews ?? 0} detail={rangeLabel} icon={Eye} loading={analyticsLoading} />
        <MetricCard label="Unique visitors" value={analytics?.uniqueVisitors ?? 0} detail={`${rangeLabel} · sessions`} icon={Users} loading={analyticsLoading} />
        <MetricCard label="Enquiries" value={recentEnquiries} detail={`${rangeLabel} · contact form`} icon={Mail} loading={messagesLoading} />
        <MetricCard label="Projects" value={projects.length} detail="In your portfolio" icon={FolderKanban} loading={projectsLoading} />
        <MetricCard label="Blog posts" value={blogs.length} detail="In your portfolio" icon={BookOpen} loading={blogsLoading} />
      </div>

      <section className="rounded-2xl border border-white/6 bg-white/[0.02] p-5 sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h2 className="text-sm font-semibold text-zinc-200">Page views over time</h2>
            <p className="mt-1 text-xs text-zinc-600">Daily visits across your public pages</p>
          </div>
          <div className="flex rounded-lg border border-white/6 bg-black/20 p-1" aria-label="Select analytics range">
            {([7, 30, 90] as const).map((daysCount) => (
              <button key={daysCount} type="button" onClick={() => setRange(daysCount)} aria-pressed={range === daysCount}
                className={`rounded-md px-2.5 py-1.5 text-[11px] transition ${range === daysCount ? "bg-white/10 text-white" : "text-zinc-500 hover:text-zinc-300"}`}>
                {daysCount}d
              </button>
            ))}
          </div>
        </div>

        {analyticsLoading && !analytics ? (
          <Skeleton className="mt-7 h-48 w-full bg-white/5" />
        ) : (
          <div className="mt-8 overflow-x-auto pb-2">
            <div className="flex h-48 items-end gap-2 sm:gap-3" style={{ minWidth: range === 7 ? "100%" : `${days.length * 14}px` }} role="img" aria-label={`${analytics?.totalPageViews ?? 0} page views over the ${range} day period`}>
              {days.map(({ date, pageViews }, index) => (
                <div key={date.toISOString()} title={`${format(date, "d MMM yyyy")}: ${pageViews} page views`} className="flex h-full min-w-0 flex-1 flex-col items-center justify-end gap-2">
                  <span className="text-[10px] tabular-nums text-zinc-500">{range === 7 || pageViews > 0 ? pageViews || "" : ""}</span>
                  <div className="flex h-full w-full items-end">
                    <div className="w-full rounded-t-md bg-gradient-to-t from-violet-500/60 to-violet-300/80 transition-[height] duration-300"
                      style={{ height: `${Math.max(pageViews ? 8 : 2, (pageViews / maxPageViews) * 100)}%` }} />
                  </div>
                  <span className="text-[9px] text-zinc-600 sm:text-[10px]">{range === 7 || date.getUTCDate() === 1 || index === 0 ? format(date, range === 7 ? "EEE" : "d MMM") : ""}</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </section>

      <div className="grid gap-5 lg:grid-cols-2">
        <section className="rounded-2xl border border-white/6 bg-white/[0.02] p-5">
          <div className="mb-4 flex items-center justify-between">
            <div><h2 className="text-sm font-semibold text-zinc-200">Popular pages</h2><p className="mt-1 text-xs text-zinc-600">Most viewed · {rangeLabel.toLowerCase()}</p></div>
            <Eye className="h-4 w-4 text-zinc-600" />
          </div>
          {analyticsLoading && !analytics ? <Skeleton className="h-36 w-full bg-white/5" /> : popularPages.length === 0 ? (
            <p className="py-10 text-center text-xs text-zinc-600">Page views will appear here as visitors browse the site.</p>
          ) : (
            <div className="space-y-1">
              {popularPages.map((page) => (
                <div key={page.path} className="flex items-center justify-between gap-4 rounded-lg px-3 py-2.5 hover:bg-white/[0.03]">
                  <span className="min-w-0 truncate text-xs text-zinc-300" title={page.path}>{pageTitle(page.path, projects, blogs)}</span>
                  <span className="shrink-0 text-xs tabular-nums text-zinc-500">{page.pageViews.toLocaleString()} <span className="text-zinc-700">views</span></span>
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="rounded-2xl border border-white/6 bg-white/[0.02] p-5">
          <div className="mb-4 flex items-center justify-between">
            <div><h2 className="text-sm font-semibold text-zinc-200">Top referrers</h2><p className="mt-1 text-xs text-zinc-600">Sites that sent visitors · {rangeLabel.toLowerCase()}</p></div>
            <ExternalLink className="h-4 w-4 text-zinc-600" />
          </div>
          {analyticsLoading && !analytics ? <Skeleton className="h-36 w-full bg-white/5" /> : referrers.length === 0 ? (
            <p className="py-10 text-center text-xs text-zinc-600">No external referrers recorded for this period.</p>
          ) : (
            <div className="space-y-1">
              {referrers.map((referrer) => (
                <div key={referrer.host} className="flex items-center justify-between gap-4 rounded-lg px-3 py-2.5 hover:bg-white/[0.03]">
                  <span className="min-w-0 truncate text-xs text-zinc-300">{referrer.host}</span>
                  <span className="shrink-0 text-xs tabular-nums text-zinc-500">{referrer.pageViews.toLocaleString()} <span className="text-zinc-700">visits</span></span>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
