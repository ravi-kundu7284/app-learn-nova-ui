"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowRight, Target, Clock3, CheckCircle2, LockKeyhole, RefreshCw } from "lucide-react";
import { PageHeading, ProgressBar } from "@/components/ui";
import { apiRequest, Roadmap } from "@/lib/api";

const branchOptions = [
  "Computer Science",
  "Information Technology",
  "Electronics",
  "Mechanical",
  "Civil",
  "Business",
];

export default function Roadmaps() {
  const [roadmap, setRoadmap] = useState<Roadmap | null>(null);
  const [showCustom, setShowCustom] = useState(false);
  const [branch, setBranch] = useState("Computer Science");
  const [targetRole, setTargetRole] = useState("Backend & DSA Builder");
  const [dailyMinutes, setDailyMinutes] = useState(45);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    apiRequest<Roadmap>("/roadmaps/current")
      .then((rm) => {
        setRoadmap(rm);
        setBranch(rm.branch);
        setTargetRole(rm.target_role);
        setDailyMinutes(rm.daily_minutes);
      })
      .catch((err) => setError(err instanceof Error ? err.message : "Could not load roadmap."));
  }, []);

  async function regenerate(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      const updated = await apiRequest<Roadmap>("/roadmaps/generate", {
        method: "POST",
        body: JSON.stringify({ branch, target_role: targetRole, daily_minutes: Number(dailyMinutes) }),
      });
      setRoadmap(updated);
      setShowCustom(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not generate roadmap.");
    } finally {
      setLoading(false);
    }
  }

  const completedCount = roadmap?.milestones.filter((m) => m.status === "completed").length ?? 0;

  return (
    <div>
      <PageHeading
        eyebrow="ADAPTIVE PERSONALIZED ROADMAP"
        title="My learning roadmaps"
        description="Built around your branch, career goal, and daily study time."
        action={
          <button className="btn btn-primary" onClick={() => setShowCustom(!showCustom)}>
            <RefreshCw size={15} /> Customize roadmap
          </button>
        }
      />

      {error && <div className="form-error">{error}</div>}

      {showCustom && (
        <form className="panel roadmap-customizer" onSubmit={regenerate}>
          <h3>Generate a custom branch roadmap</h3>
          <div className="customizer-grid">
            <label>Branch
              <select value={branch} onChange={(e) => setBranch(e.target.value)}>
                {branchOptions.map((b) => <option key={b}>{b}</option>)}
              </select>
            </label>
            <label>Target role / goal
              <input value={targetRole} onChange={(e) => setTargetRole(e.target.value)} required />
            </label>
            <label>Daily minutes
              <select value={dailyMinutes} onChange={(e) => setDailyMinutes(Number(e.target.value))}>
                <option value={15}>15 min/day</option>
                <option value={30}>30 min/day</option>
                <option value={45}>45 min/day</option>
                <option value={60}>60 min/day</option>
                <option value={120}>120 min/day</option>
              </select>
            </label>
          </div>
          <button className="btn btn-primary" type="submit" disabled={loading}>
            {loading ? "Generating…" : "Apply & rebuild roadmap"}
          </button>
        </form>
      )}

      {roadmap && (
        <>
          <div className="roadmap-hero">
            <div>
              <span className="eyebrow">{roadmap.branch.toUpperCase()} ROADMAP</span>
              <h2>{roadmap.title}</h2>
              <p>Customized for {roadmap.daily_minutes} minutes/day · Free core resources prioritized.</p>
              <div className="roadmap-stats">
                <span><Clock3 /> Approx. {roadmap.estimated_weeks} weeks</span>
                <span><Target /> {roadmap.milestones.length} milestones</span>
              </div>
            </div>
            <div className="roadmap-score">
              <b>{roadmap.overall_progress_pct}%</b>
              <span>Overall progress</span>
              <ProgressBar value={roadmap.overall_progress_pct} />
            </div>
          </div>

          <div className="roadmap-content">
            <div className="roadmap-title">
              <div><h2>Your learning journey</h2><p>Complete each hands-on Byte to unlock the next milestone.</p></div>
              <span className="roadmap-count">{completedCount} / {roadmap.milestones.length} completed</span>
            </div>
            <div className="journey-list">
              {roadmap.milestones.map((m) => (
                <div className={`journey-item ${m.status === "completed" ? "done" : m.status === "active" ? "active" : "future"}`} key={m.id}>
                  <div className="journey-marker">
                    {m.status === "completed" ? <CheckCircle2 size={19} /> : m.status === "active" ? <span>{m.order_index}</span> : <LockKeyhole size={16} />}
                  </div>
                  <div className="journey-detail">
                    <div className="journey-meta">
                      <span>MILESTONE {String(m.order_index).padStart(2, "0")}</span>
                      {m.status === "completed" ? <em>COMPLETED</em> : m.status === "active" ? <em className="in-progress">IN PROGRESS</em> : null}
                    </div>
                    <h3>{m.title}</h3>
                    <p>{m.description}</p>
                    {m.status === "active" && <ProgressBar value={m.progress_pct} />}
                  </div>
                  {m.status !== "locked" && (
                    <Link
                      href={m.lesson_slug ? `/learn/${m.lesson_slug}` : "/practice"}
                      className="icon-button"
                      aria-label={`Open ${m.title}`}
                    >
                      <ArrowRight size={17} />
                    </Link>
                  )}
                </div>
              ))}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
