"use client";
import { useCallback, useEffect, useState } from "react";
import { RefreshCw, RotateCcw } from "lucide-react";
import { PageHeading } from "@/components/ui";
import { VideoStudioNav } from "@/components/video-studio-nav";
import { apiRequest, VideoJob } from "@/lib/api";

export default function VideoJobsPage() {
  const [jobs, setJobs] = useState<VideoJob[]>([]);
  const [error, setError] = useState("");
  const [banner, setBanner] = useState("");

  const loadJobs = useCallback(() => {
    apiRequest<VideoJob[]>("/videos/jobs")
      .then(setJobs)
      .catch((err) => setError(err instanceof Error ? err.message : "Could not load jobs."));
  }, []);

  useEffect(() => {
    loadJobs();
  }, [loadJobs]);

  async function retry(id: string) {
    setError("");
    setBanner("");
    try {
      await apiRequest(`/videos/jobs/${id}/retry`, { method: "POST" });
      setBanner("Job re-queued for the video-worker pod.");
      loadJobs();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not retry job.");
    }
  }

  return (
    <div>
      <PageHeading
        eyebrow="K3S VIDEO WORKER QUEUE"
        title="Rendering & Generation Jobs"
        description="Monitor asynchronous translation, TTS, avatar, slide, and FFmpeg 1080p render jobs."
        action={<button className="btn btn-soft" onClick={loadJobs}><RefreshCw size={14} /> Refresh</button>}
      />
      <VideoStudioNav />
      {banner && <div className="answer-feedback good" style={{ marginBottom: 14 }}><b>{banner}</b></div>}
      {error && <div className="form-error">{error}</div>}

      <section className="panel admin-table">
        <div className="table-scroll">
          <table>
            <thead>
              <tr>
                <th>JOB TYPE</th>
                <th>LANGUAGE</th>
                <th>STATUS</th>
                <th>PROGRESS</th>
                <th>RETRIES</th>
                <th>ERROR / LOG</th>
                <th>ACTION</th>
              </tr>
            </thead>
            <tbody>
              {jobs.map((j) => (
                <tr key={j.id}>
                  <td><b>{j.job_type}</b><br /><small>{j.project_id.slice(0, 8)}</small></td>
                  <td>{j.language || "All"}</td>
                  <td><span className="status-pill">{j.status}</span></td>
                  <td>{j.progress_pct}%</td>
                  <td>{j.retry_count} / {j.max_retries}</td>
                  <td style={{ maxWidth: 260 }}>{j.error_message || j.logs_text.slice(0, 80) || "—"}</td>
                  <td>
                    {j.status === "failed" && (
                      <button className="icon-button" title="Retry job" onClick={() => void retry(j.id)}>
                        <RotateCcw size={15} />
                      </button>
                    )}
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
