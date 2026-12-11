"use client";
import { PortfolioImage } from "@/components/PortfolioImage";
import { SectionEyebrow, siteSectionTitleClass } from "@/components/site/SectionTitle";
import { SkillGrid } from "@/components/site/SkillGrid";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import {
  useGetPortfolioUserQuery,
  useGetAllProjectsQuery,
  useGetAllBlogsQuery,
  useGetAllSkillsQuery,
  useGetAllTimelinesQuery,
} from "@/store/api/portfolioApi";
import { useScrollReveal } from "@/hooks/useScrollReveal";
import { toExcerpt, toPlainText } from "@/lib/text";
import { format } from "date-fns";
import {
  ArrowUpRight,
  ArrowDown,
  ExternalLink,
  ChevronRight,
} from "lucide-react";
import { FaGithub, FaInstagram, FaLinkedin, FaTwitter } from "react-icons/fa";

const ROLES = ["Frontend Developer", "Web Designer", "UI/UX Enthusiast"];

function CoverImage({ src, alt, title, kind }: { src?: string; alt: string; title: string; kind: "project" | "article" | "profile" }) {
  const [failed, setFailed] = useState(false);
  const initials = title.trim().split(/\s+/).slice(0, 2).map((part) => part[0]).join("").toUpperCase() || (kind === "article" ? "A" : "P");
  const previewLabel = kind === "profile" ? "Frontend developer" : `${kind} preview`;

  if (!src || failed) {
    return (
      <div className="absolute inset-0 flex flex-col items-center justify-center overflow-hidden bg-[radial-gradient(ellipse_at_50%_40%,rgba(221,255,74,0.12),transparent_65%),linear-gradient(135deg,#151713,#0b0b0b)]">
        <span aria-hidden="true" className="font-space-grotesk-light text-5xl font-semibold tracking-tight text-site-accent/70">{initials}</span>
        <span className="mt-2 text-[10px] font-poppins-medium uppercase tracking-[0.18em] text-zinc-400">{previewLabel}</span>
      </div>
    );
  }

  return (
    <PortfolioImage
      src={src}
      alt={alt}
      className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
      onError={() => setFailed(true)}
    />
  );
}

// ─── Section wrapper with reveal ───────────────────────────────────────────
function Section({
  id,
  className = "",
  children,
}: {
  id?: string;
  className?: string;
  children: React.ReactNode;
}) {
  const ref = useScrollReveal();
  return (
    <section id={id} ref={ref} className={`relative ${className}`}>
      {children}
    </section>
  );
}

