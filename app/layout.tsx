// app/layout.tsx  — Root layout, wraps everything in Providers only.
// No UI here — both (site) and (admin) have their own layouts.
import type { Metadata } from "next";
import { Providers } from "@/components/providers/Providers";
import { BackendKeepAlive } from "@/components/BackendKeepAlive";
import "./globals.css";

export const metadata: Metadata = {
  title:       { default: "Portfolio", template: "%s | Portfolio" },
  description: "Full-Stack Developer & Designer",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="dark">
      <body className="bg-[#080808] text-white antialiased">
        <Providers>
          <BackendKeepAlive />
          {children}
        </Providers>
        {/* <Toaster /> */}
      </body>
    </html>
  );
}
