"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import { useGetPortfolioUserQuery } from "@/store/api/portfolioApi";
import { FaInstagram } from "react-icons/fa";
import { FaTwitter } from "react-icons/fa";
import { FaLinkedin } from "react-icons/fa";
import { FaGithub } from "react-icons/fa";



const SOCIALS = [
  { icon: <FaGithub />,    key: "github",    label: "GitHub",    baseUrl: "https://github.com/" },
  { icon: <FaLinkedin />,  key: "linkedin",  label: "LinkedIn",  baseUrl: "" },
  { icon: <FaTwitter />,   key: "twitter",   label: "Twitter",   baseUrl: "" },
  { icon: <FaInstagram />, key: "instagram", label: "Instagram", baseUrl: "" },
];

const NAV = [
  { label: "Home",     href: "/site-routes" },
  { label: "About",    href: "/site-routes/about" },
  { label: "Projects", href: "/site-routes/projects" },
  { label: "Blogs",    href: "/site-routes/blogs" },
  { label: "Contact",  href: "/site-routes/contact" },
];

export function SiteFooter() {
  const { data } = useGetPortfolioUserQuery();
  const user     = data?.user;
  const year     = new Date().getFullYear();

  const socials = [
    { icon: <FaGithub />,    url: user?.instagramURL, label: "GitHub" },
    { icon: <FaLinkedin />,  url: user?.linkedInURL,  label: "LinkedIn" },
    { icon: <FaTwitter />,   url: user?.twitterURL,   label: "Twitter" },
    { icon: <FaInstagram />, url: user?.instagramURL, label: "Instagram" },
  ].filter((s) => s.url);

  return (
    <footer className="border-t border-white/6 bg-site-bg">
      <div className="mx-auto max-w-7xl px-6 py-16 md:px-10">
        <div className="grid grid-cols-1 gap-12 md:grid-cols-3">
          {/* Brand */}
          <div>
            <p className="font-clash text-2xl font-bold text-white">
              {user?.fullName ?? "Your Name"}
            </p>
            <p className="mt-2 text-sm text-zinc-500">
              {user?.post ?? "Full-Stack Developer"}
            </p>
            <p className="mt-4 max-w-xs text-xs leading-relaxed text-zinc-600">
              {user?.description?.slice(0, 120) ?? "Building digital experiences that live at the intersection of design and engineering."}
              {(user?.description?.length ?? 0) > 120 ? "…" : ""}
            </p>

            {/* Socials */}
            {socials.length > 0 && (
              <div className="mt-6 flex gap-3">
                {socials.map(({ icon: Icon, url, label }) => (
                  <motion.a
                    key={label}
                    href={url!}
                    target="_blank"
                    rel="noreferrer"
                    whileHover={{ scale: 1.1, y: -2 }}
                    whileTap={{ scale: 0.95 }}
                    className="flex h-9 w-9 items-center justify-center rounded-xl border border-white/8 bg-white/4 text-zinc-400 transition-colors hover:border-white/20 hover:text-white"
                  >
                     {Icon}
                  </motion.a>
                ))}
              </div>
            )}
          </div>

          {/* Navigation */}
          <div>
            <p className="mb-4 text-[10px] font-semibold uppercase tracking-widest text-zinc-600">
              Navigation
            </p>
            <nav className="flex flex-col gap-2">
              {NAV.map(({ label, href }) => (
                <Link key={href} href={href}
                  className="group flex w-fit items-center gap-1.5 text-sm text-zinc-500 transition-colors hover:text-white">
                  <span>{label}</span>
                  <ArrowUpRight className="h-3 w-3 opacity-0 -translate-y-0.5 translate-x-0.5 transition-all group-hover:opacity-100" />
                </Link>
              ))}
            </nav>
          </div>

          {/* CTA */}
          <div>
            <p className="mb-4 text-[10px] font-semibold uppercase tracking-widest text-zinc-600">
              Let's work together
            </p>
            <p className="text-sm text-zinc-500 leading-relaxed">
              Available for freelance projects and full-time opportunities.
            </p>
            <motion.a
              href={`mailto:${user?.email ?? "hello@yoursite.com"}`}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              className="mt-5 inline-flex items-center gap-2 rounded-full border border-white/12 bg-white/4 px-5 py-2.5 text-sm font-medium text-white hover:bg-white/8 transition-colors"
            >
              {user?.email ?? "hello@yoursite.com"}
              <ArrowUpRight className="h-3.5 w-3.5" />
            </motion.a>

            {user?.resume?.url && (
              <a href={user.resume.url} target="_blank" rel="noreferrer"
                className="mt-3 flex items-center gap-1.5 text-xs text-zinc-600 hover:text-zinc-300 transition-colors">
                Download Resume ↓
              </a>
            )}
          </div>
        </div>

        {/* Bottom bar */}
        <div className="mt-16 flex flex-col items-center justify-between gap-4 border-t border-white/5 pt-8 text-xs text-zinc-700 sm:flex-row">
          <p>© {year} {user?.fullName ?? "Your Name"}. All rights reserved.</p>
          <p>Built with Next.js · Tailwind CSS · Framer Motion</p>
        </div>
      </div>
    </footer>
  );
}