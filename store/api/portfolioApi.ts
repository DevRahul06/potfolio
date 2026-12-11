// store/api/portfolioApi.ts
//
// One RTK Query createApi covers ALL data fetching for both
// the public site and the admin dashboard.
//
// Cache strategy:
//   - providesTags on GET endpoints → RTK caches the result
//   - invalidatesTags on mutations  → RTK auto-refetches affected GETs
//   - keepUnusedDataFor: 300        → cache lives 5 min after component unmounts
//
// Result: navigating between pages = instant data from cache.
// After add/edit/delete = targeted refetch of only that resource.

import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";
import type {
  Skill,
  TimelineItem,
  ToolApplication,
  ProjectsResponse,
  ProjectResponse,
  BlogsResponse,
  BlogResponse,
  MessagesResponse,
  SkillsResponse,
  TimelinesResponse,
  ToolsResponse,
  AboutResponse,
  UserResponse,
  LoginPayload,
  UpdatePasswordPayload,
  AddTimelinePayload,
  AnalyticsSummaryResponse,
  AnalyticsTrackPayload,
} from "@/types";

export const portfolioApi = createApi({
  reducerPath: "portfolioApi",

  baseQuery: fetchBaseQuery({
    // Keep browser requests same-origin. next.config.ts proxies this path to
    // the backend so its httpOnly auth cookie is first-party in the browser.
    baseUrl: "/api/v1",
    credentials: "include",
  }),

  // 5 minutes — data stays cached this long after its last subscriber unmounts
  keepUnusedDataFor: 300,

  tagTypes: [
    "User",
    "About",
    "Blog",
    "Message",
    "Project",
    "Skill",
    "Timeline",
    "Tool",
  ],

  endpoints: (builder) => ({
    // ═══════════════════════════════════════════════════════════════════════
    // USER / AUTH
    // ═══════════════════════════════════════════════════════════════════════

    login: builder.mutation<UserResponse, LoginPayload>({
      query: (body) => ({ url: "/user/login", method: "POST", body }),
      invalidatesTags: ["User"],
    }),

    logout: builder.mutation<{ message: string }, void>({
      query: () => ({ url: "/user/logout", method: "GET" }),
      invalidatesTags: ["User"],
    }),

    // Verifies the httpOnly JWT cookie — called once in dashboard layout
    getAuthUser: builder.query<UserResponse, void>({
      query: () => "/user/getuser",
      providesTags: ["User"],
    }),

    // Public endpoint — no auth needed
    getPortfolioUser: builder.query<UserResponse, void>({
      query: () => "/user/me/portfolio",
      providesTags: ["User"],
    }),

    trackPageView: builder.mutation<{ success: boolean; message: string }, AnalyticsTrackPayload>({
      query: (body) => ({ url: "/analytics/track", method: "POST", body }),
    }),

    getAnalyticsSummary: builder.query<AnalyticsSummaryResponse, number>({
      query: (range) => `/analytics/summary?range=${range}`,
    }),

    updateProfile: builder.mutation<UserResponse, FormData>({
      query: (body) => ({ url: "/user/update/profile", method: "PUT", body }),
      invalidatesTags: ["User"],
    }),

    updatePassword: builder.mutation<
      { message: string },
      UpdatePasswordPayload
    >({
      query: (body) => ({ url: "/user/update/password", method: "PUT", body }),
    }),

    forgotPassword: builder.mutation<{ message: string }, { email: string }>({
      query: (body) => ({ url: "/user/password/forgot", method: "POST", body }),
    }),

    resetPassword: builder.mutation<
      { message: string },
      { token: string; body: object }
    >({
      query: ({ token, body }) => ({
        url: `/user/password/reset/${token}`,
        method: "PUT",
        body,
      }),
    }),

    // ═══════════════════════════════════════════════════════════════════════
    // ABOUT
    // ═══════════════════════════════════════════════════════════════════════

    getAbout: builder.query<AboutResponse, void>({
      query: () => "/about/get",
      providesTags: ["About"],
    }),

    createAbout: builder.mutation<AboutResponse, FormData>({
      query: (body) => ({ url: "/about/add", method: "POST", body }),
      invalidatesTags: ["About"],
    }),

    updateAbout: builder.mutation<AboutResponse, FormData>({
      query: (body) => ({ url: "/about/update", method: "PUT", body }),
      invalidatesTags: ["About"],
    }),

    // ═══════════════════════════════════════════════════════════════════════
    // BLOG
    // ═══════════════════════════════════════════════════════════════════════

    getAllBlogs: builder.query<BlogsResponse, void>({
      query: () => "/blog/getall",
      providesTags: (result) =>
        result?.blogs
          ? [
              ...result.blogs.map(({ _id }) => ({
                type: "Blog" as const,
                id: _id,
              })),
              { type: "Blog" as const, id: "LIST" },
            ]
          : [{ type: "Blog" as const, id: "LIST" }],
    }),

    getSingleBlog: builder.query<BlogResponse, string>({
      query: (id) => `/blog/get/${id}`,
      providesTags: (_r, _e, id) => [{ type: "Blog", id }],
    }),

    addBlog: builder.mutation<BlogResponse, FormData>({
      query: (body) => ({ url: "/blog/add", method: "POST", body }),
      invalidatesTags: [{ type: "Blog", id: "LIST" }],
    }),

    updateBlog: builder.mutation<BlogResponse, { id: string; body: FormData }>({
      query: ({ id, body }) => ({
        url: `/blog/update/${id}`,
        method: "PUT",
        body,
      }),
      invalidatesTags: (_r, _e, { id }) => [
        { type: "Blog", id },
        { type: "Blog", id: "LIST" },
      ],
    }),

    deleteBlog: builder.mutation<{ message: string }, string>({
      query: (id) => ({ url: `/blog/delete/${id}`, method: "DELETE" }),
      invalidatesTags: (_r, _e, id) => [
        { type: "Blog", id },
        { type: "Blog", id: "LIST" },
      ],
    }),

    // ═══════════════════════════════════════════════════════════════════════
    // MESSAGE
    // ═══════════════════════════════════════════════════════════════════════

    getAllMessages: builder.query<MessagesResponse, void>({
      query: () => "/message/getAll",
      providesTags: (result) =>
        result?.messages
          ? [
              ...result.messages.map(({ _id }) => ({
                type: "Message" as const,
                id: _id,
              })),
              { type: "Message" as const, id: "LIST" },
            ]
          : [{ type: "Message" as const, id: "LIST" }],
    }),

    deleteMessage: builder.mutation<{ message: string }, string>({
      query: (id) => ({ url: `/message/delete/${id}`, method: "DELETE" }),
      invalidatesTags: (_r, _e, id) => [
        { type: "Message", id },
        { type: "Message", id: "LIST" },
      ],
    }),

    // ═══════════════════════════════════════════════════════════════════════
    // PROJECT
    // ═══════════════════════════════════════════════════════════════════════

    getAllProjects: builder.query<ProjectsResponse, void>({
      query: () => "/project/getall",
      providesTags: (result) =>
        result?.projects
          ? [
              ...result.projects.map(({ _id }) => ({
                type: "Project" as const,
                id: _id,
              })),
              { type: "Project" as const, id: "LIST" },
            ]
          : [{ type: "Project" as const, id: "LIST" }],
    }),

    getSingleProject: builder.query<ProjectResponse, string>({
      query: (id) => `/project/get/${id}`,
      providesTags: (_r, _e, id) => [{ type: "Project", id }],
    }),

    addProject: builder.mutation<ProjectResponse, FormData>({
      query: (body) => ({ url: "/project/add", method: "POST", body }),
      invalidatesTags: [{ type: "Project", id: "LIST" }],
    }),

    updateProject: builder.mutation<
      ProjectResponse,
      { id: string; body: FormData }
    >({
      query: ({ id, body }) => ({
        url: `/project/update/${id}`,
        method: "PUT",
        body,
      }),
      invalidatesTags: (_r, _e, { id }) => [
        { type: "Project", id },
        { type: "Project", id: "LIST" },
      ],
    }),

    deleteProject: builder.mutation<{ message: string }, string>({
      query: (id) => ({ url: `/project/delete/${id}`, method: "DELETE" }),
      invalidatesTags: (_r, _e, id) => [
        { type: "Project", id },
        { type: "Project", id: "LIST" },
      ],
    }),

    // ═══════════════════════════════════════════════════════════════════════
    // SKILLS
    // ═══════════════════════════════════════════════════════════════════════

    getAllSkills: builder.query<SkillsResponse, void>({
      query: () => "/skills/getall",
      providesTags: (result) =>
        result?.skills
          ? [
              ...result.skills.map(({ _id }) => ({
                type: "Skill" as const,
                id: _id,
              })),
              { type: "Skill" as const, id: "LIST" },
            ]
          : [{ type: "Skill" as const, id: "LIST" }],
    }),

    addSkill: builder.mutation<{ skill: Skill }, FormData>({
      query: (body) => ({ url: "/skills/add", method: "POST", body }),
      invalidatesTags: [{ type: "Skill", id: "LIST" }],
    }),

    updateSkill: builder.mutation<
      { skill: Skill },
      { id: string; body: FormData }
    >({
      query: ({ id, body }) => ({
        url: `/skills/update/${id}`,
        method: "PUT",
        body,
      }),
      invalidatesTags: (_r, _e, { id }) => [{ type: "Skill", id }],
    }),

    deleteSkill: builder.mutation<{ message: string }, string>({
      query: (id) => ({ url: `/skills/delete/${id}`, method: "DELETE" }),
      invalidatesTags: (_r, _e, id) => [
        { type: "Skill", id },
        { type: "Skill", id: "LIST" },
      ],
    }),

    // ═══════════════════════════════════════════════════════════════════════
    // TIMELINE
    // ═══════════════════════════════════════════════════════════════════════
    getAllTimelines: builder.query<TimelinesResponse, void>({
      query: () => "/timeline/getAll",
      providesTags: (result) =>
        result?.timelines
          ? [
              ...result.timelines.map(({ _id }) => ({
                type: "Timeline" as const,
                id: _id,
              })),
              { type: "Timeline" as const, id: "LIST" },
            ]
          : [{ type: "Timeline" as const, id: "LIST" }],
    }),

    addTimeline: builder.mutation<
      { timeline: TimelineItem },
      AddTimelinePayload
    >({
      query: (body) => ({
        url: "/timeline/add",
        method: "POST",
        // Controller reads: const { title, description, from, to } = req.body
        // So body must be FLAT — from/to at top level, NOT inside a timeline key.
        headers: { "Content-Type": "application/json" },
        body,
      }),
      invalidatesTags: [{ type: "Timeline", id: "LIST" }],
    }),

    deleteTimeline: builder.mutation<{ message: string }, string>({
      query: (id) => ({ url: `/timeline/delete/${id}`, method: "DELETE" }),
      invalidatesTags: (_r, _e, id) => [
        { type: "Timeline", id },
        { type: "Timeline", id: "LIST" },
      ],
    }),

    // ═══════════════════════════════════════════════════════════════════════
    // TOOLS & APPLICATIONS
    // ═══════════════════════════════════════════════════════════════════════

    getAllTools: builder.query<ToolsResponse, void>({
      query: () => "/toolapplication/getAll",
      transformResponse: (response: ToolsResponse) => ({
        // The backend currently responds with `toolapplication` (singular).
        // Normalize both spellings so existing API versions remain compatible.
        toolsApplications:
          response.toolsApplications ?? response.toolapplication ?? [],
      }),
      providesTags: (result) =>
        result?.toolsApplications
          ? [
              ...result.toolsApplications.map(({ _id }) => ({
                type: "Tool" as const,
                id: _id,
              })),
              { type: "Tool" as const, id: "LIST" },
            ]
          : [{ type: "Tool" as const, id: "LIST" }],
    }),

    addTool: builder.mutation<{ toolApplication: ToolApplication }, FormData>({
      query: (body) => ({ url: "/toolapplication/add", method: "POST", body }),
      invalidatesTags: [{ type: "Tool", id: "LIST" }],
    }),

    deleteTool: builder.mutation<{ message: string }, string>({
      query: (id) => ({
        url: `/toolapplication/delete/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: (_r, _e, id) => [
        { type: "Tool", id },
        { type: "Tool", id: "LIST" },
      ],
    }),
  }),
});

// ─── Auto-generated hooks ─────────────────────────────────────────────────
// Import these directly in your components — no dispatch, no selectors needed.
export const {
  useLoginMutation,
  useLogoutMutation,
  useGetAuthUserQuery,
  useGetPortfolioUserQuery,
  useTrackPageViewMutation,
  useGetAnalyticsSummaryQuery,
  useUpdateProfileMutation,
  useUpdatePasswordMutation,
  useForgotPasswordMutation,
  useResetPasswordMutation,

  useGetAboutQuery,
  useCreateAboutMutation,
  useUpdateAboutMutation,

  useGetAllBlogsQuery,
  useGetSingleBlogQuery,
  useAddBlogMutation,
  useUpdateBlogMutation,
  useDeleteBlogMutation,

  useGetAllMessagesQuery,
  useDeleteMessageMutation,

  useGetAllProjectsQuery,
  useGetSingleProjectQuery,
  useAddProjectMutation,
  useUpdateProjectMutation,
  useDeleteProjectMutation,

  useGetAllSkillsQuery,
  useAddSkillMutation,
  useUpdateSkillMutation,
  useDeleteSkillMutation,

  useGetAllTimelinesQuery,
  useAddTimelineMutation,
  useDeleteTimelineMutation,

  useGetAllToolsQuery,
  useAddToolMutation,
  useDeleteToolMutation,
} = portfolioApi;
