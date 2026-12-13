"use client";
import { useEffect, useState } from "react";
import { IndianRupee, Film, CheckCircle2 } from "lucide-react";
import { PageHeading, ProgressBar } from "@/components/ui";
import { VideoStudioNav } from "@/components/video-studio-nav";
import { apiRequest, VideoUsageSummary } from "@/lib/api";

export default function VideoUsagePage() {
  const [usage, setUsage] = useState<VideoUsageSummary | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    apiRequest<VideoUsageSummary>("/videos/usage")
      .then(setUsage)
      .catch((err) => setError(err instanceof Error ? err.message : "Could not load usage report."));
  }, []);

  const pct = usage
    ? Math.min(100, Math.round((usage.total_spent_inr / Math.max(1, usage.monthly_budget_inr)) * 100))
    : 0;

  return (
    <div>
      <PageHeading
        eyebrow="COST TRANSPARENCY & BUDGET CONTROL"
        title="Provider Usage & Cost Report"
        description="Track actual monthly AI script, TTS, and avatar spend against your ₹1,000–₹3,000 target budget."
      />
      <VideoStudioNav />
      {error && <div className="form-error">{error}</div>}

      <div className="metric-row four">
        <div className="metric-card"><IndianRupee /><b>₹{usage?.total_spent_inr?.toFixed(2) ?? "0.00"}</b><span>Spent this month</span></div>
        <div className="metric-card"><IndianRupee /><b>₹{usage?.remaining_budget_inr?.toFixed(2) ?? "3000.00"}</b><span>Remaining monthly cap</span></div>
        <div className="metric-card"><Film /><b>{usage?.total_projects ?? 0}</b><span>Video projects</span></div>
        <div className="metric-card"><CheckCircle2 /><b>{usage?.published_videos ?? 0}</b><span>Published language outputs</span></div>
      </div>

      <section className="panel" style={{ marginBottom: 16 }}>
        <div className="panel-heading"><div><h2>Monthly Cap Utilization</h2></div><span className="soft-tag">{pct}%</span></div>
        <ProgressBar value={pct} color={pct > 85 ? "orange" : "blue"} />
      </section>

      <section className="panel admin-table">
        <div className="panel-heading"><div><h2>Spend by Provider</h2></div></div>
        <div className="table-scroll">
          <table>
            <thead>
              <tr><th>PROVIDER</th><th>UNITS CONSUMED</th><th>USD</th><th>INR</th></tr>
            </thead>
            <tbody>
              {(usage?.by_provider || []).map((row) => (
                <tr key={row.provider}>
                  <td><b>{row.provider}</b></td>
                  <td>{row.units_consumed}</td>
                  <td>${row.cost_usd.toFixed(4)}</td>
                  <td>₹{row.cost_inr.toFixed(2)}</td>
                </tr>
              ))}
              {(!usage || usage.by_provider.length === 0) && (
                <tr><td colSpan={4}>No billable provider usage recorded yet.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
