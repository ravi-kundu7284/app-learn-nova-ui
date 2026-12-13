"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { Film, Plus, CheckCircle2, Clock3, IndianRupee, ArrowRight } from "lucide-react";
import { PageHeading, ProgressBar } from "@/components/ui";
import { VideoStudioNav } from "@/components/video-studio-nav";
import { apiRequest, VideoProjectSummary, VideoUsageSummary } from "@/lib/api";

export default function VideoStudioOverview() {
  const [projects, setProjects] = useState<VideoProjectSummary[]>([]);
  const [usage, setUsage] = useState<VideoUsageSummary | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    apiRequest<VideoProjectSummary[]>("/videos/projects")
      .then(setProjects)
      .catch((err) => setError(err instanceof Error ? err.message : "Admin access required."));
    apiRequest<VideoUsageSummary>("/videos/usage").then(setUsage).catch(() => {});
  }, []);

  const publishedCount = projects.filter((p) => p.status === "published").length;
  const reviewCount = projects.filter((p) => p.status === "review_pending" || p.status === "approved").length;
  const budgetPct = usage
    ? Math.min(100, Math.round((usage.total_spent_inr / Math.max(1, usage.monthly_budget_inr)) * 100))
    : 0;

  return (
    <div>
      <PageHeading
        eyebrow="AI EDUCATIONAL VIDEO PRODUCTION STUDIO"
        title="Video Studio Overview"
        description="Produce 15–30 min multi-language lessons (English, Hindi, Hinglish) with cost-controlled AI teachers and FFmpeg."
        action={
          <Link href="/admin/video-studio/create" className="btn btn-primary">
            <Plus size={16} /> New video lesson
          </Link>
        }
      />
      <VideoStudioNav />
      {error && <div className="form-error">{error}</div>}

      <div className="metric-row four">
        <div className="metric-card"><Film /><b>{projects.length}</b><span>Total video projects</span></div>
        <div className="metric-card"><Clock3 /><b>{reviewCount}</b><span>Awaiting review / approval</span></div>
        <div className="metric-card"><CheckCircle2 /><b>{publishedCount}</b><span>Published to lessons</span></div>
        <div className="metric-card">
          <IndianRupee />
          <b>₹{usage?.total_spent_inr?.toFixed(0) ?? "0"} / ₹{usage?.monthly_budget_inr?.toFixed(0) ?? "3000"}</b>
          <span>Monthly AI budget used ({budgetPct}%)</span>
        </div>
      </div>

      {usage && (
        <section className="panel" style={{ marginBottom: 16 }}>
          <div className="panel-heading">
            <div><h2>Monthly Budget Guardrail</h2><p>Target: 10–20 lessons/month within ₹1,000–₹3,000</p></div>
            <span className="soft-tag">Remaining: ₹{usage.remaining_budget_inr.toFixed(2)}</span>
          </div>
          <ProgressBar value={budgetPct} color={budgetPct > 85 ? "orange" : "mint"} />
        </section>
      )}

      <section className="panel admin-table">
        <div className="panel-heading">
          <div><h2>Video Production Pipeline</h2><p>Select a project to edit scripts, translate, render, review, and publish.</p></div>
        </div>
        <div className="table-scroll">
          <table>
            <thead>
              <tr>
                <th>TOPIC &amp; BRANCH</th>
                <th>DURATION</th>
                <th>LANGUAGES</th>
                <th>STATUS</th>
                <th>EST / ACTUAL COST</th>
                <th>OPEN</th>
              </tr>
            </thead>
            <tbody>
              {projects.map((p) => (
                <tr key={p.id}>
                  <td><b>{p.topic}</b><br /><small>{p.branch} · v{p.current_version}</small></td>
                  <td>{p.target_duration_minutes} min</td>
                  <td>{p.target_languages.join(", ")}</td>
                  <td><span className="status-pill">{p.status}</span></td>
                  <td>₹{p.estimated_cost_inr.toFixed(0)} / ₹{p.actual_cost_inr.toFixed(2)}</td>
                  <td>
                    <Link href={`/admin/video-studio/${p.id}`} className="text-link">
                      Workbench <ArrowRight size={13} />
                    </Link>
                  </td>
                </tr>
              ))}
              {projects.length === 0 && (
                <tr><td colSpan={6}>No video projects yet. Click &quot;New video lesson&quot; to start.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
