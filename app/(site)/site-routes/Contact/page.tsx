"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import * as yup from "yup";
import { useGetPortfolioUserQuery } from "@/store/api/portfolioApi";
import { useScrollReveal } from "@/hooks/useScrollReveal";
import { Send, Mail, Phone, CheckCircle, Loader2, AlertCircle } from "lucide-react";
import axios from "axios";

// ── Schema ────────────────────────────────────────────────────────────────────
const schema = yup.object({
  name:    yup.string().trim().required("Name is required"),
  subject: yup.string().trim().required("Subject is required"),
  message: yup.string().trim().min(10, "Message must be at least 10 characters").required("Message is required"),
});

type FormValues = yup.InferType<typeof schema>;

// ── Error bubble ──────────────────────────────────────────────────────────────
function FieldError({ message }: { message?: string }) {
  return (
    <AnimatePresence>
      {message && (
        <motion.p
          key="err"
          initial={{ opacity: 0, y: -4, height: 0 }}
          animate={{ opacity: 1, y: 0,  height: "auto" }}
          exit={{   opacity: 0, y: -4, height: 0 }}
          transition={{ duration: 0.2 }}
          className="flex items-center gap-1.5 pt-1.5 text-xs text-red-400"
        >
          <AlertCircle className="h-3 w-3 shrink-0" />
          {message}
        </motion.p>
      )}
    </AnimatePresence>
  );
}

