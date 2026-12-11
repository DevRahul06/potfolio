"use client";
import { PortfolioImage } from "@/components/PortfolioImage";

import { motion } from "framer-motion";
import Link from "next/link";
import {
  useGetPortfolioUserQuery,
  useGetAboutQuery,
  useGetAllSkillsQuery,
  useGetAllTimelinesQuery,
  useGetAllToolsQuery,
} from "@/store/api/portfolioApi";
import { useScrollReveal } from "@/hooks/useScrollReveal";
import { format } from "date-fns";
import { ArrowUpRight, Download } from "lucide-react";

function Section({ className = "", children }: { className?: string; children: React.ReactNode }) {
  const ref = useScrollReveal();
  return <section ref={ref} className={`relative ${className}`}>{children}</section>;
}

function SectionLabel({ children }: { children: string }) {
  return (
    <div data-reveal className="mb-5 flex items-center gap-3">
      <span className="h-px w-8 bg-accent" />
      <span className="font-mono text-xs font-medium uppercase tracking-widest text-accent">{children}</span>
    </div>
  );
}

export default function AboutPage() {
  const { data: userData }  = useGetPortfolioUserQuery();
  const { data: aboutData } = useGetAboutQuery();
  const { data: skillData } = useGetAllSkillsQuery();
  const { data: tlData }    = useGetAllTimelinesQuery();
  const { data: toolData }  = useGetAllToolsQuery();

  const user      = userData?.user;
  const about     = aboutData?.about;
  const skills    = skillData?.skills      ?? [];
  const tools     = toolData?.toolsApplications ?? [];
  const timelines = [...(tlData?.timelines ?? [])].sort(
    (a, b) => new Date(b.timeline.from).getTime() - new Date(a.timeline.from).getTime()
  );

  return (
    <div className="pt-24">

      {/* ── Page header ─────────────────────────────────────────────── */}
      <Section className="px-6 py-20 md:px-10">
        <div className="mx-auto max-w-7xl">
          <motion.div initial={{ opacity: 0, y: 40 }} animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}>
            <SectionLabel>About</SectionLabel>
            <h1 className="font-clash text-[clamp(48px,8vw,96px)] font-bold leading-[0.9] tracking-[-0.04em] text-white">
              Hello, I&apos;m<br />
              <span style={{ color: "var(--site-accent)" }}>
                {user?.fullName ?? "Your Name"}
              </span>
            </h1>
          </motion.div>
        </div>
      </Section>

      {/* ── Bio + photo ──────────────────────────────────────────────── */}
      <Section className="px-6 pb-32 md:px-10">
        <div className="mx-auto grid max-w-7xl grid-cols-1 gap-16 md:grid-cols-2 md:items-start">
          {/* Images */}
          <div data-reveal="left" className="grid grid-cols-2 gap-4">
            {(about?.image1?.url ?? user?.avatar?.url) && (
              <div className="col-span-2 overflow-hidden rounded-3xl">
                <PortfolioImage
                  src={about?.image1?.url ?? user?.avatar?.url ?? ""}
                  alt={user?.fullName ?? "Portfolio profile"}
                  className="aspect-video w-full object-cover"
                />
              </div>
            )}
            {about?.image2?.url && (
              <div className="overflow-hidden rounded-2xl">
                <PortfolioImage src={about.image2.url} alt="About" className="aspect-square w-full object-cover" />
              </div>
            )}
            {/* Info card */}
            <div className="flex flex-col justify-between rounded-2xl border border-white/6 bg-white/2 p-5">
              <div>
                <p className="font-mono text-[10px] text-zinc-600">Role</p>
                <p className="mt-1 text-sm font-semibold text-white">{user?.post ?? "Developer"}</p>
              </div>
              {user?.email && (
                <div>
                  <p className="font-mono text-[10px] text-zinc-600">Email</p>
                  <a href={`mailto:${user.email}`} className="mt-1 text-xs text-zinc-400 hover:text-white break-all transition-colors">
                    {user.email}
                  </a>
                </div>
              )}
              {user?.phone && (
                <div>
                  <p className="font-mono text-[10px] text-zinc-600">Phone</p>
                  <p className="mt-1 text-xs text-zinc-400">{user.phone}</p>
                </div>
              )}
            </div>
          </div>

          {/* Text */}
          <div>
            <h2 data-reveal className="font-clash text-3xl font-bold text-white">
              {about?.title ?? "A bit about me"}
            </h2>
            <p data-reveal className="mt-6 text-base leading-relaxed text-zinc-400">
              {about?.text1 ?? user?.aboutMe ?? "I'm a developer passionate about building clean, fast, and intuitive web applications."}
            </p>
            {(about?.text2 ?? user?.description) && (
              <p data-reveal className="mt-4 text-sm leading-relaxed text-zinc-500">
                {about?.text2 ?? user?.description}
              </p>
            )}

            {/* Quick links */}
            <div data-reveal className="mt-10 flex flex-wrap gap-3">
              {user?.resume?.url && (
                <a href={user.resume.url} target="_blank" rel="noreferrer"
                  className="inline-flex items-center gap-2 rounded-full bg-accent px-5 py-2.5 text-sm font-bold text-accent-foreground hover:text-black hover:bg-white transition-colors">
                  <Download className="h-4 w-4" /> Download CV
                </a>
              )}
              <Link href="/contact"
                className="inline-flex items-center gap-2 rounded-full border border-white/12 px-5 py-2.5 text-sm font-medium text-white hover:bg-white/6 transition-colors">
                Hire Me <ArrowUpRight className="h-4 w-4" />
              </Link>
            </div>

            {/* Social */}
            <div data-reveal className="mt-8 flex flex-wrap gap-4">
              {[
                { url: user?.linkedInURL,  label: "LinkedIn" },
                { url: user?.twitterURL,   label: "Twitter" },
                { url: user?.instagramURL, label: "Instagram" },
                { url: user?.facebookURL,  label: "Facebook" },
                { url: user?.portfolioURL, label: "Portfolio" },
              ].filter((s) => s.url).map(({ url, label }) => (
                <a key={label} href={url!} target="_blank" rel="noreferrer"
                  className="flex items-center gap-1.5 text-xs text-zinc-600 hover:text-white transition-colors">
                  {label} <ArrowUpRight className="h-3 w-3" />
                </a>
              ))}
            </div>
          </div>
        </div>
      </Section>

      {/* ── Skills ──────────────────────────────────────────────────────── */}
      {skills.length > 0 && (
        <Section className="bg-[#0a0a0a] px-6 py-32 md:px-10">
          <div className="mx-auto max-w-7xl">
            <SectionLabel>Skills</SectionLabel>
            <h2 data-reveal className="font-clash text-[clamp(32px,4vw,52px)] font-bold tracking-tight text-white mb-12">
              My tech stack
            </h2>
            <div className="stagger grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
              {skills.map((skill) => (
                <motion.div key={skill._id} data-reveal="scale" whileHover={{ y: -4 }}
                  className="flex flex-col items-center gap-3 rounded-2xl border border-white/6 bg-white/2 p-5 text-center">
                  <div className="flex h-12 w-12 items-center justify-center overflow-hidden rounded-xl bg-white/6">
                    {skill.svg?.url
                      ? <PortfolioImage src={skill.svg.url} alt={skill.title} className="h-8 w-8 object-contain" />
                      : <span className="font-bold text-zinc-400">{skill.title.charAt(0)}</span>
                    }
                  </div>
                  <span className="text-xs font-semibold text-zinc-300">{skill.title}</span>
                  {skill.proficiency && (
                    <div className="w-full">
                      <div className="h-0.5 w-full rounded-full bg-white/6">
                        <motion.div
                          initial={{ width: 0 }}
                          whileInView={{ width: `${Math.min(Number(skill.proficiency), 100)}%` }}
                          viewport={{ once: true }}
                          transition={{ duration: 1, ease: "easeOut" }}
                          className="h-full rounded-full bg-site-accent"
                        />
                      </div>
                      <p className="mt-1 text-[9px] text-right text-zinc-700">{skill.proficiency}%</p>
                    </div>
                  )}
                </motion.div>
              ))}
            </div>
          </div>
        </Section>
      )}

      {/* ── Tools ────────────────────────────────────────────────────────── */}
      {tools.length > 0 && (
        <Section className="px-6 py-24 md:px-10">
          <div className="mx-auto max-w-7xl">
            <SectionLabel>Tools</SectionLabel>
            <h2 data-reveal className="font-clash text-[clamp(28px,3vw,44px)] font-bold tracking-tight text-white mb-10">
              Tools & Apps I use
            </h2>
            <div className="stagger flex flex-wrap gap-3">
              {tools.map((tool) => (
                <motion.div key={tool._id} data-reveal whileHover={{ scale: 1.05 }}
                  className="flex items-center gap-2.5 rounded-xl border border-white/[0.07] bg-white/3 px-4 py-2.5">
                  {tool.svg?.url && (
                    <PortfolioImage src={tool.svg.url} alt={tool.name} className="h-5 w-5 object-contain" />
                  )}
                  <span className="text-sm font-medium text-zinc-300">{tool.name}</span>
                </motion.div>
              ))}
            </div>
          </div>
        </Section>
      )}

      {/* ── Timeline ──────────────────────────────────────────────────────── */}
      {timelines.length > 0 && (
        <Section className="bg-[#0a0a0a] px-6 py-32 md:px-10">
          <div className="mx-auto max-w-4xl">
            <SectionLabel>Journey</SectionLabel>
            <h2 data-reveal className="font-clash text-[clamp(32px,4vw,52px)] font-bold tracking-tight text-white mb-16">
              My career path
            </h2>

            <div className="stagger space-y-6">
              {timelines.map((item) => (
                <motion.div key={item._id} data-reveal
                  whileHover={{ x: 4 }}
                  className="flex gap-6 rounded-2xl border border-white/5 bg-white/1.5 p-6 transition-colors hover:border-site-accent/20">
                  <div className="shrink-0 text-right w-28">
                    <p className="font-mono text-xs text-site-accent">
                      {format(new Date(item.timeline.from), "MMM yyyy")}
                    </p>
                    <p className="font-mono text-xs text-zinc-700">
                      {item.timeline.to ? format(new Date(item.timeline.to), "yyyy") : "Present"}
                    </p>
                  </div>
                  <div className="relative pt-0.5">
                    <div className="absolute left-0 top-2 h-2 w-2 rounded-full bg-site-accent" />
                    <div className="pl-6">
                      <h3 className="font-clash text-lg font-bold text-white">{item.title}</h3>
                      {item.description && (
                        <p className="mt-1.5 text-sm leading-relaxed text-zinc-500">{item.description}</p>
                      )}
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        </Section>
      )}

      {/* ── CTA ───────────────────────────────────────────────────────────── */}
      <Section className="px-6 py-24 md:px-10">
        <div className="mx-auto max-w-3xl text-center">
          <h2 data-reveal className="font-clash text-[clamp(36px,5vw,64px)] font-bold leading-tight tracking-tight text-white">
            Ready to work<br />
            <span style={{ color: "var(--site-accent)" }}>together?</span>
          </h2>
          <div data-reveal className="mt-8 flex justify-center gap-4">
            <Link href="/contact"
              className="inline-flex items-center gap-2 rounded-full bg-accent px-7 py-3.5 text-sm font-bold text-accent-foreground hover:text-black hover:bg-white transition-colors">
              Let&apos;s Talk <ArrowUpRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </Section>
    </div>
  );
}
