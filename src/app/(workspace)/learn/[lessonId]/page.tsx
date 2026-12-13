"use client";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { ArrowLeft, CheckCircle2, PlayCircle, Sparkles, ChevronRight, BookOpen, Lightbulb, Subtitles, Film } from "lucide-react";
import { apiRequest, LessonDetail, LessonVideosResponse, resolveApiMediaUrl } from "@/lib/api";

export default function LessonWorkspace() {
  const params = useParams<{ lessonId: string }>();
  const slug = params?.lessonId || "understanding-recursion";

  const [lesson, setLesson] = useState<LessonDetail | null>(null);
  const [videos, setVideos] = useState<LessonVideosResponse | null>(null);
  const [videoLang, setVideoLang] = useState("English");
  const [subtitlesEnabled, setSubtitlesEnabled] = useState(true);
  const [completedTasks, setCompletedTasks] = useState<string[]>([]);
  const [notes, setNotes] = useState("");
  const [openHint, setOpenHint] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [savedBanner, setSavedBanner] = useState("");
  const [error, setError] = useState("");
  const videoRef = useRef<HTMLVideoElement | null>(null);

  useEffect(() => {
    apiRequest<LessonDetail>(`/lessons/${slug}`)
      .then((data) => {
        setLesson(data);
        setCompletedTasks(data.completed_tasks || []);
        setNotes(data.submission_notes || data.starter_code || "");
        apiRequest<LessonVideosResponse>(`/videos/lessons/${data.id}`)
          .then((vData) => {
            setVideos(vData);
            const preferred = vData.outputs.find((o) => o.language === vData.last_language) || vData.outputs[0];
            if (preferred) setVideoLang(preferred.language);
          })
          .catch(() => {});
      })
      .catch((err) => setError(err instanceof Error ? err.message : "Could not load Byte workspace."));
  }, [slug]);

  const activeVideo = useMemo(
    () => videos?.outputs.find((o) => o.language === videoLang) || videos?.outputs[0] || null,
    [videos, videoLang]
  );

  const vttBlobUrl = useMemo(() => {
    if (!activeVideo?.subtitle_vtt) return "";
    return URL.createObjectURL(new Blob([activeVideo.subtitle_vtt], { type: "text/vtt" }));
  }, [activeVideo?.subtitle_vtt]);

  useEffect(() => {
    return () => {
      if (vttBlobUrl) URL.revokeObjectURL(vttBlobUrl);
    };
  }, [vttBlobUrl]);

  function saveVideoPosition(completed = false) {
    if (!lesson || !videoRef.current) return;
    const pos = Math.floor(videoRef.current.currentTime || 0);
    void apiRequest(`/videos/lessons/${lesson.id}/playback`, {
      method: "POST",
      body: JSON.stringify({
        language: videoLang,
        last_position_seconds: pos,
        completed,
      }),
    }).catch(() => {});
  }

  function jumpToChapter(seconds: number) {
    if (!videoRef.current) return;
    videoRef.current.currentTime = seconds;
    void videoRef.current.play();
  }

  function toggleTask(id: string) {
    setCompletedTasks((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  }

  async function saveProgress(markCompleted: boolean) {
    if (!lesson) return;
    setSaving(true);
    setSavedBanner("");
    setError("");
    try {
      const updated = await apiRequest<LessonDetail>(`/lessons/${lesson.slug}/progress`, {
        method: "POST",
        body: JSON.stringify({
          completed_tasks: completedTasks,
          mark_completed: markCompleted,
          submission_notes: notes,
          minutes_spent: lesson.estimated_minutes || 15,
        }),
      });
      if (markCompleted) saveVideoPosition(true);
      setLesson((prev) => (prev ? { ...prev, status: updated.status } : prev));
      setSavedBanner(updated.status === "completed" ? "Byte completed & logged to your roadmap!" : "Checkpoints saved.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not save progress.");
    } finally {
      setSaving(false);
    }
  }

  if (error && !lesson) return <div className="form-error">{error}</div>;
  if (!lesson) return <div className="workspace-loading">Loading hands-on Byte…</div>;

  return (
    <div className="lesson-page">
      <Link href="/my-learning" className="back-link"><ArrowLeft size={15} /> Back to my learning</Link>
      <div className="lesson-layout">
        <article className="lesson-main">
          <div className="eyebrow">{lesson.branch.toUpperCase()} · {lesson.track_title.toUpperCase()} · {lesson.lesson_type.toUpperCase()}</div>
          <h1>{lesson.title}</h1>
          <p className="lesson-intro">{lesson.summary}</p>

          {activeVideo && (
            <section className="lesson-video-player-box">
              <div className="video-player-toolbar">
                <div className="eyebrow"><Film size={13} /> LEARNOVA AI VIDEO LESSON · {activeVideo.resolution}</div>
                <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                  {videos?.outputs.map((o) => (
                    <button
                      key={o.id}
                      type="button"
                      className={`hint-chip ${videoLang === o.language ? "selected-chip" : ""}`}
                      onClick={() => setVideoLang(o.language)}
                    >
                      {o.language}
                    </button>
                  ))}
                  <button
                    type="button"
                    className={`hint-chip ${subtitlesEnabled ? "selected-chip" : ""}`}
                    onClick={() => setSubtitlesEnabled(!subtitlesEnabled)}
                  >
                    <Subtitles size={13} /> {subtitlesEnabled ? "Subtitles On" : "Subtitles Off"}
                  </button>
                </div>
              </div>

              <video
                ref={videoRef}
                controls
                poster={resolveApiMediaUrl(activeVideo.thumbnail_url) || undefined}
                src={resolveApiMediaUrl(activeVideo.video_url)}
                onLoadedMetadata={() => {
                  if (videoRef.current && videos?.last_position_seconds) {
                    videoRef.current.currentTime = videos.last_position_seconds;
                  }
                }}
                onPause={() => saveVideoPosition(false)}
                onEnded={() => saveVideoPosition(true)}
                style={{ width: "100%", borderRadius: 12, background: "#111827", maxHeight: 420 }}
              >
                {subtitlesEnabled && vttBlobUrl && (
                  <track kind="subtitles" src={vttBlobUrl} srcLang="en" label={activeVideo.language} default />
                )}
              </video>

              {activeVideo.chapters.length > 0 && (
                <div className="video-chapters">
                  {activeVideo.chapters.map((ch) => (
                    <button key={ch.section_key} type="button" className="chapter-pill" onClick={() => jumpToChapter(ch.start_seconds)}>
                      <b>{Math.floor(ch.start_seconds / 60)}:{String(ch.start_seconds % 60).padStart(2, "0")}</b> {ch.title}
                    </button>
                  ))}
                </div>
              )}
            </section>
          )}

          <div className="lesson-body">
            <pre className="lesson-md-block">{lesson.content_md}</pre>

            <h2>Crio-Style Guided Checkpoints</h2>
            <div className="task-checklist">
              {lesson.tasks.map((task) => {
                const checked = completedTasks.includes(task.id);
                return (
                  <div className={`task-row ${checked ? "task-done" : ""}`} key={task.id}>
                    <label className="task-label">
                      <input type="checkbox" checked={checked} onChange={() => toggleTask(task.id)} />
                      <span>{task.title}</span>
                    </label>
                    {task.hint && (
                      <button type="button" className="hint-chip" onClick={() => setOpenHint(openHint === task.id ? null : task.id)}>
                        <Lightbulb size={13} /> Hint
                      </button>
                    )}
                    {openHint === task.id && task.hint && <p className="task-hint">{task.hint}</p>}
                  </div>
                );
              })}
            </div>

            <h2>Your Implementation / Proof-of-Work Notes</h2>
            <textarea
              className="code-textarea"
              rows={8}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Write your solution code, calculations, or build notes here..."
            />

            {savedBanner && <div className="answer-feedback good"><b><CheckCircle2 size={14} /> {savedBanner}</b></div>}
            {error && <div className="form-error">{error}</div>}

            <div className="lesson-footer">
              <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                <button className="btn btn-soft" disabled={saving} onClick={() => void saveProgress(false)}>
                  Save checkpoints
                </button>
                <button className="btn btn-primary" disabled={saving} onClick={() => void saveProgress(true)}>
                  <CheckCircle2 size={15} /> {lesson.status === "completed" ? "Completed" : "Mark Byte complete"}
                </button>
              </div>
              <Link href="/ai-tutor" className="text-link">
                <Sparkles size={14} /> Stuck? Ask AI Tutor <ChevronRight size={14} />
              </Link>
            </div>
          </div>
        </article>

        <aside className="lesson-sidebar">
          <div className="lesson-side-head"><BookOpen size={17} /><b>Module Bytes</b></div>
          {lesson.siblings.map((item) => (
            <Link
              href={`/learn/${item.slug}`}
              className={`lesson-nav-item ${item.slug === lesson.slug ? "current" : item.status === "completed" ? "complete" : ""}`}
              key={item.id}
            >
              <span>{item.status === "completed" ? <CheckCircle2 size={16} /> : item.slug === lesson.slug ? <PlayCircle size={16} /> : <span className="lesson-dot" />}</span>
              {item.title}
            </Link>
          ))}
        </aside>
      </div>
    </div>
  );
}
