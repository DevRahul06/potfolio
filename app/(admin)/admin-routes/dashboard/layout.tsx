"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useGetAuthUserQuery } from "@/store/api/portfolioApi";
import { AdminSidebar } from "@/components/admin/Sidebar";
import { AdminTopbar } from "@/components/admin/Topbar";

export default function AdminDashboardLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const { isError, isLoading, isFetching, isSuccess } = useGetAuthUserQuery();

  useEffect(() => {
    if (isError) router.replace("/admin-routes/login");
  }, [isError, router]);

  // The backend cookie check is the source of truth; persisted client state
  // must never authorize protected admin content.
  if (!isSuccess || isLoading || isFetching) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#080808]" aria-label="Checking admin session">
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
