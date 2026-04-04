"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  motion,
  useScroll,
  useTransform,
  AnimatePresence,
} from "framer-motion";
import {
  useGetPortfolioUserQuery,
  useGetAllProjectsQuery,
  useGetAllBlogsQuery,
  useGetAllSkillsQuery,
  useGetAllTimelinesQuery,
} from "@/store/api/portfolioApi";
import { useScrollReveal } from "@/hooks/useScrollReveal";
import { format } from "date-fns";
import {
  ArrowUpRight,
  ArrowDown,
  ExternalLink,
  ChevronRight,
} from "lucide-react";
import { FaGithub, FaInstagram, FaLinkedin, FaTwitter } from "react-icons/fa";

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
function SectionLabel({ children }: { children: string }) {
  return (
    <div data-reveal className="mb-5 flex items-center gap-3">
      <span className="h-px w-8 bg-site-accent" />
      <span className="font-mono text-xs font-medium uppercase tracking-widest text-site-accent">
        {children}
      </span>
    </div>
  );
}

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
  const { data: projectData } = useGetAllProjectsQuery();
  const { data: blogData } = useGetAllBlogsQuery();
  const { data: skillData } = useGetAllSkillsQuery();
  const { data: tlData } = useGetAllTimelinesQuery();

  const user = userData?.user;
  const projects = projectData?.projects ?? [];
  const blogs = blogData?.blogs ?? [];
  const skills = skillData?.skills ?? [];
  const timelines = tlData?.timelines ?? [];

  // Hero parallax
  const heroRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ["start start", "end start"],
  });
  const heroY = useTransform(scrollYProgress, [0, 1], ["0%", "30%"]);
  const heroOpacity = useTransform(scrollYProgress, [0, 0.7], [1, 0]);

  // Typewriter for roles
  const roles = [
    "FrontEnd Developer",
    "Web Designer",
    "UI/UX Enthusiast",
    // "Problem Solver",
    // "Open Source Contributor",
  ];
  const [roleIdx, setRoleIdx] = useState(0);
  const [displayed, setDisplayed] = useState("");
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    const target = roles[roleIdx];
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
      const t = setTimeout(() => setDisplayed(displayed.slice(0, -1)), 35);
      return () => clearTimeout(t);
    }
    if (deleting && displayed.length === 0) {
      setDeleting(false);
      setRoleIdx((i) => (i + 1) % roles.length);
    }
  }, [displayed, deleting, roleIdx]);

  // Sorted data
  const featuredProjects = [...projects]
    .sort(
      (a, b) =>
        new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
    )
    .slice(0, 3);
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
          style={{ y: heroY, opacity: heroOpacity }}
          className="relative mx-auto w-full max-w-7xl px-6 md:px-10"
        >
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
            <span className="font-mono text-xs text-zinc-400">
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
              className="font-clash text-[clamp(52px,10vw,130px)] font-bold leading-[0.9] tracking-[-0.04em] text-white"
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
              className="font-clash text-[clamp(52px,10vw,130px)] font-bold leading-[0.9] tracking-[-0.04em]"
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
            <span className="font-mono text-sm text-zinc-400">
              {displayed}
              <span className="animate-pulse text-site-accent">|</span>
            </span>
          </motion.div>

          {/* Subtext + CTA */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.8, duration: 0.7 }}
            className="mt-10 flex flex-col gap-8 sm:flex-row sm:items-end sm:justify-between"
          >
            <p className="max-w-md text-base leading-relaxed text-zinc-500">
              {user?.aboutMe ??
                "I craft high-performance web applications with clean code and intuitive interfaces. Turning complex problems into elegant solutions."}
            </p>

            <div className="flex items-center gap-4">
              <MagneticBtn
                href="/site-routes/projects"
                className="bg-site-accent text-black hover:bg-white"
              >
                View Work
                <ArrowUpRight className="h-4 w-4" />
              </MagneticBtn>
              <MagneticBtn
                href="/site-routes/Contact"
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
            className="mt-20 grid grid-cols-3 gap-8 border-t border-white/6 pt-10 sm:grid-cols-3 md:flex md:gap-16"
          >
            {[
              { value: `${projects.length}+`, label: "Projects Built" },
              { value: `${skills.length}+`, label: "Technologies" },
              { value: `${blogs.length}+`, label: "Blog Posts" },
            ].map(({ value, label }) => (
              <div key={label}>
                <p className="font-clash text-3xl font-bold text-white md:text-4xl">
                  {value}
                </p>
                <p className="mt-1 text-xs text-zinc-600">{label}</p>
              </div>
            ))}
          </motion.div>
        </motion.div>

        {/* Scroll indicator */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.4 }}
          className="absolute bottom-10 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2"
        >
          <motion.div
            animate={{ y: [0, 8, 0] }}
            transition={{ repeat: Infinity, duration: 1.8, ease: "easeInOut" }}
          >
            <ArrowDown className="h-4 w-4 text-zinc-600" />
          </motion.div>
          <span className="font-mono text-[10px] tracking-widest text-zinc-700">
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
          <SectionLabel>Skills & Tech</SectionLabel>

          <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
            <h2
              data-reveal
              className="font-clash text-[clamp(36px,5vw,64px)] font-bold leading-tight tracking-tight text-white"
            >
              Technologies <br />
              I work with
            </h2>
            <p
              data-reveal="right"
              className="max-w-xs text-sm text-zinc-500 md:text-right"
            >
              A curated toolkit built over years of shipping production-grade
              applications.
            </p>
          </div>

          {skills.length > 0 ? (
            <div className="stagger mt-16 grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6">
              {skills.map((skill) => (
                <motion.div
                  key={skill._id}
                  data-reveal="scale"
                  whileHover={{ y: -4, borderColor: "rgba(226,255,93,0.3)" }}
                  className="card-shine group flex flex-col items-center gap-3 rounded-2xl border border-white/6 bg-white/2 p-5 text-center transition-colors"
                >
                  <div className="flex h-12 w-12 items-center justify-center overflow-hidden rounded-xl bg-white/6">
                    {skill.svg?.url ? (
                      <img
                        src={skill.svg.url}
                        alt={skill.title}
                        className="h-8 w-8 object-contain"
                      />
                    ) : (
                      <span className="text-lg font-bold text-zinc-400">
                        {skill.title.charAt(0)}
                      </span>
                    )}
                  </div>
                  <span className="text-xs font-semibold text-zinc-300">
                    {skill.title}
                  </span>
                  {skill.proficiency && (
                    <div className="w-full">
                      <div className="h-0.5 w-full overflow-hidden rounded-full bg-white/6">
                        <motion.div
                          initial={{ width: 0 }}
                          whileInView={{
                            width: `${Math.min(Number(skill.proficiency), 100)}%`,
                          }}
                          viewport={{ once: true }}
                          transition={{
                            duration: 1,
                            delay: 0.3,
                            ease: "easeOut",
                          }}
                          className="h-full rounded-full bg-site-accent"
                        />
                      </div>
                    </div>
                  )}
                </motion.div>
              ))}
            </div>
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
                    <span className="text-lg font-bold text-zinc-500">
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
              <SectionLabel>Selected Work</SectionLabel>
              <h2
                data-reveal
                className="font-clash text-[clamp(36px,5vw,64px)] font-bold leading-tight tracking-tight text-white"
              >
                Projects that
                <br />
                <span style={{ color: "var(--accent)" }}>ship.</span>
              </h2>
            </div>
            <Link
              href="/site-routes/projects"
              data-reveal="right"
              className="hidden items-center gap-2 text-sm font-medium text-zinc-500 transition-colors hover:text-white md:flex"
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
                  {project.images?.url ? (
                    <img
                      src={project.images.url}
                      alt={project.title}
                      className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                    />
                  ) : (
                    <div className="flex h-full items-center justify-center text-zinc-800">
                      <span className="font-clash text-6xl font-bold">
                        {i + 1}
                      </span>
                    </div>
                  )}
                  <div className="absolute inset-0 bg-linear-to-t from-[#0e0e0e] via-transparent to-transparent" />
                </div>

                <div className="p-6">
                  <div className="flex flex-wrap gap-1.5 mb-3">
                    {project.techStack?.slice(0, 3).map((t) => (
                      <span
                        key={t}
                        className="rounded-full border border-white/8 bg-white/4 px-2.5 py-0.5 text-[10px] font-medium text-zinc-500"
                      >
                        {t}
                      </span>
                    ))}
                  </div>

                  <h3 className="font-clash text-xl font-bold text-white">
                    {project.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-zinc-500 line-clamp-2">
                    {project.description}
                  </p>

                  <div className="mt-5 flex items-center justify-between">
                    <div className="flex gap-3">
                      {project.GitLink && (
                        <a
                          href={project.GitLink}
                          target="_blank"
                          rel="noreferrer"
                          className="flex items-center gap-1.5 text-xs text-zinc-600 transition-colors hover:text-white"
                        >
                          <FaGithub className="h-3.5 w-3.5" /> Code
                        </a>
                      )}
                      {project.liveLink && (
                        <a
                          href={project.liveLink}
                          target="_blank"
                          rel="noreferrer"
                          className="flex items-center gap-1.5 text-xs text-zinc-600 transition-colors hover:text-white"
                        >
                          <ExternalLink className="h-3.5 w-3.5" /> Live
                        </a>
                      )}
                    </div>
                    <Link
                      href={`/site-routes/projects/${project._id}`}
                      className="flex h-8 w-8 items-center justify-center rounded-full border border-white/8 text-zinc-600 transition-all hover:border-site-accent hover:text-site-accent"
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
              href="/site-routes/projects"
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
              <SectionLabel>Writing</SectionLabel>
              <h2
                data-reveal
                className="font-clash text-[clamp(36px,5vw,64px)] font-bold leading-tight tracking-tight text-white"
              >
                Thoughts &<br />
                Articles
              </h2>
            </div>
            <Link
              href="/site-routes/blogs"
              data-reveal="right"
              className="hidden items-center gap-2 text-sm font-medium text-zinc-500 hover:text-white md:flex"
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
                  {blog.blogImage?.url ? (
                    <img
                      src={blog.blogImage.url}
                      alt={blog.title}
                      className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                    />
                  ) : (
                    <div className="flex h-full items-center justify-center text-zinc-800">
                      <span className="font-clash text-4xl font-bold text-zinc-800">
                        B
                      </span>
                    </div>
                  )}
                  {blog.tag && (
                    <span className="absolute left-4 top-4 rounded-full bg-site-accent px-3 py-0.5 text-[10px] font-bold text-black">
                      {blog.tag}
                    </span>
                  )}
                </div>

                <div className="p-5">
                  <p className="font-mono text-[10px] text-zinc-600">
                    {blog.Postdate
                      ? format(new Date(blog.Postdate), "dd MMM yyyy")
                      : ""}
                    {blog.author ? ` · ${blog.author}` : ""}
                  </p>
                  <h3 className="mt-2 font-clash text-lg font-bold text-white line-clamp-2">
                    {blog.title}
                  </h3>
                  <p className="mt-2 text-xs leading-relaxed text-zinc-600 line-clamp-3">
                    {blog.description}
                  </p>
                  <Link
                    href={`/site-routes/blogs/${blog._id}`}
                    className="mt-4 flex items-center gap-1.5 text-xs font-medium text-zinc-500 hover:text-site-accent transition-colors"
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
            {user?.avatar?.url ? (
              <div className="relative overflow-hidden rounded-3xl">
                <img
                  src={user.avatar.url}
                  alt={user.fullName}
                  className="aspect-4/5 w-full object-cover"
                />
                {/* Accent border */}
                <div className="absolute inset-0 rounded-3xl ring-1 ring-white/8" />
              </div>
            ) : (
              <div className="aspect-4/5 w-full rounded-3xl border border-white/6 bg-white/2" />
            )}

            {/* Floating card */}
            <motion.div
              animate={{ y: [0, -10, 0] }}
              transition={{ repeat: Infinity, duration: 4, ease: "easeInOut" }}
              className="absolute -bottom-6 -right-6 rounded-2xl border border-white/8 bg-[#111] p-5 shadow-2xl"
            >
              <p className="font-mono text-[10px] text-zinc-500 mb-1">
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
            <SectionLabel>About Me</SectionLabel>
            <h2
              data-reveal
              className="font-clash text-[clamp(36px,4vw,56px)] font-bold leading-tight tracking-tight text-white"
            >
              Crafting digital
              <br />
              <span className="text-site-accent">experiences</span>
              <br />
              since day one.
            </h2>
            <p
              data-reveal
              className="mt-6 text-base leading-relaxed text-zinc-500"
            >
              {user?.aboutMe ??
                "I'm a passionate developer who loves building beautiful, functional things for the web. When I'm not coding, you'll find me exploring new technologies and contributing to open source."}
            </p>
            {user?.description && (
              <p
                data-reveal
                className="mt-4 text-sm leading-relaxed text-zinc-600"
              >
                {user.description}
              </p>
            )}

            <div data-reveal className="mt-8 flex items-center gap-4">
              <MagneticBtn
                href="/site-routes/about"
                className="border border-white/12 bg-transparent text-sm text-white hover:bg-white/6"
              >
                More About Me <ArrowUpRight className="h-4 w-4" />
              </MagneticBtn>
              {user?.resume?.url && (
                <a
                  href={user.resume.url}
                  target="_blank"
                  rel="noreferrer"
                  className="text-sm font-medium text-zinc-500 underline underline-offset-4 hover:text-white transition-colors"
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
          <SectionLabel>Journey</SectionLabel>
          <h2
            data-reveal
            className="font-clash text-[clamp(36px,5vw,64px)] font-bold leading-tight tracking-tight text-white mb-16"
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
                    <p className="font-mono text-xs text-site-accent">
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
                      <p className="mt-2 text-sm leading-relaxed text-zinc-500">
                        {item.description}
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
          <SectionLabel>Contact</SectionLabel>

          <h2
            data-reveal
            className="font-clash text-[clamp(48px,8vw,100px)] font-bold leading-[0.9] tracking-[-0.04em] text-white"
          >
            Let's build
            <br />
            <span style={{ color: "var(--accent)" }}>something</span>
            <br />
            together.
          </h2>

          <p
            data-reveal
            className="mx-auto mt-8 max-w-md text-base text-zinc-500"
          >
            Have a project in mind, an opportunity, or just want to say hi? My
            inbox is always open.
          </p>

          <motion.div
            data-reveal
            className="mt-10 flex flex-col items-center gap-4 sm:flex-row sm:justify-center"
          >
            <MagneticBtn
              href="/site-routes/Contact"
              className="bg-site-accent text-base text-black hover:bg-white"
            >
              Start a Conversation <ArrowUpRight className="h-5 w-5" />
            </MagneticBtn>
            {user?.email && (
              <a
                href={`mailto:${user.email}`}
                className="font-mono text-sm text-zinc-500 underline underline-offset-4 hover:text-white transition-colors"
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
                    className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/8 text-zinc-500 transition-colors hover:border-white/20 hover:text-white"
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
