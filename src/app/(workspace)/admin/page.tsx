"use client";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { Users, BookOpen, FileCheck2, Sparkles, CheckCircle2, XCircle, RefreshCw, Film } from "lucide-react";
import { PageHeading } from "@/components/ui";
import { AdminOverview, apiRequest, ContentDraft } from "@/lib/api";

export default function Admin() {
  const [overview, setOverview] = useState<AdminOverview | null>(null);
  const [drafts, setDrafts] = useState<ContentDraft[]>([]);
  const [topic, setTopic] = useState("Minimum Window Substring");
  const [branch, setBranch] = useState("Computer Science");
  const [pattern, setPattern] = useState("Sliding Window");
  const [difficulty, setDifficulty] = useState<"easy" | "medium" | "hard">("medium");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [banner, setBanner] = useState("");

  const loadAdminData = useCallback(() => {
    apiRequest<AdminOverview>("/admin/overview").then(setOverview).catch((err) => {
      setError(err instanceof Error ? err.message : "Admin access required.");
    });
    apiRequest<ContentDraft[]>("/admin/drafts").then(setDrafts).catch(() => {});
  }, []);

  useEffect(() => {
    loadAdminData();
  }, [loadAdminData]);

  async function generateDraft(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");
    setBanner("");
    try {
      await apiRequest<ContentDraft>("/admin/drafts/generate", {
        method: "POST",
        body: JSON.stringify({ content_type: "dsa_problem", branch, topic, difficulty, pattern }),
      });
      setBanner("AI draft generated and automatically validated against test cases.");
      loadAdminData();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not generate draft.");
    } finally {
      setLoading(false);
    }
  }

  async function actOnDraft(id: string, action: "validate" | "approve" | "reject") {
    setError("");
    setBanner("");
    try {
      await apiRequest<ContentDraft>(`/admin/drafts/${id}/${action}`, { method: "POST" });
      setBanner(`Draft ${action}d successfully.`);
      loadAdminData();
    } catch (err) {
      setError(err instanceof Error ? err.message : `Could not ${action} draft.`);
    }
  }

  return (
    <div>
      <PageHeading
        eyebrow="CONTENT QUALITY & AI REVIEW PIPELINE"
        title="Admin overview"
        description="Generate trending DSA & branch Bytes with AI, verify test cases automatically, and approve before publishing."
        action={<Link href="/admin/video-studio" className="btn btn-primary"><Film size={15} /> AI Video Studio</Link>}
      />

      {error && <div className="form-error">{error}</div>}
      {banner && <div className="answer-feedback good" style={{ marginBottom: 16 }}><b>{banner}</b></div>}

      <div className="metric-row four">
        <div className="metric-card"><Users /><b>{overview?.total_learners ?? 0}</b><span>Registered learners</span></div>
        <div className="metric-card"><BookOpen /><b>{overview?.published_tracks ?? 0}</b><span>Published tracks</span></div>
        <div className="metric-card"><FileCheck2 /><b>{overview?.drafts_pending_review ?? 0}</b><span>Drafts awaiting review</span></div>
        <div className="metric-card"><Sparkles /><b>{overview?.published_dsa_problems ?? 0}</b><span>Live DSA problems</span></div>
      </div>

      <form className="panel gen-dsa-panel" onSubmit={generateDraft}>
        <div className="panel-heading"><div><h2>Generate verified AI problem draft</h2><p>Generates JSON schema + runs automated sandbox tests before review.</p></div></div>
        <div className="customizer-grid">
          <label>Branch<input value={branch} onChange={(e) => setBranch(e.target.value)} /></label>
          <label>Topic<input value={topic} onChange={(e) => setTopic(e.target.value)} required /></label>
          <label>Pattern<input value={pattern} onChange={(e) => setPattern(e.target.value)} /></label>
          <label>Difficulty
            <select value={difficulty} onChange={(e) => setDifficulty(e.target.value as "easy" | "medium" | "hard")}>
              <option value="easy">Easy</option>
              <option value="medium">Medium</option>
              <option value="hard">Hard</option>
            </select>
          </label>
        </div>
        <button className="btn btn-primary" type="submit" disabled={loading}>
          <Sparkles size={15} /> {loading ? "Generating & testing…" : "Generate AI DSA draft"}
        </button>
      </form>

      <section className="panel admin-table">
        <div className="panel-heading">
          <div><h2>Content review queue</h2><p>Automated validation must pass before publishing DSA problems to learners.</p></div>
        </div>
        <div className="table-scroll">
          <table>
            <thead>
              <tr>
                <th>TOPIC / TITLE</th>
                <th>BRANCH</th>
                <th>TYPE</th>
                <th>TEST VALIDATION</th>
                <th>REVIEW STATUS</th>
                <th>ACTIONS</th>
              </tr>
            </thead>
            <tbody>
              {drafts.map((d) => (
                <tr key={d.id}>
                  <td><b>{String(d.payload_json?.title || d.topic)}</b><br /><small>{d.validation_log}</small></td>
                  <td>{d.branch}</td>
                  <td>{d.content_type}</td>
                  <td><span className="status-pill">{d.validation_status}</span></td>
                  <td><span className="status-pill">{d.review_status}</span></td>
                  <td style={{ display: "flex", gap: 6 }}>
                    <button className="icon-button" title="Re-run validation" onClick={() => void actOnDraft(d.id, "validate")}><RefreshCw size={15} /></button>
                    <button className="icon-button" title="Approve & publish" onClick={() => void actOnDraft(d.id, "approve")}><CheckCircle2 size={15} /></button>
                    <button className="icon-button" title="Reject" onClick={() => void actOnDraft(d.id, "reject")}><XCircle size={15} /></button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
