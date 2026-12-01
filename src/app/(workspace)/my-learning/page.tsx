"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { BookOpen, Clock3, CheckCircle2 } from "lucide-react";
import { PageHeading, CourseCard, EmptyState } from "@/components/ui";
import { apiRequest, DashboardSummary, TrackSummary } from "@/lib/api";

export default function MyLearning() {
  const [tracks, setTracks] = useState<TrackSummary[]>([]);
  const [summary, setSummary] = useState<DashboardSummary | null>(null);

  useEffect(() => {
    apiRequest<TrackSummary[]>("/tracks").then(setTracks).catch(() => {});
    apiRequest<DashboardSummary>("/dashboard/summary").then(setSummary).catch(() => {});
  }, []);

  const inProgress = tracks.filter((t) => t.progress_pct > 0);
  const available = tracks.filter((t) => t.progress_pct === 0);

  return (
    <div>
      <PageHeading
        eyebrow="YOUR LEARNING SPACE"
        title="My learning"
        description="Track your hands-on Bytes, DSA problem solving, and saved branch tracks."
        action={<Link href="/discover" className="btn btn-primary">Discover tracks</Link>}
      />
      <div className="metric-row">
        <div className="metric-card"><BookOpen /><b>{inProgress.length}</b><span>Tracks started</span></div>
        <div className="metric-card"><Clock3 /><b>{summary?.weekly_minutes ?? 0}m</b><span>Learning this week</span></div>
        <div className="metric-card"><CheckCircle2 /><b>{summary?.lessons_completed ?? 0}</b><span>Bytes completed</span></div>
      </div>

      <div className="catalog-heading"><div><h2>In progress</h2><p>Pick up where you left off</p></div></div>
      {inProgress.length ? (
        <div className="course-grid three">{inProgress.map((t) => <CourseCard key={t.id} track={t} />)}</div>
      ) : (
        <EmptyState title="No active Bytes yet" description="Start any free track below to begin building proof of work." />
      )}

      <div className="catalog-heading"><div><h2>Recommended next tracks</h2><p>Free and branch-aligned tracks ready to start</p></div></div>
      <div className="course-grid three">{available.slice(0, 6).map((t) => <CourseCard key={t.id} track={t} />)}</div>
    </div>
  );
}
