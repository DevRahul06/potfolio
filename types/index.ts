// types/index.ts

// ─── Shared ────────────────────────────────────────────────────────────────
export interface CloudinaryAsset {
  public_id: string;
  url: string;
}

// ─── User / Profile ────────────────────────────────────────────────────────
export interface User {
  _id: string;
  fullName: string;
  post: string;
  email: string;
  phone: string;
  aboutMe: string;
  description: string;
  avatar: CloudinaryAsset;
  resume: CloudinaryAsset;
  portfolioURL?: string;
  instagramURL?: string;
  twitterURL?: string;
  linkedInURL?: string;
  facebookURL?: string;
}

// ─── About ─────────────────────────────────────────────────────────────────
export interface About {
  _id: string;
  title: string;
  text1: string;
  text2?: string;
  image1: CloudinaryAsset;
  image2?: Partial<CloudinaryAsset>;
}

// ─── Blog ──────────────────────────────────────────────────────────────────
export interface Blog {
  _id: string;
  title: string;
  description: string;
  tag: string;
  author: string;
  Postdate: string;
  blogImage: CloudinaryAsset;
}

// ─── Message ───────────────────────────────────────────────────────────────
export interface Message {
  _id: string;
  senderName: string;
  subject: string;
  message: string;
  createdAt: string;
}

// ─── Project ───────────────────────────────────────────────────────────────
export interface Project {
  _id: string;
  title: string;
  description: string;
  GitLink?: string;
  liveLink?: string;
  images: CloudinaryAsset;
  techStack: string[];
  postDate: string;
  createdAt: string;
  updatedAt: string;
}

// ─── Skill ─────────────────────────────────────────────────────────────────
export interface Skill {
  _id: string;
  title: string;
  text: string;
  proficiency: string;
  svg: CloudinaryAsset;
}

// ─── Timeline ──────────────────────────────────────────────────────────────
export interface TimelineItem {
  _id: string;
  title: string;
  description: string;
  timeline: {
    from: string;
    to?: string;
  };
}

// ─── Tool / Application ────────────────────────────────────────────────────
export interface ToolApplication {
  _id: string;
  name: string;
  svg: CloudinaryAsset;
}

// ─── API Response shapes (normalize backend responses) ─────────────────────
export interface ProjectsResponse  { projects: Project[] }
export interface ProjectResponse   { project: Project }
export interface BlogsResponse     { blogs: Blog[] }
export interface BlogResponse      { blog: Blog }
export interface MessagesResponse  { messages: Message[] }
export interface SkillsResponse    { skills: Skill[] }
export interface TimelinesResponse { timelines: TimelineItem[] }
export interface ToolsResponse {
  toolsApplications?: ToolApplication[];
  toolapplication?: ToolApplication[];
}
export interface AboutResponse     { about: About }
export interface UserResponse      { user: User; message?: string }

export interface AnalyticsTrackPayload {
  path: string;
  visitorId?: string;
  referrer?: string;
}

export interface AnalyticsDailyPoint {
  date: string;
  pageViews: number;
  visitors: number;
}

export interface AnalyticsPopularPage {
  path: string;
  pageViews: number;
  visitors: number;
}

export interface AnalyticsReferrer {
  host: string;
  pageViews: number;
}

export interface AnalyticsSummaryResponse {
  success: boolean;
  range: number;
  startDate: string;
  endDate: string;
  totalPageViews: number;
  uniqueVisitors: number;
  daily: AnalyticsDailyPoint[];
  popularPages: AnalyticsPopularPage[];
  referrers: AnalyticsReferrer[];
}

// ─── Auth ──────────────────────────────────────────────────────────────────
export interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  loading: boolean;
  error: string | null;
}

export interface LoginPayload {
  email: string;
  password: string;
}

export interface UpdatePasswordPayload {
  currentPassword: string;
  newPassword: string;
  confirmNewPassword: string;
}

// Matches exactly what timelineSchema.js expects:
//   title, description, timeline: { from: Date, to?: String }
export interface AddTimelinePayload {
  title: string;
  description: string;
  from: string;   // ISO date string e.g. "2020-07-01"
  to?: string;    // optional — omit for "Present"
}
