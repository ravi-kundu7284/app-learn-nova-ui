"use client";
import { useEffect, useState } from "react";
import { TrendingUp, Clock3, Target, Award } from "lucide-react";
import { PageHeading, ProgressBar } from "@/components/ui";
import { apiRequest, DashboardSummary, SkillMasteryItem } from "@/lib/api";

export default function Progress() {
  const [summary, setSummary] = useState<DashboardSummary | null>(null);
  const [skills, setSkills] = useState<SkillMasteryItem[]>([]);

  useEffect(() => {
    apiRequest<DashboardSummary>("/dashboard/summary").then(setSummary).catch(() => {});
    apiRequest<SkillMasteryItem[]>("/progress/skills").then(setSkills).catch(() => {});
  }, []);

  const weakSkills = skills.filter((s) => s.weak_flag);

  return (
    <div>
      <PageHeading
        eyebrow="YOUR GROWTH, MADE VISIBLE"
        title="Progress & insights"
        description="Live skill mastery computed from your completed Bytes, DSA submissions, and study logs."
      />
      <div className="metric-row four">
        <div className="metric-card"><Clock3 /><b>{summary?.weekly_minutes ?? 0}m</b><span>Learning time this week</span></div>
        <div className="metric-card"><Target /><b>{summary?.lessons_completed ?? 0}</b><span>Bytes completed</span></div>
        <div className="metric-card"><Award /><b>{summary?.streak_days ?? 0} days</b><span>Current streak</span></div>
        <div className="metric-card"><TrendingUp /><b>{summary?.dsa_solved ?? 0}</b><span>Trending DSA solved</span></div>
      </div>

      <div className="progress-layout">
        <section className="panel">
          <div className="panel-heading">
            <div><h2>Skill development</h2><p>Updated automatically as you build and solve</p></div>
            <span className="soft-tag">{summary?.branch || "All skills"}</span>
          </div>
          {skills.map((s) => (
            <div className="skill-progress" key={s.skill_name}>
              <div>
                <div>
                  <b>{s.skill_name}</b>
                  <small>{s.branch} · {s.weak_flag ? "Needs reinforcement" : "Growing steadily"}</small>
                </div>
                <strong>{s.mastery_pct}%</strong>
              </div>
              <ProgressBar value={s.mastery_pct} color={s.weak_flag ? "orange" : "blue"} />
            </div>
          ))}
        </section>

        <section className="panel insight-panel">
          <div className="panel-heading"><div><h2>Adaptive learning insights</h2><p>Personalized recommendations</p></div></div>
          <div className="insight">
            <span className="insight-icon mint">↗</span>
            <div>
              <b>{summary?.dsa_solved ? "Momentum on DSA" : "Start with a trending DSA problem"}</b>
              <p>You have solved {summary?.dsa_solved ?? 0} verified DSA challenges so far.</p>
            </div>
          </div>
          <div className="insight">
            <span className="insight-icon amber">◎</span>
            <div>
              <b>{weakSkills.length ? `Focus area: ${weakSkills[0].skill_name}` : "No weak flags right now"}</b>
              <p>{weakSkills.length ? "Use the AI Tutor with 'Examples first' mode or practice 1 Byte today." : "Keep solving medium-level trending problems to level up."}</p>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
