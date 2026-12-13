const API_BASE = (process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:8000/api/v1").replace(/\/$/, "");

export type ApiUser = {
  id: string;
  email: string;
  full_name: string;
  role: string;
  status: string;
  is_email_verified: boolean;
};

export type TokenResponse = {
  access_token: string;
  token_type: string;
  expires_in: number;
  user: ApiUser;
};

export type LearnerBundle = {
  profile: {
    user_id: string;
    education_level: string | null;
    degree: string | null;
    field_of_study: string | null;
    branch: string | null;
    semester: number | null;
    institution: string | null;
    experience_level: string | null;
    primary_goal: string | null;
    career_goal: string | null;
    interests: string[];
    onboarding_completed_at: string | null;
    created_at: string;
    updated_at: string;
  };
  preferences: {
    user_id: string;
    preferred_language: string;
    explanation_style: string;
    daily_study_minutes: number;
    budget_preference: string;
    content_formats: string[];
    updated_at: string;
  };
};

export type AIQuota = {
  plan: string;
  tutor_turns_used: number;
  tutor_turns_limit: number;
  generations_used: number;
  generations_limit: number;
};

export type TrackSummary = {
  id: string;
  slug: string;
  title: string;
  branch: string;
  category: string;
  level: string;
  access_tier: "free" | "affordable";
  estimated_hours: number;
  icon: string;
  color: string;
  description: string;
  outcome: string;
  lessons_count: number;
  progress_pct: number;
  next_lesson_slug: string | null;
};

export type LessonSummary = {
  id: string;
  slug: string;
  order_index: number;
  lesson_type: string;
  title: string;
  summary: string;
  estimated_minutes: number;
  status: string;
  completed_tasks: string[];
};

export type LessonDetail = {
  id: string;
  slug: string;
  track_slug: string;
  track_title: string;
  branch: string;
  lesson_type: string;
  title: string;
  summary: string;
  content_md: string;
  tasks: { id: string; title: string; hint?: string }[];
  starter_code: string;
  estimated_minutes: number;
  status: string;
  completed_tasks: string[];
  submission_notes: string;
  siblings: LessonSummary[];
};

export type DSAProblemSummary = {
  id: string;
  slug: string;
  title: string;
  pattern: string;
  difficulty: "easy" | "medium" | "hard";
  trend_score: number;
  trend_tags: string[];
  branch_tags: string[];
  expected_time_complexity: string;
  solved: boolean;
};

export type DSAProblemDetail = DSAProblemSummary & {
  statement_md: string;
  constraints_md: string;
  examples: { input: string; output: string; explanation?: string }[];
  edge_cases: string[];
  hints_count: number;
  function_name: string;
  starter_code: Record<string, string>;
  expected_space_complexity: string;
  source: string;
};

export type DSACodeRunResponse = {
  verdict: string;
  passed_tests: number;
  total_tests: number;
  runtime_ms: number;
  feedback: string;
  cases: {
    index: number;
    passed: boolean;
    input_preview: string;
    expected_preview: string;
    actual_preview: string;
    error: string;
  }[];
};

export type RoadmapMilestone = {
  id: string;
  order_index: number;
  title: string;
  description: string;
  track_slug: string | null;
  lesson_slug: string | null;
  status: "locked" | "active" | "completed";
  progress_pct: number;
};

export type Roadmap = {
  id: string;
  title: string;
  branch: string;
  target_role: string;
  daily_minutes: number;
  estimated_weeks: number;
  overall_progress_pct: number;
  milestones: RoadmapMilestone[];
};

export type SkillMasteryItem = {
  skill_name: string;
  branch: string;
  mastery_pct: number;
  weak_flag: boolean;
};

export type DashboardSummary = {
  branch: string;
  plan: string;
  budget_preference: string;
  streak_days: number;
  weekly_minutes: number;
  lessons_completed: number;
  dsa_solved: number;
  continue_lesson: {
    slug: string;
    title: string;
    track_title: string;
    estimated_minutes: number;
    progress_pct: number;
  } | null;
  recommended_tracks: TrackSummary[];
  today_plan: {
    id: string;
    title: string;
    subtitle: string;
    status: string;
    href: string;
  }[];
  weekly_bars: { day: string; minutes: number; pct: number }[];
  skills: SkillMasteryItem[];
};

export type PlanResponse = {
  plan: "free" | "plus" | "scholarship";
  status: string;
  scholarship_note: string | null;
};

export type ContentDraft = {
  id: string;
  content_type: string;
  branch: string;
  topic: string;
  difficulty: string;
  payload_json: Record<string, unknown>;
  validation_status: string;
  validation_log: string;
  review_status: string;
  created_at: string;
};

export type AdminOverview = {
  total_learners: number;
  published_tracks: number;
  published_dsa_problems: number;
  drafts_pending_review: number;
  ai_turns_today: number;
};

export type AdminAIConfig = {
  provider: "openai" | "openrouter" | "groq" | "custom" | string;
  base_url: string;
  model: string;
  is_active: boolean;
  configured: boolean;
  source: "admin_db" | "env" | "unconfigured";
  masked_api_key: string;
  has_db_key: boolean;
  updated_at: string | null;
};

export type AdminAIConfigTestResponse = {
  ok: boolean;
  provider: string;
  model: string;
  latency_ms: number;
  reply_preview: string;
  prompt_tokens: number;
  completion_tokens: number;
  total_tokens: number;
};

export type AIOperationUsageItem = {
  operation: string;
  requests_count: number;
  total_tokens: number;
  estimated_cost_usd: number;
  estimated_cost_inr: number;
};

export type AdminUserAIUsageItem = {
  user_id: string;
  email: string;
  full_name: string;
  role: string;
  plan: string;
  requests_count: number;
  tutor_turns: number;
  generations_count: number;
  prompt_tokens: number;
  completion_tokens: number;
  total_tokens: number;
  estimated_cost_usd: number;
  estimated_cost_inr: number;
  last_active_at: string | null;
};

export type AdminAIUsageReport = {
  days: number;
  total_users: number;
  active_ai_users: number;
  total_requests: number;
  prompt_tokens: number;
  completion_tokens: number;
  total_tokens: number;
  total_cost_usd: number;
  total_cost_inr: number;
  by_operation: AIOperationUsageItem[];
  users: AdminUserAIUsageItem[];
};

export type UserAIUsageSummary = {
  days: number;
  quota: AIQuota;
  total_requests: number;
  period_tutor_turns: number;
  period_generations: number;
  prompt_tokens: number;
  completion_tokens: number;
  total_tokens: number;
  estimated_cost_usd: number;
  estimated_cost_inr: number;
  by_operation: AIOperationUsageItem[];
};

export type VideoTeacherProfile = {
  id: string;
  name: string;
  slug: string;
  persona_description: string;
  provider: string;
  external_avatar_id: string;
  thumbnail_url: string;
  supported_languages: string[];
  is_active: boolean;
  created_at: string;
};

export type VideoVoiceProfile = {
  id: string;
  name: string;
  language: string;
  provider: string;
  external_voice_id: string;
  locale: string;
  speaking_rate: string;
  pitch: string;
  is_active: boolean;
  created_at: string;
};

export type VideoCatalogOptions = {
  tracks: { id: string; slug: string; title: string; branch: string }[];
  modules: { id: string; track_id: string; title: string }[];
  lessons: { id: string; slug: string; module_id: string; title: string; summary: string }[];
  teachers: VideoTeacherProfile[];
  voices: VideoVoiceProfile[];
};

export type VideoScript = {
  id: string;
  project_id: string;
  version: number;
  sections_json: Record<string, string>;
  full_narration_text: string;
  word_count: number;
  estimated_duration_seconds: number;
  status: string;
  created_at: string;
  updated_at: string;
};

export type VideoLanguageVersion = {
  id: string;
  project_id: string;
  script_id: string;
  language: string;
  sections_json: Record<string, string>;
  translated_narration_text: string;
  subtitle_srt: string;
  subtitle_vtt: string;
  approval_status: string;
  updated_at: string;
};

export type VideoAsset = {
  id: string;
  project_id: string;
  language: string | null;
  asset_type: string;
  title: string;
  section_key: string;
  s3_key: string;
  duration_seconds: number;
  created_at: string;
};

export type VideoJob = {
  id: string;
  project_id: string;
  job_type: string;
  language: string | null;
  status: string;
  progress_pct: number;
  retry_count: number;
  max_retries: number;
  result_json: Record<string, unknown>;
  logs_text: string;
  error_message: string;
  started_at: string | null;
  finished_at: string | null;
  created_at: string;
};

export type VideoOutput = {
  id: string;
  project_id: string;
  lesson_id: string;
  version: number;
  language: string;
  resolution: string;
  duration_seconds: number;
  video_s3_key: string;
  thumbnail_s3_key: string;
  subtitle_vtt_s3_key: string;
  chapters_json: { section_key: string; title: string; start_seconds: number; duration_seconds: number }[];
  qc_report_json: { passed?: boolean; audio_video_sync?: boolean; subtitles_valid?: boolean; missing_media?: boolean; duration_ok?: boolean; errors?: string[] };
  is_published: boolean;
  published_at: string | null;
  playback_url?: string | null;
  thumbnail_url?: string | null;
  subtitle_url?: string | null;
};

export type VideoReview = {
  id: string;
  project_id: string;
  version: number;
  reviewer_id: string;
  decision: string;
  notes: string;
  created_at: string;
};

export type VideoProjectSummary = {
  id: string;
  lesson_id: string;
  track_id: string | null;
  module_id: string | null;
  branch: string;
  topic: string;
  target_duration_minutes: number;
  target_languages: string[];
  teacher_profile_id: string | null;
  voice_profile_id: string | null;
  production_plan_json: Record<string, unknown>;
  status: string;
  current_version: number;
  estimated_cost_inr: number;
  actual_cost_inr: number;
  created_at: string;
  updated_at: string;
};

export type VideoProjectDetail = VideoProjectSummary & {
  scripts: VideoScript[];
  language_versions: VideoLanguageVersion[];
  assets: VideoAsset[];
  jobs: VideoJob[];
  outputs: VideoOutput[];
  reviews: VideoReview[];
};

export type ProviderStatusItem = {
  category: string;
  provider: string;
  configured: boolean;
  commercial_ready: boolean;
  pricing_summary: string;
  free_tier: string;
  supported_languages: string[];
  notes: string;
};

export type VideoUsageSummary = {
  monthly_budget_inr: number;
  total_spent_inr: number;
  remaining_budget_inr: number;
  total_projects: number;
  published_videos: number;
  by_provider: { provider: string; units_consumed: number; cost_usd: number; cost_inr: number }[];
};

export type LessonVideosResponse = {
  lesson_id: string;
  lesson_slug: string;
  lesson_title: string;
  outputs: {
    id: string;
    language: string;
    resolution: string;
    duration_seconds: number;
    video_url: string;
    thumbnail_url: string;
    subtitle_vtt: string;
    chapters: { section_key: string; title: string; start_seconds: number; duration_seconds: number }[];
    version: number;
  }[];
  last_language: string;
  last_position_seconds: number;
  completed: boolean;
};

const TOKEN_KEY = "learnova_access_token";
const USER_KEY = "learnova_user";

export function saveSession(data: TokenResponse) {
  localStorage.setItem(TOKEN_KEY, data.access_token);
  localStorage.setItem(USER_KEY, JSON.stringify(data.user));
}

export function saveStoredUser(user: ApiUser) {
  localStorage.setItem(USER_KEY, JSON.stringify(user));
}

export function clearSession() {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(USER_KEY);
}

export function getToken() {
  return typeof window === "undefined" ? null : localStorage.getItem(TOKEN_KEY);
}

export function getStoredUser(): ApiUser | null {
  if (typeof window === "undefined") return null;
  try {
    const value = localStorage.getItem(USER_KEY);
    return value ? (JSON.parse(value) as ApiUser) : null;
  } catch {
    return null;
  }
}

export async function apiRequest<T>(path: string, options: RequestInit = {}, authenticated = true): Promise<T> {
  const token = getToken();
  const headers = new Headers(options.headers);
  if (options.body && !(options.body instanceof FormData) && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }
  if (authenticated && token) headers.set("Authorization", `Bearer ${token}`);

  let response: Response;
  try {
    response = await fetch(`${API_BASE}${path}`, { ...options, headers, cache: "no-store" });
  } catch {
    throw new Error("Cannot connect to Learnova API. Check that the backend is running.");
  }

  if (response.status === 204) return undefined as T;
  const body = await response.json().catch(() => null);
  if (!response.ok) {
    const detail = body?.detail;
    const message =
      typeof detail === "string"
        ? detail
        : Array.isArray(detail)
          ? detail.map((item: { msg?: string }) => item.msg || "Invalid input").join(", ")
          : `Request failed (${response.status})`;
    if (response.status === 401 && authenticated) clearSession();
    throw new Error(message);
  }
  return body as T;
}

export function resolveApiMediaUrl(rawUrl: string | null | undefined): string {
  if (!rawUrl) return "";
  if (rawUrl.startsWith("http://") || rawUrl.startsWith("https://")) return rawUrl;
  const origin = API_BASE.replace(/\/api\/v1$/, "");
  return rawUrl.startsWith("/") ? `${origin}${rawUrl}` : `${API_BASE}/${rawUrl}`;
}

export type StudioIntegrationStatus = {
  studio_api_base_url: string;
  studio_ui_base_url: string;
  s2s_configured: boolean;
  webhook_configured: boolean;
  linked_lessons_count: number;
};

export type StudioLessonLinkItem = {
  id: string;
  lesson_id: string;
  lesson_slug: string;
  lesson_title: string;
  track_id: string | null;
  module_id: string | null;
  studio_tenant_id: string;
  studio_project_id: string;
  studio_project_title: string;
  active_release_id: string;
  active_release_tag: string;
  sync_status: string;
  studio_project_url: string;
  releases: Array<{
    id: string;
    studio_release_id: string;
    version_number: number;
    release_tag: string;
    language: string;
    duration_seconds: number;
    resolution: string;
    is_published: boolean;
    is_current: boolean;
    manifest_sha256: string;
  }>;
};
