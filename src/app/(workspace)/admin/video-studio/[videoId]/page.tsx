"use client";
import { useParams } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import {
  Sparkles, Languages, Volume2, UserCheck, Image as ImageIcon, Clapperboard, CheckCircle2, UploadCloud, Save
} from "lucide-react";
import { PageHeading } from "@/components/ui";
import { VideoStudioNav } from "@/components/video-studio-nav";
import { apiRequest, VideoProjectDetail } from "@/lib/api";

const sectionLabels: [string, string][] = [
  ["introduction", "1. Introduction"],
  ["learning_objectives", "2. Learning Objectives"],
  ["concept_explanations", "3. Concept Explanations"],
  ["examples", "4. Examples"],
  ["practical_demonstrations", "5. Practical Demonstrations"],
  ["real_world_applications", "6. Real-World Applications"],
  ["revision", "7. Revision"],
  ["quiz", "8. Quiz"],
  ["conclusion", "9. Conclusion"],
];

export default function VideoWorkbench() {
  const params = useParams<{ videoId: string }>();
  const projectId = params?.videoId || "";

  const [project, setProject] = useState<VideoProjectDetail | null>(null);
  const [sections, setSections] = useState<Record<string, string>>({});
  const [activeLang, setActiveLang] = useState("English");
  const [langText, setLangText] = useState("");
  const [reviewNotes, setReviewNotes] = useState("");
  const [busy, setBusy] = useState("");
  const [banner, setBanner] = useState("");
  const [error, setError] = useState("");

  const loadProject = useCallback(async () => {
    if (!projectId) return;
    try {
      const detail = await apiRequest<VideoProjectDetail>(`/videos/projects/${projectId}`);
      setProject(detail);
      if (detail.scripts[0]) setSections(detail.scripts[0].sections_json || {});
      const lv = detail.language_versions.find((x) => x.language === activeLang) || detail.language_versions[0];
      if (lv) setLangText(lv.translated_narration_text);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not load video project.");
    }
  }, [projectId, activeLang]);

  useEffect(() => {
    void loadProject();
  }, [loadProject]);

  async function runAction(label: string, fn: () => Promise<unknown>) {
    setBusy(label);
    setBanner("");
    setError("");
    try {
      await fn();
      setBanner(`${label} completed.`);
      await loadProject();
    } catch (err) {
      setError(err instanceof Error ? err.message : `${label} failed.`);
    } finally {
      setBusy("");
    }
  }

  const latestScript = project?.scripts[0];
  const currentLangVer = project?.language_versions.find((lv) => lv.language === activeLang);

  return (
    <div>
      <PageHeading
        eyebrow={`VIDEO WORKBENCH · ${(project?.branch || "").toUpperCase()} · STATUS: ${(project?.status || "").toUpperCase()}`}
        title={project?.topic || "Loading project…"}
        description={`Target: ${project?.target_duration_minutes ?? 15} min · Est. ₹${project?.estimated_cost_inr ?? 0} · Actual ₹${project?.actual_cost_inr ?? 0}`}
      />
      <VideoStudioNav />

      {banner && <div className="answer-feedback good" style={{ marginBottom: 14 }}><b>{banner}</b></div>}
      {error && <div className="form-error">{error}</div>}

      {project && (
        <div className="studio-workbench-grid">
          <section className="panel">
            <div className="panel-heading">
              <div><h2>Step 2 — Educational Script Editor (9 Sections)</h2><p>Version {latestScript?.version ?? 0} · {latestScript?.word_count ?? 0} words</p></div>
              <div style={{ display: "flex", gap: 8 }}>
                <button
                  className="btn btn-soft"
                  disabled={!!busy}
                  onClick={() => void runAction("Generate script", () => apiRequest(`/videos/projects/${project.id}/generate-script`, { method: "POST" }))}
                >
                  <Sparkles size={14} /> {busy === "Generate script" ? "Generating…" : "Generate AI Script"}
                </button>
                {latestScript && (
                  <button
                    className="btn btn-primary"
                    disabled={!!busy}
                    onClick={() => void runAction("Save script", () => apiRequest(`/videos/scripts/${latestScript.id}`, { method: "PATCH", body: JSON.stringify({ sections_json: sections, status: "approved" }) }))}
                  >
                    <Save size={14} /> Save &amp; Approve Script
                  </button>
                )}
              </div>
            </div>

            <div className="studio-sections-list">
              {sectionLabels.map(([key, label]) => (
                <label key={key} className="studio-section-field">
                  <span>{label}</span>
                  <textarea
                    rows={3}
                    value={sections[key] || ""}
                    onChange={(e) => setSections((prev) => ({ ...prev, [key]: e.target.value }))}
                    placeholder={`Enter spoken script for ${label}...`}
                  />
                </label>
              ))}
            </div>
          </section>

          <aside className="studio-side-column">
            <section className="panel">
              <div className="panel-heading">
                <div><h2>Step 3 — Language Versions</h2><p>Edit &amp; approve each language independently</p></div>
                <button
                  className="btn btn-soft"
                  disabled={!!busy || !latestScript}
                  onClick={() => void runAction("Queue translations", () => apiRequest(`/videos/projects/${project.id}/translate`, { method: "POST", body: JSON.stringify({ languages: project.target_languages, run_inline: true }) }))}
                >
                  <Languages size={14} /> Translate All
                </button>
              </div>
              <div className="filter-pills" style={{ marginBottom: 10 }}>
                {project.target_languages.map((lang) => (
                  <button
                    key={lang}
                    className={activeLang === lang ? "selected" : ""}
                    onClick={() => {
                      setActiveLang(lang);
                      const found = project.language_versions.find((x) => x.language === lang);
                      setLangText(found?.translated_narration_text || "");
                    }}
                  >
                    {lang}
                  </button>
                ))}
              </div>
              {currentLangVer ? (
                <>
                  <textarea
                    className="code-textarea"
                    style={{ background: "#f7f8fc", color: "#18233b", fontFamily: "inherit" }}
                    rows={6}
                    value={langText}
                    onChange={(e) => setLangText(e.target.value)}
                  />
                  <div style={{ display: "flex", gap: 8, marginTop: 8, alignItems: "center" }}>
                    <span className="status-pill">{currentLangVer.approval_status}</span>
                    <button
                      className="btn btn-primary"
                      disabled={!!busy}
                      onClick={() => void runAction(`Approve ${activeLang}`, () => apiRequest(`/videos/language-versions/${currentLangVer.id}`, { method: "PATCH", body: JSON.stringify({ translated_narration_text: langText, approval_status: "approved" }) }))}
                    >
                      <CheckCircle2 size={14} /> Approve {activeLang}
                    </button>
                  </div>
                </>
              ) : (
                <p>Generate the base script first, then click &quot;Translate All&quot;.</p>
              )}
            </section>

            <section className="panel">
              <div className="panel-heading"><div><h2>Steps 4–7 — Worker Production Jobs</h2><p>Queued asynchronously on K3s video-worker</p></div></div>
              <div className="studio-job-buttons">
                <button className="btn btn-soft" disabled={!!busy} onClick={() => void runAction(`Queue ${activeLang} Audio TTS`, () => apiRequest(`/videos/projects/${project.id}/generate-audio`, { method: "POST", body: JSON.stringify({ language: activeLang }) }))}>
                  <Volume2 size={14} /> 4. Voice TTS ({activeLang})
                </button>
                <button className="btn btn-soft" disabled={!!busy} onClick={() => void runAction(`Queue ${activeLang} AI Teacher`, () => apiRequest(`/videos/projects/${project.id}/generate-avatar`, { method: "POST", body: JSON.stringify({ language: activeLang, avatar_seconds_budget: 60 }) }))}>
                  <UserCheck size={14} /> 5. AI Teacher (≤60s)
                </button>
                <button className="btn btn-soft" disabled={!!busy} onClick={() => void runAction(`Generate ${activeLang} Slides`, () => apiRequest(`/videos/projects/${project.id}/generate-visuals`, { method: "POST", body: JSON.stringify({ language: activeLang, run_inline: true }) }))}>
                  <ImageIcon size={14} /> 6. Slides &amp; Diagrams
                </button>
                <button className="btn btn-primary" disabled={!!busy} onClick={() => void runAction(`Queue ${activeLang} 1080p Render`, () => apiRequest(`/videos/projects/${project.id}/render`, { method: "POST", body: JSON.stringify({ language: activeLang }) }))}>
                  <Clapperboard size={14} /> 7. Render 1080p MP4
                </button>
              </div>
              <small style={{ display: "block", marginTop: 8, color: "#778198" }}>
                Generated assets: {project.assets.length} · Background jobs: {project.jobs.length}
              </small>
            </section>

            <section className="panel">
              <div className="panel-heading"><div><h2>Steps 8–9 — Quality Review &amp; Publish</h2><p>Human approval required before learners see the video</p></div></div>
              {project.outputs.map((out) => (
                <div key={out.id} className="dsa-example-box" style={{ marginBottom: 10 }}>
                  <b>{out.language} · {out.resolution} · {out.duration_seconds}s · QC: {out.qc_report_json?.passed ? "PASSED" : "NEEDS CHECK"}</b>
                  {out.playback_url && <video controls src={out.playback_url} style={{ width: "100%", borderRadius: 8, marginTop: 6 }} />}
                </div>
              ))}
              <input
                style={{ width: "100%", height: 38, border: "1px solid #e5e9f0", borderRadius: 8, padding: "0 10px", marginBottom: 10 }}
                value={reviewNotes}
                onChange={(e) => setReviewNotes(e.target.value)}
                placeholder="Reviewer notes (sync, subtitles, accuracy)..."
              />
              <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                <button className="btn btn-soft" disabled={!!busy} onClick={() => void runAction("Approve project", () => apiRequest(`/videos/projects/${project.id}/approve`, { method: "POST", body: JSON.stringify({ decision: "approved", notes: reviewNotes }) }))}>
                  <CheckCircle2 size={14} /> Approve Output
                </button>
                <button className="btn btn-primary" disabled={!!busy} onClick={() => void runAction("Publish to Lesson", () => apiRequest(`/videos/projects/${project.id}/publish`, { method: "POST" }))}>
                  <UploadCloud size={14} /> Publish to Lesson
                </button>
              </div>
            </section>
          </aside>
        </div>
      )}
    </div>
  );
}
