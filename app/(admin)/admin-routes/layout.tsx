// app/(admin)/admin-routes/dashboard/layout.tsx
//
// Wraps all /admin-routes/dashboard/* pages.
// Handles: auth guard, sidebar, topbar.
//
// Auth check flow:
//  1. Check persisted isAuthenticated from Redux (instant, no flash)
//  2. Verify cookie with getAuthUser RTK Query (silent background check)
//  3. If cookie invalid → redirect to login

"use client";

import { useEffect }       from "react";
import { useRouter }       from "next/navigation";
import { useAppSelector }  from "@/store/hooks";
import { useGetAuthUserQuery } from "@/store/api/portfolioApi";
import { AdminSidebar }    from "@/components/admin/Sidebar";
import { AdminTopbar }     from "@/components/admin/Topbar";

export default function AdminDashboardLayout({ children }: { children: React.ReactNode }) {
  const router              = useRouter();
  const { isAuthenticated } = useAppSelector((s) => s.auth);

  // Verify cookie is still valid (RTK Query caches this — not re-fetched on every navigation)
  const { isError, isLoading } = useGetAuthUserQuery();

  useEffect(() => {
    if (!isLoading && isError) {
      // Cookie expired or invalid — kick to login
      router.replace("/admin-routes/login");
    }
  }, [isError, isLoading, router]);

  // Show spinner only on initial hard load when we have no persisted auth
  if (!isAuthenticated && isLoading) {
    return (
      <div className="flex h-screen items-center justify-center bg-[#080808]">
        <div className="h-5 w-5 animate-spin rounded-full border-2 border-white/10 border-t-white/50" />
      </div>
    );
  }

  return (
    <div className="flex min-h-screen bg-[#080808]">
      <AdminSidebar />
      <div className="flex min-w-0 flex-1 flex-col pl-64">
        <AdminTopbar />
        <main className="flex-1">{children}</main>
      </div>
    </div>
  );
}