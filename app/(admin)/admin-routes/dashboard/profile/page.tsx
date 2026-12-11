"use client";

import { getApiErrorMessage } from "@/lib/getApiErrorMessage";
import { startTransition, useState, useRef, useEffect, ChangeEvent } from "react";
import {
  useGetAuthUserQuery,
  useUpdateProfileMutation,
  useUpdatePasswordMutation,
} from "@/store/api/portfolioApi";
import { toast }    from "sonner";
import { Button }   from "@/components/ui/button";
import { Input }    from "@/components/ui/input";
import { Label }    from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Camera, Loader2, Save, Lock, Eye, EyeOff } from "lucide-react";

export default function ProfilePage() {
  const { data, isLoading }                    = useGetAuthUserQuery();
  const [updateProfile, { isLoading: saving }] = useUpdateProfileMutation();
  const [updatePassword, { isLoading: changingPw }] = useUpdatePasswordMutation();

  const avatarRef = useRef<HTMLInputElement>(null);
  const resumeRef = useRef<HTMLInputElement>(null);

  // Profile fields
  const [fullName,      setFullName]      = useState("");
  const [post,          setPost]          = useState("");
  const [email,         setEmail]         = useState("");
  const [phone,         setPhone]         = useState("");
  const [aboutMe,       setAboutMe]       = useState("");
  const [description,   setDescription]   = useState("");
  const [portfolioURL,  setPortfolioURL]  = useState("");
  const [linkedInURL,   setLinkedInURL]   = useState("");
  const [instagramURL,  setInstagramURL]  = useState("");
  const [twitterURL,    setTwitterURL]    = useState("");
  const [facebookURL,   setFacebookURL]   = useState("");
  const [avatarFile,    setAvatarFile]    = useState<File | null>(null);
  const [avatarPreview, setAvatarPreview] = useState<string | null>(null);
  const [resumeFile,    setResumeFile]    = useState<File | null>(null);

  // Password fields
  const [currentPw,   setCurrentPw]   = useState("");
  const [newPw,       setNewPw]       = useState("");
  const [confirmPw,   setConfirmPw]   = useState("");
  const [showPws,     setShowPws]     = useState({ current: false, new: false, confirm: false });

  const user = data?.user;

  useEffect(() => {
    if (!user) return;
    startTransition(() => {
      setFullName(user.fullName ?? "");
      setPost(user.post ?? "");
      setEmail(user.email ?? "");
      setPhone(user.phone ?? "");
      setAboutMe(user.aboutMe ?? "");
      setDescription(user.description ?? "");
      setPortfolioURL(user.portfolioURL ?? "");
      setLinkedInURL(user.linkedInURL ?? "");
      setInstagramURL(user.instagramURL ?? "");
      setTwitterURL(user.twitterURL ?? "");
      setFacebookURL(user.facebookURL ?? "");
      setAvatarPreview(user.avatar?.url ?? null);
    });
  }, [user]);

  const handleAvatar = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setAvatarFile(file);
    setAvatarPreview(URL.createObjectURL(file));
  };

  const handleProfileSave = async (e: React.FormEvent) => {
    e.preventDefault();
    const fd = new FormData();
    fd.append("fullName",     fullName.trim());
    fd.append("post",         post.trim());
    fd.append("email",        email.trim());
    fd.append("phone",        phone.trim());
    fd.append("aboutMe",      aboutMe.trim());
    fd.append("description",  description.trim());
    fd.append("portfolioURL", portfolioURL.trim());
    fd.append("linkedInURL",  linkedInURL.trim());
    fd.append("instagramURL", instagramURL.trim());
    fd.append("twitterURL",   twitterURL.trim());
    fd.append("facebookURL",  facebookURL.trim());
    if (avatarFile) fd.append("avatar", avatarFile);
    if (resumeFile) fd.append("resume", resumeFile);

    try {
      await updateProfile(fd).unwrap();
      toast.success("Profile updated!");
    } catch (error: unknown) {
      toast.error(getApiErrorMessage(error, "Update failed"));
    }
  };

  const handlePasswordChange = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newPw !== confirmPw) { toast.error("New passwords don't match"); return; }
    if (newPw.length < 8)    { toast.error("Password must be at least 8 characters"); return; }
    try {
      await updatePassword({
        currentPassword:    currentPw,
        newPassword:        newPw,
        confirmNewPassword: confirmPw,
      }).unwrap();
      toast.success("Password changed!");
      setCurrentPw(""); setNewPw(""); setConfirmPw("");
    } catch (error: unknown) {
      toast.error(getApiErrorMessage(error, "Failed to change password"));
    }
  };

  if (isLoading) {
    return (
      <div className="px-8 py-8 space-y-6">
        <div className="flex items-center gap-4">
          <Skeleton className="h-20 w-20 rounded-full bg-white/4" />
          <div className="space-y-2">
            <Skeleton className="h-4 w-40 bg-white/4" />
            <Skeleton className="h-3 w-24 bg-white/4" />
          </div>
        </div>
        <div className="grid grid-cols-2 gap-4">
          {[...Array(8)].map((_, i) => <Skeleton key={i} className="h-10 bg-white/4" />)}
        </div>
      </div>
    );
  }

  const inputCls = "border-white/8 bg-white/3 text-sm text-white placeholder:text-zinc-700 focus-visible:border-white/20 focus-visible:ring-0";

  return (
    <div className="px-8 py-8 space-y-8">

      {/* ── Profile form ─────────────────────────────────────────── */}
      <form onSubmit={handleProfileSave}>
        <div className="mb-6 flex items-center gap-5">
          {/* Avatar */}
          <div className="relative shrink-0">
            <Avatar className="h-20 w-20 border-2 border-white/8">
              <AvatarImage src={avatarPreview ?? undefined} />
              <AvatarFallback className="bg-white/5 text-xl font-bold font-poppins-bold text-zinc-300">
                {fullName.charAt(0)?.toUpperCase() ?? "A"}
              </AvatarFallback>
            </Avatar>
            <button type="button" onClick={() => avatarRef.current?.click()}
              className="absolute bottom-0 right-0 flex h-7 w-7 items-center justify-center rounded-full bg-white text-black shadow-md transition-opacity hover:opacity-80">
              <Camera className="h-3.5 w-3.5" />
            </button>
            <input ref={avatarRef} type="file" accept="image/*" onChange={handleAvatar} className="hidden" />
          </div>
          <div>
            <h2 className="text-lg font-bold font-poppins-bold text-white">{fullName || "Your Name"}</h2>
            <p className="text-xs text-zinc-600 font-poppins-medium">{post || "Your Role"}</p>
            {/* Resume upload */}
            <button type="button" onClick={() => resumeRef.current?.click()}
              className="mt-2 text-[11px] text-zinc-600 underline underline-offset-2 hover:text-zinc-300 transition-colors">
              {resumeFile ? `Resume: ${resumeFile.name}` : user?.resume?.url ? "Replace resume PDF" : "Upload resume PDF"}
            </button>
            <input ref={resumeRef} type="file" accept=".pdf" onChange={(e) => setResumeFile(e.target.files?.[0] ?? null)} className="hidden" />
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {[
            { label: "Full Name *",  value: fullName,     onChange: setFullName,     ph: "Your full name" },
            { label: "Job Title *",  value: post,         onChange: setPost,         ph: "e.g. Full-Stack Developer" },
            { label: "Email *",      value: email,        onChange: setEmail,        ph: "you@example.com" },
            { label: "Phone",        value: phone,        onChange: setPhone,        ph: "+91 98765 43210" },
          ].map(({ label, value, onChange, ph }) => (
            <div key={label} className="space-y-1.5">
              <Label className="text-xs font-medium font-poppins-medium text-zinc-400">{label}</Label>
              <Input value={value} onChange={(e) => onChange(e.target.value)} placeholder={ph} className={inputCls} />
            </div>
          ))}

          <div className="space-y-1.5 md:col-span-2">
            <Label className="text-xs font-medium font-poppins-medium text-zinc-400">About Me *</Label>
            <textarea value={aboutMe} onChange={(e) => setAboutMe(e.target.value)} rows={3}
              placeholder="Short bio for your portfolio hero section…"
              className="w-full resize-none rounded-xl border border-white/8 bg-white/3 px-3 py-2.5 text-sm text-white placeholder:text-zinc-700 focus:border-white/20 focus:outline-none" />
          </div>

          <div className="space-y-1.5 md:col-span-2">
            <Label className="text-xs font-medium font-poppins-medium text-zinc-400">Description *</Label>
            <textarea value={description} onChange={(e) => setDescription(e.target.value)} rows={3}
              placeholder="Longer description about your work and experience…"
              className="w-full resize-none rounded-xl border border-white/8 bg-white/3 px-3 py-2.5 text-sm text-white placeholder:text-zinc-700 focus:border-white/20 focus:outline-none" />
          </div>

          {/* Social links */}
          {[
            { label: "Portfolio URL", value: portfolioURL, onChange: setPortfolioURL, ph: "https://yoursite.com" },
            { label: "LinkedIn URL",  value: linkedInURL,  onChange: setLinkedInURL,  ph: "https://linkedin.com/in/…" },
            { label: "Instagram URL", value: instagramURL, onChange: setInstagramURL, ph: "https://instagram.com/…" },
            { label: "Twitter URL",   value: twitterURL,   onChange: setTwitterURL,   ph: "https://twitter.com/…" },
            { label: "Facebook URL",  value: facebookURL,  onChange: setFacebookURL,  ph: "https://facebook.com/…" },
          ].map(({ label, value, onChange, ph }) => (
            <div key={label} className="space-y-1.5">
              <Label className="text-xs font-poppins-medium font-medium text-zinc-400">{label}</Label>
              <Input value={value} onChange={(e) => onChange(e.target.value)} placeholder={ph} className={inputCls} />
            </div>
          ))}
        </div>

        <div className="mt-6 flex justify-end">
          <Button type="submit" size="lg" disabled={saving}
            className="gap-2 bg-white text-sm font-semibold font-poppins-semibold text-black hover:bg-zinc-100 disabled:opacity-50">
            {saving
              ? <span className="flex items-center gap-2"><Loader2 className="h-4 w-4 animate-spin" /> Saving…</span>
              : <><Save className="h-4 w-4" /> Save Profile</>
            }
          </Button>
        </div>
      </form>

      {/* ── Change Password ───────────────────────────────────────── */}
      <div className="rounded-2xl border border-white/6 bg-white/1.5 p-6">
        <div className="mb-5 flex items-center gap-2">
          <Lock className="h-4 w-4 text-zinc-500" />
          <h3 className="text-sm font-semibold font-poppins-semibold text-zinc-200">Change Password</h3>
        </div>

        <form onSubmit={handlePasswordChange} className="grid grid-cols-1 gap-4 md:grid-cols-3">
          {[
            { label: "Current Password", value: currentPw, onChange: setCurrentPw, key: "current" as const },
            { label: "New Password",     value: newPw,     onChange: setNewPw,     key: "new" as const },
            { label: "Confirm Password", value: confirmPw, onChange: setConfirmPw, key: "confirm" as const },
          ].map(({ label, value, onChange, key }) => (
            <div key={key} className="space-y-1.5">
              <Label className="text-xs font-medium font-poppins-medium font-poppins-medium text-zinc-400">{label}</Label>
              <div className="relative">
                <Input
                  type={showPws[key] ? "text" : "password"}
                  value={value} onChange={(e) => onChange(e.target.value)}
                  placeholder="••••••••"
                  className={`${inputCls} pr-10`} />
                <button type="button" tabIndex={-1}
                  onClick={() => setShowPws((p) => ({ ...p, [key]: !p[key] }))}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-600 hover:text-zinc-300 transition-colors">
                  {showPws[key] ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>
          ))}

          <div className="flex items-end md:col-span-3">
            <Button type="submit" disabled={changingPw} variant="outline" size="lg"
              className="border-white/8 bg-white/4 text-zinc-300 hover:bg-white/8">
              {changingPw
                ? <span className="flex items-center gap-2"><Loader2 className="h-3.5 w-3.5 animate-spin" /> Changing…</span>
                : "Update Password"
              }
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
