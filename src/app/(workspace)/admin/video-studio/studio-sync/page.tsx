"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { ExternalLink, Link2, RefreshCw, Send, Video } from "lucide-react";
import { PageHeading } from "@/components/ui";
import { VideoStudioNav } from "@/components/video-studio-nav";
import { apiRequest, StudioIntegrationStatus, StudioLessonLinkItem } from "@/lib/api";

type CatalogOptions = {
  tracks: Array<{ id: string; slug: string; title: string; branch: string }>;
  modules: Array<{ id: string; track_id: string; title: string }>;
  lessons: Array<{ id: string; module_id: string; slug: string; title: string }>;
};

export default function StudioSyncPage() {
  const [statusInfo, setStatusInfo] = useState<StudioIntegrationStatus | null>(null);
  const [catalog, setCatalog] = useState<CatalogOptions | null>(null);
  const [links, setLinks] = useState<StudioLessonLinkItem[]>([]);

  const [selectedTrackId, setSelectedTrackId] = useState("");
  const [selectedLessonId, setSelectedLessonId] = useState("");
  const [productionMode, setProductionMode] = useState<"avatar_hybrid" | "avatar_free">(
    "avatar_hybrid"
  );

  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const loadAll = useCallback(async () => {
    try {
      const [st, cat, lnks] = await Promise.all([
        apiRequest<StudioIntegrationStatus>("/integration/studio/status"),
        apiRequest<CatalogOptions>("/videos/catalog-options"),
        apiRequest<StudioLessonLinkItem[]>("/integration/studio/links"),
      ]);
      setStatusInfo(st);
      setCatalog(cat);
      setLinks(lnks);
      if (!selectedTrackId && cat.tracks.length > 0) {
        setSelectedTrackId(cat.tracks[0].id);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load integration status");
    }
  }, [selectedTrackId]);

  useEffect(() => {
    void loadAll();
  }, [loadAll]);

  const modulesForTrack = (catalog?.modules || []).filter((m) => m.track_id === selectedTrackId);
  const moduleIds = new Set(modulesForTrack.map((m) => m.id));
  const lessonsForTrack = (catalog?.lessons || []).filter((l) => moduleIds.has(l.module_id));

  async function handleProvision(e: React.FormEvent) {
    e.preventDefault();
    if (!selectedLessonId) return;
    setError("");
    setSuccess("");
    setBusy("provision");
    try {
      const res = await apiRequest<{
        studio_project_id: string;
        studio_project_url: string;
        sources_transferred: number;
      }>(`/integration/studio/lessons/${selectedLessonId}/provision`, {
        method: "POST",
        body: JSON.stringify({
          production_mode: productionMode,
          target_languages: ["English", "Hindi", "Hinglish"],
        }),
      });
      setSuccess(
        `Linked to AI Video Studio project ${res.studio_project_id.slice(0, 8)} and transferred ${res.sources_transferred} source(s).`
      );
      await loadAll();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Provisioning failed");
    } finally {
      setBusy(null);
    }
  }

  async function handlePullSync(lessonId: string) {
    setError("");
    setSuccess("");
    setBusy(`sync:${lessonId}`);
    try {
      const res = await apiRequest<{ synced_releases: number; active_release_tag: string }>(
        `/integration/studio/lessons/${lessonId}/sync`,
        { method: "POST" }
      );
      setSuccess(
        `Synced ${res.synced_releases} release(s) from AI Video Studio (active: ${res.active_release_tag || "none"}).`
      );
      await loadAll();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Pull sync failed");
    } finally {
      setBusy(null);
    }
  }

  return (
    <div>
      <PageHeading
        eyebrow="SPRINT 8 · SERVICE-TO-SERVICE & WEBHOOK INTEGRATION"
        title="External AI Video Studio Sync"
        description="Connect Learnova courses and lessons to the independently deployed AI Video Studio via HMAC-SHA256 authentication and signed release webhooks."
      />
      <VideoStudioNav />

      {error && <div className="form-error">{error}</div>}
      {success && (
        <div
          style={{
            background: "#ecfdf5",
            border: "1px solid #a7f3d0",
            color: "#065f46",
            padding: "10px 14px",
            borderRadius: 10,
            marginBottom: 14,
            fontSize: 13,
          }}
        >
          {success}
        </div>
      )}

      {statusInfo && (
        <section className="panel" style={{ marginBottom: 16 }}>
          <div className="panel-heading">
            <div>
              <h2>Control Plane Connection</h2>
              <p>
                Studio API: <code>{statusInfo.studio_api_base_url}</code> · Studio UI:{" "}
                <code>{statusInfo.studio_ui_base_url}</code>
              </p>
            </div>
            <span className="soft-tag">
              {statusInfo.linked_lessons_count} linked lesson(s) · S2S &amp; Webhook HMAC{" "}
              {statusInfo.s2s_configured ? "Ready" : "Missing"}
            </span>
          </div>
        </section>
      )}

      <section className="panel" style={{ marginBottom: 18 }}>
        <div className="panel-heading">
          <div>
            <h2>Provision Lesson Project &amp; Transfer Sources</h2>
            <p>
              Select an existing Learnova Course &amp; Lesson to create a mapped AI Video Studio
              project with transferred markdown and learning tasks.
            </p>
          </div>
        </div>

        <form onSubmit={handleProvision} style={{ display: "grid", gap: 12 }}>
          <div className="form-grid" style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: 12 }}>
            <div>
              <label style={{ display: "block", fontSize: 12, fontWeight: 600, marginBottom: 4 }}>
                Course (Track)
              </label>
              <select
                value={selectedTrackId}
                onChange={(e) => {
                  setSelectedTrackId(e.target.value);
                  setSelectedLessonId("");
                }}
              >
                {(catalog?.tracks || []).map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.title} ({t.branch})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label style={{ display: "block", fontSize: 12, fontWeight: 600, marginBottom: 4 }}>
                Lesson
              </label>
              <select
                required
                value={selectedLessonId}
                onChange={(e) => setSelectedLessonId(e.target.value)}
              >
                <option value="">Select lesson...</option>
                {lessonsForTrack.map((l) => (
                  <option key={l.id} value={l.id}>
                    {l.title}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label style={{ display: "block", fontSize: 12, fontWeight: 600, marginBottom: 4 }}>
                Studio Production Mode
              </label>
              <select
                value={productionMode}
                onChange={(e) =>
                  setProductionMode(e.target.value as "avatar_hybrid" | "avatar_free")
                }
              >
                <option value="avatar_hybrid">Avatar-Hybrid</option>
                <option value="avatar_free">Avatar-Free</option>
              </select>
            </div>
          </div>

          <div style={{ display: "flex", justifyContent: "flex-end" }}>
            <button type="submit" className="btn btn-primary" disabled={busy === "provision"}>
              <Send size={15} />{" "}
              {busy === "provision"
                ? "Provisioning via S2S..."
                : "Create Studio Project & Transfer Sources"}
            </button>
          </div>
        </form>
      </section>

      <section className="panel admin-table">
        <div className="panel-heading">
          <div>
            <h2>Mapped Lessons &amp; Published Studio Releases ({links.length})</h2>
            <p>
              Automatically updated via signed SHA-256 webhooks when releases are published,
              activated, or unpublished in AI Video Studio.
            </p>
          </div>
          <button type="button" className="btn btn-secondary" onClick={() => void loadAll()}>
            <RefreshCw size={14} /> Refresh
          </button>
        </div>

        <div className="table-scroll">
          <table>
            <thead>
              <tr>
                <th>LEARNOVA LESSON</th>
                <th>STUDIO PROJECT</th>
                <th>ACTIVE RELEASE</th>
                <th>SYNC STATUS</th>
                <th>ACTIONS</th>
              </tr>
            </thead>
            <tbody>
              {links.map((lnk) => (
                <tr key={lnk.id}>
                  <td>
                    <b>{lnk.lesson_title || lnk.lesson_slug}</b>
                    <br />
                    <small>{lnk.lesson_slug}</small>
                  </td>
                  <td>
                    <code>{lnk.studio_project_id.slice(0, 8)}</code>
                    <br />
                    <a
                      href={lnk.studio_project_url}
                      target="_blank"
                      rel="noreferrer"
                      className="text-link"
                    >
                      Open in Studio <ExternalLink size={12} />
                    </a>
                  </td>
                  <td>
                    {lnk.active_release_tag ? (
                      <span className="status-pill">{lnk.active_release_tag}</span>
                    ) : (
                      "—"
                    )}
                    {lnk.releases.length > 0 && (
                      <div style={{ fontSize: 11, color: "#64748b", marginTop: 4 }}>
                        {lnk.releases.length} version(s) synced
                      </div>
                    )}
                  </td>
                  <td>
                    <span className="soft-tag">
                      <Link2 size={12} style={{ marginRight: 4 }} />
                      {lnk.sync_status}
                    </span>
                  </td>
                  <td style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                    <button
                      type="button"
                      className="btn btn-secondary"
                      disabled={busy === `sync:${lnk.lesson_id}`}
                      onClick={() => void handlePullSync(lnk.lesson_id)}
                    >
                      <RefreshCw size={12} /> Pull Sync
                    </button>
                    {lnk.lesson_slug && (
                      <Link href={`/learn/${lnk.lesson_slug}`} className="btn btn-primary">
                        <Video size={12} /> Learner View
                      </Link>
                    )}
                  </td>
                </tr>
              ))}
              {links.length === 0 && (
                <tr>
                  <td colSpan={5}>
                    No linked lessons yet. Provision one above or map an existing project from AI
                    Video Studio.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