// ─── Section label ──────────────────────────────────────────────────────────
// ─── Magnetic button ────────────────────────────────────────────────────────
function MagneticBtn({
  children,
  className,
  href,
}: {
  children: React.ReactNode;
  className?: string;
  href?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const onMove = (e: React.MouseEvent) => {
    const el = ref.current;
    if (!el) return;
    const { left, top, width, height } = el.getBoundingClientRect();
    const x = ((e.clientX - left) / width - 0.5) * 20;
    const y = ((e.clientY - top) / height - 0.5) * 20;
    el.style.transform = `translate(${x}px, ${y}px)`;
  };
  const onLeave = () => {
    if (ref.current) ref.current.style.transform = "";
  };

  const inner = (
    <div
      ref={ref}
      onMouseMove={onMove}
      onMouseLeave={onLeave}
      className={`inline-flex items-center gap-2 rounded-full px-7 py-3.5 text-sm font-bold transition-all duration-300 ${className}`}
    >
      {children}
    </div>
  );
  if (href) return <Link href={href}>{inner}</Link>;
  return inner;
}

// ─── HOME PAGE ──────────────────────────────────────────────────────────────
export default function HomePage() {
  const { data: userData } = useGetPortfolioUserQuery();
  const { data: projectData, isLoading: projectsLoading } = useGetAllProjectsQuery();
  const { data: blogData, isLoading: blogsLoading } = useGetAllBlogsQuery();
  const { data: skillData, isLoading: skillsLoading } = useGetAllSkillsQuery();
  const { data: tlData } = useGetAllTimelinesQuery();
  const prefersReducedMotion = useReducedMotion() ?? false;

  const user = userData?.user;
  const projects = projectData?.projects ?? [];
  const blogs = blogData?.blogs ?? [];
  const skills = skillData?.skills ?? [];
  const timelines = tlData?.timelines ?? [];
  const projectSignatures = new Set<string>();
  const aboutText = toPlainText(user?.aboutMe);
  const profileText = toPlainText(user?.description);

  // Hero parallax
  const heroRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ["start start", "end start"],
  });
  const heroY = useTransform(scrollYProgress, [0, 1], ["0%", "30%"]);
  const heroOpacity = useTransform(scrollYProgress, [0, 0.7], [1, 0]);

  // Typewriter for roles
  const [roleIdx, setRoleIdx] = useState(0);
  const [displayed, setDisplayed] = useState("");
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    if (prefersReducedMotion) return;

    const target = ROLES[roleIdx];
    if (!deleting && displayed.length < target.length) {
      const t = setTimeout(
        () => setDisplayed(target.slice(0, displayed.length + 1)),
        60,
      );
      return () => clearTimeout(t);
    }
    if (!deleting && displayed.length === target.length) {
      const t = setTimeout(() => setDeleting(true), 2000);
      return () => clearTimeout(t);
    }
    if (deleting && displayed.length > 0) {
      const t = setTimeout(() => {
        if (displayed.length === 1) {
          setDisplayed("");
          setDeleting(false);
          setRoleIdx((i) => (i + 1) % ROLES.length);
        } else {
          setDisplayed(displayed.slice(0, -1));
        }
      }, 35);
      return () => clearTimeout(t);
    }
  }, [displayed, deleting, roleIdx, prefersReducedMotion]);

  // Sorted data
  const uniqueProjects = [...projects]
    .sort(
      (a, b) =>
        new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
    )
    .filter((project) => {
      const stack = [...(project.techStack ?? [])].map((technology) => technology.trim().toLowerCase()).sort().join(",");
      const signature = `${project.title.trim().toLowerCase()}|${toPlainText(project.description).toLowerCase()}|${stack}`;
      if (projectSignatures.has(signature)) return false;
      projectSignatures.add(signature);
      return true;
    });
  const featuredProjects = uniqueProjects.slice(0, 3);
  const featuredBlogs = [...blogs]
    .sort(
      (a, b) =>
        new Date(b.Postdate ?? 0).getTime() -
        new Date(a.Postdate ?? 0).getTime(),
    )
    .slice(0, 3);
  const sortedTimelines = [...timelines].sort(
    (a, b) =>
      new Date(b.timeline.from).getTime() - new Date(a.timeline.from).getTime(),
  );

  return (
    <div className="noise">
      {/* ══════════════════════════════════════════════════════════════════ */}
      {/* HERO SECTION                                                       */}
      {/* ══════════════════════════════════════════════════════════════════ */}
      <div
        ref={heroRef}
        className="relative flex min-h-screen items-center overflow-hidden pt-20 pb-30"
      >
        {/* Background grid */}
        <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.025)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.025)_1px,transparent_1px)] bg-size-[80px_80px]" />

        {/* Glowing orb */}
        <div className="pointer-events-none absolute left-1/2 top-1/2 h-150 w-150 -translate-x-1/2 -translate-y-1/2 rounded-full bg-site-accent/4 blur-[120px]" />

        <motion.div
          style={{ y: prefersReducedMotion ? "0%" : heroY, opacity: prefersReducedMotion ? 1 : heroOpacity }}
          className="relative mx-auto grid w-full max-w-7xl grid-cols-1 items-center gap-12 px-6 md:px-10 lg:grid-cols-[minmax(0,1.1fr)_minmax(280px,0.75fr)] lg:gap-8 xl:gap-16"
        >
          <div className="min-w-0">
          {/* Available badge */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2, duration: 0.6 }}
            className="mb-8 inline-flex items-center gap-2.5 rounded-full border border-white/8 bg-white/4 px-4 py-2"
          >
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-green-400 opacity-75" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-green-400" />
            </span>
            <span className="font-poppins-regular text-xs text-zinc-300">
              Available for work
            </span>
          </motion.div>

          {/* Main headline */}
          <div className="overflow-hidden">
            <motion.h1
              initial={{ y: "110%" }}
              animate={{ y: 0 }}
              transition={{
                delay: 0.3,
                duration: 0.9,
                ease: [0.16, 1, 0.3, 1],
              }}
            className="font-space-grotesk-light text-[clamp(52px,10vw,130px)] font-bold leading-[0.9] tracking-[-0.04em] text-white"
            >
              {user?.fullName?.split(" ")[0] ?? "Your"}
            </motion.h1>
          </div>
          <div className="overflow-hidden">
            <motion.h1
              initial={{ y: "110%" }}
              animate={{ y: 0 }}
              transition={{
                delay: 0.4,
                duration: 0.9,
                ease: [0.16, 1, 0.3, 1],
              }}
            className="font-space-grotesk-light text-[clamp(52px,10vw,130px)] font-bold leading-[0.9] tracking-[-0.04em]"
              style={{ color: "var(--site-accent)" }}
            >
              {user?.fullName?.split(" ").slice(1).join(" ") ?? "Name"}
            </motion.h1>
          </div>

          {/* Typewriter role */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.7, duration: 0.6 }}
            className="mt-6 flex items-center gap-3"
          >
            <span className="h-px w-12 bg-site-accent" />
            <span className="font-poppins-regular text-sm text-zinc-400">
              {prefersReducedMotion ? ROLES[0] : displayed}
              <span className="animate-pulse text-site-accent">|</span>
            </span>
          </motion.div>

          {/* Subtext + CTA */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.8, duration: 0.7 }}
            className="mt-8 flex flex-col gap-6"
          >
            <p className="max-w-lg text-base leading-relaxed text-zinc-300">
              {aboutText ||
                "I craft high-performance web applications with clean code and intuitive interfaces. Turning complex problems into elegant solutions."}
            </p>

            <div className="flex flex-wrap items-center gap-3">
              <MagneticBtn
                href="/projects"
                className="bg-site-accent text-black hover:bg-white"
              >
                View Work
                <ArrowUpRight className="h-4 w-4" />
              </MagneticBtn>
              <MagneticBtn
                href="/contact"
                className="border border-white/12 bg-transparent text-white hover:bg-white/6"
              >
                Contact Me
              </MagneticBtn>
            </div>
          </motion.div>

          {/* Stats row */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 1, duration: 0.6 }}
            className="mt-14 grid grid-cols-3 gap-6 border-t border-white/8 pt-8 sm:gap-10 md:flex md:gap-14"
          >
            {[
              { value: projectsLoading ? null : uniqueProjects.length, label: "Projects Built" },
              { value: skillsLoading ? null : skills.length, label: "Technologies" },
              { value: blogsLoading ? null : blogs.length, label: "Blog Posts" },
            ].map(({ value, label }) => (
              <div key={label}>
                <p className="font-space-grotesk-light text-3xl font-bold tabular-nums text-white md:text-4xl">
                  {value ?? <span className="inline-block h-8 w-8 animate-pulse rounded bg-white/10 align-middle" aria-label="Loading count" />}
                </p>
                <p className="mt-1 text-xs text-zinc-400">{label}</p>
              </div>
            ))}
          </motion.div>
          </div>

          <div aria-hidden="true" className="relative mx-auto hidden w-full max-w-[360px] lg:block">
            <div className="pointer-events-none absolute -inset-8 rounded-full bg-site-accent/10 blur-3xl" />
            <div className="group relative aspect-[4/5] overflow-hidden rounded-[2rem] border border-white/10 bg-[#10110d] shadow-[0_30px_100px_rgba(0,0,0,0.45)]">
              <CoverImage src={user?.avatar?.url} alt="" title={user?.fullName ?? "Rahul Chavda"} kind="profile" />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/5 to-black/10" />
              <div className="absolute inset-x-0 bottom-0 p-6">
                <p className="text-[10px] font-poppins-semibold uppercase tracking-[0.2em] text-site-accent">Portfolio · {new Date().getFullYear()}</p>
                <p className="mt-2 font-space-grotesk-light text-xl font-semibold text-white">{user?.post ?? "Frontend Developer"}</p>
              </div>
              <div className="pointer-events-none absolute inset-4 rounded-[1.4rem] border border-white/15" />
            </div>
          </div>
        </motion.div>

        {/* Scroll indicator */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.4 }}
          className="absolute bottom-10 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2"
        >
          <motion.div
            animate={prefersReducedMotion ? undefined : { y: [0, 8, 0] }}
            transition={{ repeat: Infinity, duration: 1.8, ease: "easeInOut" }}
          >
            <ArrowDown className="h-4 w-4 text-zinc-400" />
          </motion.div>
          <span className="font-poppins-medium text-[10px] tracking-widest text-zinc-400">
            SCROLL
          </span>
        </motion.div>
      </div>

      {/* ══════════════════════════════════════════════════════════════════ */}
      {/* MARQUEE STRIP                                                      */}
      {/* ══════════════════════════════════════════════════════════════════ */}
      <div className="overflow-hidden border-y border-white/6 bg-site-accent py-4">
        <div className="flex gap-12 whitespace-nowrap">
          <div className="marquee-track shrink-0">
            {[...Array(8)].map((_, i) => (
              <span
                key={i}
                className="font-clash text-sm font-semibold uppercase tracking-widest text-black"
              >
                Full-Stack Development ✦ UI/UX Design ✦ REST APIs ✦ React &
                Next.js ✦ Node.js ✦
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* ══════════════════════════════════════════════════════════════════ */}
      {/* SKILLS SECTION                                                     */}
      {/* ══════════════════════════════════════════════════════════════════ */}
      <Section id="skills" className="py-32 px-6 md:px-10">
        <div className="mx-auto max-w-7xl">
          <SectionEyebrow>Skills & Tech</SectionEyebrow>

          <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
            <h2
              data-reveal
              className={siteSectionTitleClass}
            >
              Technologies <br />
              I work with
            </h2>
            <p
              data-reveal="right"
              className="max-w-xs text-sm text-zinc-400 md:text-right"
            >
              A curated toolkit built over years of shipping production-grade
              applications.
            </p>
          </div>

          {skills.length > 0 ? (
            <div className="mt-12"><SkillGrid skills={skills} /></div>
          ) : (
            /* Fallback skeleton grid if no skills yet */
            <div className="mt-16 grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
              {[
                "React",
                "Next.js",
                "TypeScript",
                "Node.js",
                "MongoDB",
                "Tailwind",
              ].map((s) => (
                <div
                  key={s}
                  className="flex flex-col items-center gap-3 rounded-2xl border border-white/6 bg-white/2 p-5 text-center"
                >
                  <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-white/6">
                    <span className="text-lg font-bold text-zinc-400">
                      {s.charAt(0)}
                    </span>
                  </div>
                  <span className="text-xs font-semibold text-zinc-400">
                    {s}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </Section>

      {/* ══════════════════════════════════════════════════════════════════ */}
      {/* PROJECTS SECTION                                                   */}
      {/* ══════════════════════════════════════════════════════════════════ */}
      <Section id="projects" className="py-32 px-6 md:px-10 bg-[#0a0a0a]">
        <div className="mx-auto max-w-7xl">
          <div className="flex items-end justify-between mb-16">
            <div>
              <SectionEyebrow>Selected Work</SectionEyebrow>
              <h2
                data-reveal
                className={siteSectionTitleClass}
              >
                Projects that
                <br />
                <span style={{ color: "var(--accent)" }}>ship.</span>
              </h2>
            </div>
            <Link
              href="/projects"
              data-reveal="right"
              className="hidden items-center gap-2 text-sm font-medium text-zinc-400 transition-colors hover:text-white md:flex"
            >
              All Projects <ChevronRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {featuredProjects.map((project, i) => (
              <motion.div
                key={project._id}
                data-reveal
                whileHover={{ y: -8 }}
                transition={{ duration: 0.4, ease: "easeOut" }}
                className="card-shine group overflow-hidden rounded-3xl border border-white/6 bg-[#0e0e0e]"
              >
                {/* Image */}
                <div className="relative h-52 overflow-hidden bg-white/3">
                  <CoverImage src={project.images?.url} alt={project.title} title={project.title || `Project ${i + 1}`} kind="project" />
                  <div className="absolute inset-0 bg-linear-to-t from-[#0e0e0e] via-transparent to-transparent" />
                </div>

                <div className="p-6">
                  <div className="flex flex-wrap gap-1.5 mb-3">
                    {project.techStack?.slice(0, 3).map((t) => (
                      <span
                        key={t}
                        className="rounded-full border border-white/10 bg-white/4 px-2.5 py-0.5 text-[10px] font-medium text-zinc-300"
                      >
                        {t}
                      </span>
                    ))}
                  </div>

                  <h3 className="font-clash text-xl font-bold text-white">
                    {project.title}
                  </h3>
                  <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-zinc-300">
                    {toExcerpt(project.description)}
                  </p>

                  <div className="mt-5 flex items-center justify-between">
                    <div className="flex gap-3">
                      {project.GitLink && (
                        <a
                          href={project.GitLink}
                          target="_blank"
                          rel="noreferrer"
                          className="flex items-center gap-1.5 text-xs text-zinc-400 transition-colors hover:text-white"
                        >
                          <FaGithub className="h-3.5 w-3.5" /> Code
                        </a>
                      )}
                      {project.liveLink && (
                        <a
                          href={project.liveLink}
                          target="_blank"
                          rel="noreferrer"
                          className="flex items-center gap-1.5 text-xs text-zinc-400 transition-colors hover:text-white"
                        >
                          <ExternalLink className="h-3.5 w-3.5" /> Live
                        </a>
                      )}
                    </div>
                    <Link
                      href={`/projects/${project._id}`}
                      className="flex h-8 w-8 items-center justify-center rounded-full border border-white/8 text-zinc-400 transition-all hover:border-site-accent hover:text-site-accent"
                    >
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </Link>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>

          <div className="mt-10 text-center md:hidden">
            <Link
              href="/projects"
              className="inline-flex items-center gap-2 text-sm font-medium text-zinc-400 hover:text-white"
            >
              View all projects <ChevronRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </Section>

      {/* ══════════════════════════════════════════════════════════════════ */}
      {/* BLOG SECTION                                                       */}
      {/* ══════════════════════════════════════════════════════════════════ */}
      <Section id="blogs" className="py-32 px-6 md:px-10">
        <div className="mx-auto max-w-7xl">
          <div className="flex items-end justify-between mb-16">
            <div>
              <SectionEyebrow>Writing</SectionEyebrow>
              <h2
                data-reveal
                className={siteSectionTitleClass}
              >
                Thoughts &<br />
                Articles
              </h2>
            </div>
            <Link
              href="/blogs"
              data-reveal="right"
              className="hidden items-center gap-2 text-sm font-medium text-zinc-400 hover:text-white md:flex"
            >
              All Posts <ChevronRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="stagger grid grid-cols-1 gap-5 md:grid-cols-3">
            {featuredBlogs.map((blog) => (
              <motion.div
                key={blog._id}
                data-reveal
                whileHover={{ y: -6 }}
                className="card-shine group overflow-hidden rounded-3xl border border-white/6 bg-[#0e0e0e]"
              >
                {/* Cover */}
                <div className="relative h-44 overflow-hidden bg-white/2">
                  <CoverImage src={blog.blogImage?.url} alt={blog.title} title={blog.title} kind="article" />
                  {blog.tag && (
                    <span className="absolute left-4 top-4 rounded-full bg-site-accent px-3 py-0.5 text-[10px] font-bold text-black">
                      {blog.tag}
                    </span>
                  )}
                </div>

                <div className="p-5">
                  <p className="font-poppins-regular text-[10px] text-zinc-400">
                    {blog.Postdate
                      ? format(new Date(blog.Postdate), "dd MMM yyyy")
                      : ""}
                    {blog.author ? ` · ${blog.author}` : ""}
                  </p>
                  <h3 className="mt-2 font-clash text-lg font-bold text-white line-clamp-2">
                    {blog.title}
                  </h3>
                  <p className="mt-2 line-clamp-3 text-xs leading-relaxed text-zinc-300">
                    {toExcerpt(blog.description)}
                  </p>
                  <Link
                    href={`/blogs/${blog._id}`}
                    className="mt-4 flex items-center gap-1.5 text-xs font-medium text-zinc-400 hover:text-site-accent transition-colors"
                  >
                    Read more <ArrowUpRight className="h-3 w-3" />
                  </Link>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </Section>

      {/* ══════════════════════════════════════════════════════════════════ */}
      {/* ABOUT SECTION                                                      */}
      {/* ══════════════════════════════════════════════════════════════════ */}
      <Section id="about" className="py-32 px-6 md:px-10 bg-[#0a0a0a]">
        <div className="mx-auto grid max-w-7xl grid-cols-1 gap-16 md:grid-cols-2 md:items-center">
          {/* Image side */}
          <div data-reveal="left" className="relative">
            <div className="group relative aspect-4/5 overflow-hidden rounded-3xl border border-white/8 bg-[#10110d]">
              <CoverImage src={user?.avatar?.url} alt={user?.fullName ?? ""} title={user?.fullName ?? "Rahul Chavda"} kind="profile" />
              <div className="absolute inset-0 rounded-3xl ring-1 ring-white/8" />
            </div>

            {/* Floating card */}
            <motion.div
              animate={prefersReducedMotion ? undefined : { y: [0, -10, 0] }}
              transition={{ repeat: Infinity, duration: 4, ease: "easeInOut" }}
              className="absolute -bottom-6 -right-6 rounded-2xl border border-white/8 bg-[#111] p-5 shadow-2xl"
            >
              <p className="font-poppins-regular text-[10px] text-zinc-400 mb-1">
                Currently
              </p>
              <p className="text-sm font-semibold text-white">
                {user?.post ?? "Full-Stack Dev"}
              </p>
              <div className="mt-2 flex items-center gap-1.5">
                <span className="h-1.5 w-1.5 rounded-full bg-green-400 animate-pulse" />
                <span className="text-[10px] text-green-400">Available</span>
              </div>
            </motion.div>
          </div>

          {/* Text side */}
          <div>
            <SectionEyebrow>About Me</SectionEyebrow>
            <h2
              data-reveal
              className={siteSectionTitleClass}
            >
              Crafting digital
              <br />
              <span className="text-site-accent">experiences</span>
              <br />
              since day one.
            </h2>
            <p
              data-reveal
              className="mt-6 text-base leading-relaxed text-zinc-400"
            >
            {aboutText ||
                "I'm a passionate developer who loves building beautiful, functional things for the web. When I'm not coding, you'll find me exploring new technologies and contributing to open source."}
            </p>
            {profileText && profileText !== aboutText && (
              <p
                data-reveal
                className="mt-4 text-sm leading-relaxed text-zinc-400"
              >
                {profileText}
              </p>
            )}

            <div data-reveal className="mt-8 flex items-center gap-4">
              <MagneticBtn
                href="/about"
                className="border border-white/12 bg-transparent text-sm text-white hover:bg-white/6"
              >
                More About Me <ArrowUpRight className="h-4 w-4" />
              </MagneticBtn>
              {user?.resume?.url && (
                <a
                  href={user.resume.url}
                  target="_blank"
                  rel="noreferrer"
                  className="text-sm font-medium text-zinc-400 underline underline-offset-4 hover:text-white transition-colors"
                >
                  Download CV
                </a>
              )}
            </div>
          </div>
        </div>
      </Section>

      {/* ══════════════════════════════════════════════════════════════════ */}
      {/* TIMELINE SECTION                                                   */}
      {/* ══════════════════════════════════════════════════════════════════ */}
      <Section id="timeline" className="py-32 px-6 md:px-10">
        <div className="mx-auto max-w-7xl">
          <SectionEyebrow>Journey</SectionEyebrow>
          <h2
            data-reveal
            className={`${siteSectionTitleClass} mb-16`}
          >
            Career Timeline
          </h2>

          <div className="stagger relative">
            {/* Vertical line */}
            <div className="absolute left-0 top-0 h-full w-px bg-linear-to-b from-site-accent via-white/8 to-transparent md:left-1/2" />

            {sortedTimelines.map((item, i) => (
              <motion.div
                key={item._id}
                data-reveal={i % 2 === 0 ? "left" : "right"}
                className={`relative mb-12 flex ${i % 2 === 0 ? "md:flex-row" : "md:flex-row-reverse"} flex-col gap-8`}
              >
                {/* Content box */}
                <div
                  className={`w-full md:w-[calc(50%-2rem)] ${i % 2 === 0 ? "md:pr-8 pl-8 md:pl-0" : "md:pl-8 pl-8"}`}
                >
                  <div className="rounded-2xl border border-white/6 bg-[#0e0e0e] p-6 transition-colors hover:border-site-accent/20">
                    <p className="font-poppins-regular text-xs text-site-accent">
                      {format(new Date(item.timeline.from), "MMM yyyy")}
                      {" – "}
                      {item.timeline.to
                        ? format(new Date(item.timeline.to), "MMM yyyy")
                        : "Present"}
                    </p>
                    <h3 className="mt-2 font-clash text-xl font-bold text-white">
                      {item.title}
                    </h3>
                    {item.description && (
                      <p className="mt-2 text-sm leading-relaxed text-zinc-400">
                        {toPlainText(item.description)}
                      </p>
                    )}
                  </div>
                </div>

                {/* Dot */}
                <div className="absolute left-0 top-6 flex h-4 w-4 -translate-x-1/2 items-center justify-center rounded-full border-2 border-site-accent bg-site-bg md:left-1/2">
                  <div className="h-1.5 w-1.5 rounded-full bg-site-accent" />
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </Section>

      {/* ══════════════════════════════════════════════════════════════════ */}
      {/* CONTACT / CTA SECTION                                             */}
      {/* ══════════════════════════════════════════════════════════════════ */}
      <Section id="contact" className="py-32 px-6 md:px-10 bg-[#0a0a0a]">
        <div className="mx-auto max-w-5xl text-center">
          <SectionEyebrow>Contact</SectionEyebrow>

          <h2
            data-reveal
            className="font-space-grotesk-light text-[clamp(48px,8vw,100px)] font-bold leading-[0.94] tracking-[-0.045em] text-white"
          >
            Let&apos;s build
            <br />
            <span style={{ color: "var(--accent)" }}>something</span>
            <br />
            together.
          </h2>

          <p
            data-reveal
            className="mx-auto mt-8 max-w-md text-base text-zinc-400"
          >
            Have a project in mind, an opportunity, or just want to say hi? My
            inbox is always open.
          </p>

          <motion.div
            data-reveal
            className="mt-10 flex flex-col items-center gap-4 sm:flex-row sm:justify-center"
          >
            <MagneticBtn
              href="/contact"
              className="bg-site-accent text-base text-black hover:bg-white"
            >
              Start a Conversation <ArrowUpRight className="h-5 w-5" />
            </MagneticBtn>
            {user?.email && (
              <a
                href={`mailto:${user.email}`}
                className="font-poppins-regular text-sm text-zinc-400 underline underline-offset-4 hover:text-white transition-colors"
              >
                {user.email}
              </a>
            )}
          </motion.div>

          {/* Social icons */}
          {(user?.linkedInURL || user?.twitterURL || user?.instagramURL) && (
            <div
              data-reveal
              className="mt-12 flex items-center justify-center gap-4"
            >
              {[
                { url: user.linkedInURL, icon: FaLinkedin, label: "LinkedIn" },
                { url: user.twitterURL, icon: FaTwitter, label: "Twitter" },
                {
                  url: user.instagramURL,
                  icon: FaInstagram,
                  label: "Instagram",
                },
              ]
                .filter((s) => s.url)
                .map(({ url, icon: Icon, label }) => (
                  <motion.a
                    key={label}
                    href={url!}
                    target="_blank"
                    rel="noreferrer"
                    whileHover={{ y: -3 }}
                    className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/8 text-zinc-400 transition-colors hover:border-white/20 hover:text-white"
                  >
                    <Icon className="h-4 w-4" />
                  </motion.a>
                ))}
            </div>
          )}
        </div>
      </Section>
    </div>
  );
}
