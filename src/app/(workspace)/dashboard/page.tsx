"use client";
import Link from "next/link";
import { ArrowRight, Sparkles, Flame, Target, Clock3, ChevronRight, CalendarDays } from "lucide-react";
import { PageHeading, CourseCard, ContinueCard, ProgressBar } from "@/components/ui";
import { useEffect, useState } from "react";
import { apiRequest, DashboardSummary, getStoredUser } from "@/lib/api";

export default function Dashboard() {
  const [firstName, setFirstName] = useState("Learner");
  const [summary, setSummary] = useState<DashboardSummary | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    setFirstName(getStoredUser()?.full_name?.split(" ")[0] || "Learner");
    apiRequest<DashboardSummary>("/dashboard/summary")
      .then(setSummary)
      .catch((err) => setError(err instanceof Error ? err.message : "Could not load dashboard."));
  }, []);

  const bars = summary?.weekly_bars || [
    { day: "M", minutes: 0, pct: 10 },
    { day: "T", minutes: 0, pct: 10 },
    { day: "W", minutes: 0, pct: 10 },
    { day: "T", minutes: 0, pct: 10 },
    { day: "F", minutes: 0, pct: 10 },
    { day: "S", minutes: 0, pct: 10 },
    { day: "S", minutes: 0, pct: 10 },
  ];

  return (
    <div className="dashboard-page">
      <PageHeading
        eyebrow={`${(summary?.branch || "YOUR BRANCH").toUpperCase()} · ${(summary?.plan || "FREE").toUpperCase()} TIER`}
        title={<>Welcome, {firstName} <span className="wave">✦</span></>}
        description="Build real skills with hands-on Bytes, trending DSA sprints, and your personal AI tutor."
        action={<Link className="btn btn-soft" href="/roadmaps"><Target size={16} /> View my roadmap</Link>}
      />
      {error && <div className="form-error">{error}</div>}
      <div className="dashboard-grid">
        <div className="dashboard-main">
          <ContinueCard lesson={summary?.continue_lesson} branch={summary?.branch} />

          <div className="section-row">
            <div>
              <h2>Recommended for {summary?.branch || "your branch"}</h2>
              <p>Prioritized for your {summary?.budget_preference || "free"} budget preference</p>
            </div>
            <Link href="/discover">Explore all <ArrowRight size={15} /></Link>
          </div>
          <div className="course-grid two">
            {(summary?.recommended_tracks || []).slice(0, 2).map((t) => (
              <CourseCard key={t.id} track={t} />
            ))}
          </div>

          <div className="section-row">
            <div>
              <h2>Today&apos;s personalized plan</h2>
              <p>Sized to fit your daily learning time</p>
            </div>
            <Link href="/practice">Open DSA studio <ArrowRight size={15} /></Link>
          </div>
          <div className="today-card">
            <div className="today-date">
              <CalendarDays size={18} />
              <b>Action items</b>
              <span>{summary?.lessons_completed || 0} bytes · {summary?.dsa_solved || 0} DSA solved</span>
            </div>
            {(summary?.today_plan || []).map((item, idx) => (
              <div className="plan-item" key={item.id}>
                <span className="plan-number">{idx + 1}</span>
                <div>
                  <b>{item.title}</b>
                  <small>{item.subtitle}</small>
                </div>
                <Link href={item.href} className="text-link">Start <ChevronRight size={14} /></Link>
              </div>
            ))}
          </div>
        </div>

        <aside className="dashboard-aside">
          <div className="streak-card">
            <div className="streak-top"><span className="streak-icon"><Flame size={19} /></span><span>YOUR STREAK</span></div>
            <div className="streak-number">{summary?.streak_days ?? 0} <small>days</small></div>
            <p>Show up for 15+ minutes daily to build momentum.</p>
            <div className="streak-days">
              {bars.map((b, i) => (
                <span key={i} className={b.minutes > 0 ? "streak-active" : ""}>
                  {b.minutes > 0 ? "✓" : b.day}
                </span>
              ))}
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-heading"><span>WEEKLY LEARNING</span><Clock3 size={16} /></div>
            <div className="stat-value">
              {summary?.weekly_minutes ?? 0}m <small>logged this week</small>
            </div>
            <div className="bar-chart">
              {bars.map((d, i) => (
                <div key={i} className="bar-col">
                  <i style={{ height: `${d.pct}%` }} title={`${d.minutes} min`} />
                  <small>{d.day}</small>
                </div>
              ))}
            </div>
          </div>

          <div className="mastery-card">
            <div className="stat-heading"><span>SKILL SNAPSHOT</span><Target size={16} /></div>
            <h3>Adaptive mastery</h3>
            <p>Weak areas automatically feed into your next practice picks.</p>
            {(summary?.skills || []).slice(0, 3).map((x) => (
              <div className="mastery-row" key={x.skill_name}>
                <div>
                  <span>{x.skill_name}{x.weak_flag ? " · Focus" : ""}</span>
                  <b>{x.mastery_pct}%</b>
                </div>
                <ProgressBar value={x.mastery_pct} color={x.weak_flag ? "orange" : "blue"} />
              </div>
            ))}
            <Link href="/progress" className="text-link">See all skills <ArrowRight size={14} /></Link>
          </div>

          <div className="ai-prompt-card">
            <div className="ai-prompt-icon"><Sparkles size={18} /></div>
            <div>
              <b>Stuck on a concept or bug?</b>
              <p>Ask your AI tutor in English, Hindi, or Hinglish.</p>
              <Link href="/ai-tutor">Ask Learnova AI <ArrowRight size={14} /></Link>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
