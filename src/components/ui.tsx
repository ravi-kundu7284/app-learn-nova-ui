import { ArrowRight, Clock3, BookOpen, Play, Sparkles } from "lucide-react";
import Link from "next/link";
import { TrackSummary } from "@/lib/api";

export function PageHeading({
  eyebrow,
  title,
  description,
  action,
}: {
  eyebrow?: string;
  title: React.ReactNode;
  description?: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="page-heading">
      <div>
        {eyebrow && <div className="eyebrow">{eyebrow}</div>}
        <h1>{title}</h1>
        {description && <p>{description}</p>}
      </div>
      {action && <div>{action}</div>}
    </div>
  );
}

export function ProgressBar({ value, color = "blue" }: { value: number; color?: string }) {
  return (
    <div className="progress-track">
      <i className={color} style={{ width: `${Math.min(100, Math.max(0, value))}%` }} />
    </div>
  );
}

export function CourseCard({ track, compact = false }: { track: TrackSummary; compact?: boolean }) {
  const targetHref = track.next_lesson_slug ? `/learn/${track.next_lesson_slug}` : "/discover";
  return (
    <article className={`course-card ${compact ? "compact" : ""}`}>
      <div className={`course-art ${track.color}`}>
        <span className="course-symbol">{track.icon}</span>
        <span className="course-art-label">
          {track.branch} · {track.access_tier === "free" ? "FREE ₹0" : "AFFORDABLE"}
        </span>
        <span className="art-decoration">✳</span>
      </div>
      <div className="course-info">
        <div className="course-meta">
          <span>{track.level}</span>
          <span><Clock3 size={13} />{track.estimated_hours}h</span>
        </div>
        <h3>{track.title}</h3>
        <p>{track.description}</p>
        {track.progress_pct > 0 ? (
          <>
            <div className="course-progress-label">
              <span>{track.progress_pct}% complete</span>
              <Link href={targetHref} className="text-link">Resume <ArrowRight size={13} /></Link>
            </div>
            <ProgressBar value={track.progress_pct} />
          </>
        ) : (
          <div className="course-bottom">
            <span><BookOpen size={14} />{track.lessons_count} hands-on bytes</span>
            <Link href={targetHref}>Start Byte <ArrowRight size={14} /></Link>
          </div>
        )}
      </div>
    </article>
  );
}

export function EmptyState({ title, description }: { title: string; description: string }) {
  return (
    <div className="empty-state">
      <div><Sparkles size={23} /></div>
      <h3>{title}</h3>
      <p>{description}</p>
    </div>
  );
}

export function ContinueCard({
  lesson,
  branch,
}: {
  lesson?: { slug: string; title: string; track_title: string; estimated_minutes: number; progress_pct: number } | null;
  branch?: string;
}) {
  const href = lesson?.slug ? `/learn/${lesson.slug}` : "/practice";
  return (
    <div className="continue-card">
      <div className="continue-copy">
        <span className="eyebrow">CRIO-STYLE HANDS-ON BYTE · {(branch || "PERSONALIZED").toUpperCase()}</span>
        <h3>{lesson ? lesson.track_title : "Start your first Byte"}</h3>
        <p>Next up: {lesson ? lesson.title : "Pick a hands-on module or trending DSA problem"}</p>
        <div className="continue-meta">
          <span><Clock3 size={14} /> {lesson?.estimated_minutes || 15} min</span>
          <span>{lesson?.progress_pct ?? 0}% roadmap complete</span>
        </div>
        <Link href={href} className="btn btn-primary">
          Continue building <Play size={14} fill="currentColor" />
        </Link>
      </div>
      <div className="continue-art">
        <div className="orbit orbit-a" />
        <div className="orbit orbit-b" />
        <div className="code-tile"><span>01</span><b>{"{ }"}</b><small>BUILD</small></div>
        <div className="floating-code">
          def learn_by_doing():<br />
          &nbsp;&nbsp;return &quot;proof_of_work&quot;
        </div>
      </div>
    </div>
  );
}