// ── Page ──────────────────────────────────────────────────────────────────────
export default function ContactPage() {
  const { data } = useGetPortfolioUserQuery();
  const ref      = useScrollReveal();
  const user     = data?.user;

  const [sent,       setSent]       = useState(false);
  const [submitError, setSubmitError] = useState("");

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({ resolver: yupResolver(schema) });

  const onSubmit = async (values: FormValues) => {
    setSubmitError("");
    try {
      await axios.post(
        `${process.env.NEXT_PUBLIC_API_BASE ?? "https://blog-backend-srur.onrender.com/api/v1"}/message/send`,
        { senderName: values.name, subject: values.subject, message: values.message }
      );
      setSent(true);
    } catch (error: unknown) {
      const message = axios.isAxiosError(error)
        ? error.response?.data?.message
        : undefined;
      setSubmitError(message ?? "Failed to send — please try email directly.");
    }
  };

  const CONTACT_INFO = [
    { icon: Mail,  label: "Email", value: user?.email, href: `mailto:${user?.email}` },
    { icon: Phone, label: "Phone", value: user?.phone, href: `tel:${user?.phone}` },
  ].filter((c) => c.href && c.value);

  // shared input className
  const inputCls = (hasError: boolean) =>
    `w-full rounded-xl border ${
      hasError ? "border-red-500/50 focus:border-red-400" : "border-white/[0.07] focus:border-white/20"
    } bg-white/3 px-4 py-3 text-sm text-white placeholder:text-zinc-700 focus:outline-none transition-colors`;

  return (
    <div className="pt-24" ref={ref}>
      {/* Header */}
      <section className="px-6 py-20 md:px-10">
        <div className="mx-auto max-w-7xl">
          <motion.div
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
          >
            <div className="mb-5 flex items-center gap-3">
              <span className="h-px w-8 bg-site-accent" />
              <span className="font-mono text-xs uppercase tracking-widest text-site-accent">Contact</span>
            </div>
            <h1 className="font-clash text-[clamp(48px,8vw,96px)] font-bold leading-[0.9] tracking-[-0.04em] text-white">
              Let&apos;s talk.
            </h1>
            <p className="mt-6 max-w-lg text-base text-zinc-500">
              Have a project, an opportunity, or just want to connect? Send me a message and I&apos;ll get back to you.
            </p>
          </motion.div>
        </div>
      </section>

      {/* Two columns */}
      <section className="px-6 pb-32 md:px-10">
        <div className="mx-auto grid max-w-7xl grid-cols-1 gap-16 lg:grid-cols-2">

          {/* Left — contact info */}
          <div>
            <div data-reveal className="mb-10 inline-flex items-center gap-2.5 rounded-full border border-white/8 bg-white/4 px-4 py-2">
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-green-400 opacity-75" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-green-400" />
              </span>
              <span className="font-mono text-xs text-zinc-400">Available for new projects</span>
            </div>

            <h2 data-reveal className="font-clash text-3xl font-bold text-white">Get in touch</h2>
            <p data-reveal className="mt-4 text-sm leading-relaxed text-zinc-500">
              I&apos;m always open to discussing new projects, creative ideas, or opportunities to be part of something great.
              Response time is usually within 24 hours.
            </p>

            <div data-reveal className="mt-10 space-y-4">
              {CONTACT_INFO.map(({ icon: Icon, label, value, href }) => (
                <motion.a
                  key={label}
                  href={href!}
                  target={href?.startsWith("http") ? "_blank" : undefined}
                  rel="noreferrer"
                  whileHover={{ x: 4 }}
                  className="flex items-center gap-4 rounded-2xl border border-white/6 bg-white/2 p-4 transition-colors hover:border-white/10"
                >
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/6">
                    <Icon className="h-4.5 w-4.5 text-zinc-400" />
                  </div>
                  <div>
                    <p className="text-[10px] font-mono text-zinc-600">{label}</p>
                    <p className="text-sm font-medium text-zinc-200">{value}</p>
                  </div>
                </motion.a>
              ))}
            </div>

            {user?.email && (
              <div data-reveal className="mt-12">
                <p className="mb-2 text-[10px] font-mono text-zinc-700">Or email directly</p>
                <a
                  href={`mailto:${user.email}`}
                  className="break-all font-clash text-xl font-bold text-white transition-colors hover:text-site-accent"
                >
                  {user.email}
                </a>
              </div>
            )}
          </div>

          {/* Right — form / success */}
          <div data-reveal="right">
            {sent ? (
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="flex h-full flex-col items-center justify-center rounded-3xl border border-white/6 bg-white/2 p-12 text-center"
              >
                <CheckCircle className="mb-4 h-12 w-12 text-site-accent" />
                <h3 className="font-clash text-2xl font-bold text-white">Message Sent!</h3>
                <p className="mt-2 text-sm text-zinc-500">
                  Thanks for reaching out. I&apos;ll get back to you within 24 hours.
                </p>
                <button
                  onClick={() => { setSent(false); reset(); setSubmitError(""); }}
                  className="mt-8 rounded-full border border-white/10 px-6 py-2.5 text-sm text-zinc-400 transition-colors hover:text-white"
                >
                  Send another
                </button>
              </motion.div>
            ) : (
              <form
                onSubmit={handleSubmit(onSubmit)}
                noValidate
                className="space-y-5 rounded-3xl border border-white/6 bg-white/2 p-8"
              >
                <h3 className="mb-2 font-clash text-xl font-bold text-white">Send a message</h3>

                {/* Name */}
                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-zinc-500">
                    Your Name <span className="text-red-500">*</span>
                  </label>
                  <input
                    {...register("name")}
                    placeholder="John Doe"
                    className={inputCls(!!errors.name)}
                  />
                  <FieldError message={errors.name?.message} />
                </div>

                {/* Subject */}
                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-zinc-500">
                    Subject <span className="text-red-500">*</span>
                  </label>
                  <input
                    {...register("subject")}
                    placeholder="Project enquiry"
                    className={inputCls(!!errors.subject)}
                  />
                  <FieldError message={errors.subject?.message} />
                </div>

                {/* Message */}
                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-zinc-500">
                    Message <span className="text-red-500">*</span>
                  </label>
                  <textarea
                    {...register("message")}
                    rows={6}
                    placeholder="Tell me about your project, timeline, and what you're looking to achieve…"
                    className={`resize-none ${inputCls(!!errors.message)}`}
                  />
                  <FieldError message={errors.message?.message} />
                </div>

                {/* API-level error */}
                <AnimatePresence>
                  {submitError && (
                    <motion.div
                      initial={{ opacity: 0, y: -4 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0 }}
                      className="flex items-start gap-2 rounded-xl border border-red-500/20 bg-red-500/8 px-4 py-3 text-sm text-red-400"
                    >
                      <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                      {submitError}
                    </motion.div>
                  )}
                </AnimatePresence>

                {/* Submit */}
                <motion.button
                  type="submit"
                  disabled={isSubmitting}
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  className="flex w-full items-center justify-center gap-2 rounded-full bg-site-accent py-4 text-sm font-bold text-black transition-colors hover:bg-white disabled:opacity-60"
                >
                  {isSubmitting
                    ? <><Loader2 className="h-4 w-4 animate-spin" /> Sending…</>
                    : <><Send className="h-4 w-4" /> Send Message</>
                  }
                </motion.button>
              </form>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
