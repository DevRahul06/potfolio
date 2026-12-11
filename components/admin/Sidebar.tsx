"use client";

import Link                from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useAppSelector }  from "@/store/hooks";
import { useLogoutMutation, useGetAllMessagesQuery } from "@/store/api/portfolioApi";
import { toast }           from "sonner";
import { cn }              from "@/lib/utils";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge }           from "@/components/ui/badge";
import { Separator }       from "@/components/ui/separator";
import {
  LayoutDashboard, FolderKanban, BookOpen, Inbox,
  Lightbulb, Calendar, Wrench, User, Settings,
  Activity, LogOut, ExternalLink, ChartNoAxesCombined,
} from "lucide-react";

const NAV_MAIN = [
  { label: "Overview",    icon: LayoutDashboard, href: "/admin-routes/dashboard",           exact: true },
  { label: "Analytics",   icon: ChartNoAxesCombined, href: "/admin-routes/dashboard/analytics" },
  { label: "Projects",    icon: FolderKanban,    href: "/admin-routes/dashboard/projects" },
  { label: "Blogs",       icon: BookOpen,        href: "/admin-routes/dashboard/blogs" },
  { label: "Messages",    icon: Inbox,           href: "/admin-routes/dashboard/messages",  badge: true },
  { label: "Skills",      icon: Lightbulb,       href: "/admin-routes/dashboard/skills" },
  { label: "Timeline",    icon: Calendar,        href: "/admin-routes/dashboard/timeline" },
  { label: "Tools & Apps",icon: Wrench,          href: "/admin-routes/dashboard/tools" },
];

const NAV_CONTENT = [
  { label: "About",   icon: User,     href: "/admin-routes/dashboard/about" },
  { label: "Profile", icon: Settings, href: "/admin-routes/dashboard/profile" },
];

export function AdminSidebar() {
  const pathname             = usePathname();
  const router               = useRouter();
  const { user }             = useAppSelector((s) => s.auth);
  const [logout, { isLoading: loggingOut }] = useLogoutMutation();
  const { data: msgData }    = useGetAllMessagesQuery();  // reads from cache — no extra fetch
  const msgCount             = msgData?.messages?.length ?? 0;

  const isActive = (href: string, exact?: boolean) =>
    exact ? pathname === href : pathname.startsWith(href);

  const handleLogout = async () => {
    try {
      await logout().unwrap();
      toast.success("Logged out successfully");
      router.replace("/admin-routes/login");
    } catch {
      toast.error("Logout failed — please try again");
    }
  };

  return (
    <aside className="fixed left-0 top-0 z-40 flex h-full w-64 flex-col border-r border-white/6 bg-[#0d0d0d]/95 backdrop-blur-xl">

      {/* Logo */}
      <div className="flex h-16 shrink-0 items-center gap-3 border-b border-white/6 px-5">
        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-white/[0.07]">
          <Activity className="h-4 w-4 text-white" />
        </div>
        <div className="min-w-0">
          <p className="truncate text-sm font-semibold font-poppins-medium text-white">Portfolio CMS</p>
          <p className="text-[10px] text-zinc-600 font-poppins-medium">Admin Dashboard</p>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto px-3 py-4">

        <p className="mb-1.5 px-3 text-[10px] font-semibold font-poppins-semibold uppercase tracking-widest text-zinc-700">
          Main
        </p>

        {NAV_MAIN.map(({ label, icon: Icon, href, exact, badge }) => (
          <Link key={href} href={href}>
            <div className={cn(
              "group mb-0.5 flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-all duration-150",
              isActive(href, exact)
                ? "bg-white/[0.07] text-white"
                : "text-zinc-500 hover:bg-white/4 hover:text-zinc-200"
            )}>
              <Icon className="h-4 w-4 shrink-0" />
              <span className="flex-1 truncate">{label}</span>
              {badge && msgCount > 0 && (
                <Badge className="h-4.5 min-w-4.5 bg-white/10 px-1.5 text-[10px] font-medium text-zinc-300">
                  {msgCount}
                </Badge>
              )}
            </div>
          </Link>
        ))}

        <Separator className="my-4 bg-white/6" />

        <p className="mb-1.5 px-3 text-[10px] font-semibold uppercase tracking-widest text-zinc-700">
          Content
        </p>

        {NAV_CONTENT.map(({ label, icon: Icon, href }) => (
          <Link key={href} href={href}>
            <div className={cn(
              "group mb-0.5 flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium font-poppins-medium transition-all duration-150",
              isActive(href)
                ? "bg-white/[0.07] text-white"
                : "text-zinc-500 hover:bg-white/4 hover:text-zinc-200"
            )}>
              <Icon className="h-4 w-4 shrink-0" />
              <span>{label}</span>
            </div>
          </Link>
        ))}

        <Separator className="my-4 bg-white/6" />

        {/* External link to public site */}
        <a
          href={process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000"}
          target="_blank"
          rel="noreferrer"
        >
          <div className="group flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium font-poppins-medium text-zinc-600 transition-all duration-150 hover:bg-white/4] hover:text-zinc-300">
            <ExternalLink className="h-4 w-4 shrink-0" />
            <span>View Public Site</span>
          </div>
        </a>
      </nav>

      {/* User + Logout */}
      <div className="shrink-0 border-t border-white/6 p-3">
        <div className="flex items-center gap-3 rounded-xl p-2">
          <Avatar className="h-8 w-8 shrink-0 border border-white/8">
            <AvatarImage src={user?.avatar?.url} alt={user?.fullName} />
            <AvatarFallback className="bg-white/5 text-xs text-zinc-300">
              {user?.fullName?.charAt(0)?.toUpperCase() ?? "A"}
            </AvatarFallback>
          </Avatar>
          <div className="min-w-0 flex-1">
            <p className="truncate text-xs font-semibold font-space-grotesk-light text-zinc-200">
              {user?.fullName ?? "Admin"}
            </p>
            <p className="truncate text-[10px] text-zinc-600 font-poppins-medium">
              {user?.post ?? "Portfolio Owner"}
            </p>
          </div>
          <button
            onClick={handleLogout}
            disabled={loggingOut}
            title="Logout"
            className="shrink-0 rounded-lg cursor-pointer p-1.5 text-zinc-700 transition-colors hover:bg-red-500/10 hover:text-red-400 disabled:opacity-40"
          >
            <LogOut className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </aside>
  );
}
