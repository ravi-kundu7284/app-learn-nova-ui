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
