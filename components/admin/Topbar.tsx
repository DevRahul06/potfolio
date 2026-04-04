"use client";

import Link              from "next/link";
import { usePathname }   from "next/navigation";
import { useAppSelector } from "@/store/hooks";
import { Bell }          from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button }        from "@/components/ui/button";

const PAGE_META: Record<string, { title: string; desc: string }> = {
  "/admin-routes/dashboard":          { title: "Overview",      desc: "Your portfolio at a glance" },
  "/admin-routes/dashboard/projects": { title: "Projects",      desc: "Manage portfolio projects" },
  "/admin-routes/dashboard/blogs":    { title: "Blog Posts",    desc: "Manage articles and posts" },
  "/admin-routes/dashboard/messages": { title: "Messages",      desc: "Inbox from your contact form" },
  "/admin-routes/dashboard/skills":   { title: "Skills",        desc: "Manage your competencies" },
  "/admin-routes/dashboard/timeline": { title: "Timeline",      desc: "Career milestones" },
  "/admin-routes/dashboard/tools":    { title: "Tools & Apps",  desc: "Your tech arsenal" },
  "/admin-routes/dashboard/about":    { title: "About Section", desc: "Edit about page content" },
  "/admin-routes/dashboard/profile":  { title: "Profile",       desc: "Update personal details" },
};

export function AdminTopbar() {
  const pathname = usePathname();
  const { user } = useAppSelector((s) => s.auth);

  // Exact match first, then prefix match (for nested routes like /projects/add)
  const meta =
    PAGE_META[pathname] ??
    Object.entries(PAGE_META)
      .filter(([key]) => key !== "/admin-routes/dashboard")
      .find(([key]) => pathname.startsWith(key))?.[1] ??
    { title: "Dashboard", desc: "" };

  return (
    <header className="sticky top-0 z-30 flex h-16 shrink-0 items-center justify-between border-b border-white/6 bg-[#080808]/80 px-8 backdrop-blur-xl">
      <div>
       <h1 className="text-sm font-semibold text-white font-poppins-medium">
              Dashboard Overview
            </h1>
            <p className="text-xs text-zinc-500 font-poppins-regular">
              {new Date().toLocaleDateString("en-US", {
                weekday: "long",
                year: "numeric",
                month: "long",
                day: "numeric",
              })}
            </p>
      </div>

      <div className="flex items-center gap-3">
        

        <Button
          variant="ghost"
          size="icon"
          className="h-9 w-9 text-zinc-600 hover:bg-white/5 hover:text-white"
        >
          <Bell className="h-4 w-4" />
        </Button>

        <Link href="/admin-routes/dashboard/profile">
          <Avatar className="h-8 w-8 cursor-pointer border border-white/8 transition-opacity hover:opacity-75">
            <AvatarImage src={user?.avatar?.url} alt={user?.fullName} />
            <AvatarFallback className="bg-white/5 text-xs text-zinc-300">
              {user?.fullName?.charAt(0)?.toUpperCase() ?? "A"}
            </AvatarFallback>
          </Avatar>
        </Link>
      </div>
    </header>
  );
}