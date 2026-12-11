"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { Menu, X } from "lucide-react";

const NAV_LINKS = [
  { label: "Home", href: "/", number: "01" },
  { label: "About", href: "/about", number: "02" },
  { label: "Projects", href: "/projects", number: "03" },
  { label: "Blogs", href: "/blogs", number: "04" },
  { label: "Contact", href: "/contact", number: "05" },
];

function isCurrentPath(pathname: string, href: string) {
  return href === "/"
    ? pathname === "/"
    : pathname === href || pathname.startsWith(`${href}/`);
}

export function SiteNavbar() {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => setMenuOpen(false), [pathname]);

  useEffect(() => {
    if (!menuOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setMenuOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [menuOpen]);

  return (
    <>
      <motion.header
        initial={{ y: -30, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
        className={`fixed inset-x-0 top-0 z-50 px-6 transition-all duration-500 md:px-10 ${scrolled ? "border-b border-white/6 bg-site-bg/85 py-3 backdrop-blur-xl" : "bg-transparent py-6"}`}
      >
        <div className="mx-auto flex max-w-7xl items-center justify-between">
          <Link
            href="/"
            aria-label="Rahul Chavda, home"
            className="group flex items-center gap-2"
          >
            <motion.span
              whileHover={{ rotate: 180 }}
              transition={{ duration: 0.5, ease: "backOut" }}
              className="flex h-8 w-8 items-center justify-center rounded-lg bg-white font-poppins-bold text-xs text-black"
            >
              RC
            </motion.span>
            <span className="font-poppins-semibold text-sm tracking-tight text-white">
              Rahul<span className="text-zinc-400">Chavda</span>
            </span>
          </Link>

          <nav
            aria-label="Main navigation"
            className="absolute left-1/2 hidden -translate-x-1/2 items-center gap-1 md:flex"
          >
            {NAV_LINKS.map((link) => {
              const active = isCurrentPath(pathname, link.href);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  aria-current={active ? "page" : undefined}
                  className={`relative isolate rounded-full px-4 py-2 text-sm font-poppins-medium transition-colors ${active ? "text-black" : "text-zinc-400 hover:text-white"}`}
                >
                  {active && (
                    <motion.span
                      layoutId="site-nav-active"
                      transition={{
                        type: "spring",
                        stiffness: 360,
                        damping: 30,
                      }}
                      className="absolute inset-0 -z-10 rounded-full bg-site-accent"
                    />
                  )}
                  <span className="relative flex items-center gap-2">
                    {link.label}
                  </span>
                </Link>
              );
            })}
          </nav>

          <div className="flex items-center gap-3">
            <Link
              href="/contact"
              className="hidden rounded-full bg-white px-5 py-2 font-poppins-bold text-xs text-black transition-colors hover:bg-site-accent md:block"
            >
              Hire Me
            </Link>
            <button
              type="button"
              onClick={() => setMenuOpen((open) => !open)}
              aria-label={
                menuOpen ? "Close navigation menu" : "Open navigation menu"
              }
              aria-expanded={menuOpen}
              aria-controls="mobile-site-navigation"
              className="flex h-9 w-9 items-center justify-center rounded-lg text-zinc-400 transition-colors hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-site-accent md:hidden"
            >
              <AnimatePresence mode="wait" initial={false}>
                <motion.span
                  key={menuOpen ? "close" : "open"}
                  initial={{ opacity: 0, rotate: -45 }}
                  animate={{ opacity: 1, rotate: 0 }}
                  exit={{ opacity: 0, rotate: 45 }}
                  transition={{ duration: 0.15 }}
                >
                  {menuOpen ? (
                    <X className="h-4 w-4" />
                  ) : (
                    <Menu className="h-4 w-4" />
                  )}
                </motion.span>
              </AnimatePresence>
            </button>
          </div>
        </div>
      </motion.header>

      <AnimatePresence>
        {menuOpen && (
          <motion.div
            id="mobile-site-navigation"
            initial={{ opacity: 0, y: -8, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.98 }}
            transition={{ duration: 0.2, ease: "easeOut" }}
            className="fixed inset-x-0 top-0 z-40 border-b border-white/[0.08] bg-site-bg/95 px-6 pb-8 pt-24 backdrop-blur-xl md:hidden"
          >
            <nav aria-label="Mobile navigation" className="flex flex-col gap-1">
              {NAV_LINKS.map((link) => {
                const active = isCurrentPath(pathname, link.href);
                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    aria-current={active ? "page" : undefined}
                    className={`flex items-center justify-between rounded-xl px-4 py-3.5 transition-colors ${active ? "bg-site-accent text-black" : "text-zinc-400 hover:bg-white/[0.05] hover:text-white"}`}
                  >
                    <span className="flex items-center gap-3 font-poppins-medium text-sm">
                      <span
                        className={`font-space-grotesk-light text-[10px] ${active ? "text-black/50" : "text-zinc-600"}`}
                      >
                        {link.number}
                      </span>
                      {link.label}
                    </span>
                    {active && (
                      <span className="h-1.5 w-1.5 rounded-full bg-black" />
                    )}
                  </Link>
                );
              })}
              <Link
                href="/contact"
                className="mt-4 rounded-xl bg-white px-4 py-3.5 text-center font-poppins-bold text-lg text-black"
              >
                Hire Me
              </Link>
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
