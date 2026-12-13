"use client";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Sparkles, ArrowRight } from "lucide-react";
import { PageHeading } from "@/components/ui";
import { VideoStudioNav } from "@/components/video-studio-nav";
import { apiRequest, VideoCatalogOptions, VideoProjectSummary } from "@/lib/api";

const branches = [
  "Computer Science",
  "Java & Spring Boot",
  "Python & DSA",
  "Artificial Intelligence",
  "Electronics",
  "Mechanical",
  "Mathematics",
  "Science",
  "Business",
];

export default function CreateVideoProject() {
  const router = useRouter();
  const [options, setOptions] = useState<VideoCatalogOptions | null>(null);
  const [branch, setBranch] = useState("Computer Science");
  const [lessonId, setLessonId] = useState("");
  const [topic, setTopic] = useState("");
  const [duration, setDuration] = useState<15 | 30>(15);
  const [languages, setLanguages] = useState<string[]>(["English", "Hindi", "Hinglish"]);
  const [teacherId, setTeacherId] = useState("");
  const [voiceId, setVoiceId] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    apiRequest<VideoCatalogOptions>("/videos/catalog-options")
      .then((opts) => {
        setOptions(opts);
        if (opts.lessons[0]) {
          setLessonId(opts.lessons[0].id);
          setTopic(opts.lessons[0].title);
        }
        if (opts.teachers[0]) setTeacherId(opts.teachers[0].id);
        if (opts.voices[0]) setVoiceId(opts.voices[0].id);
      })
      .catch((err) => setError(err instanceof Error ? err.message : "Could not load catalog options."));
  }, []);

  function toggleLang(lang: string) {
    setLanguages((prev) =>
      prev.includes(lang) ? (prev.length > 1 ? prev.filter((x) => x !== lang) : prev) : [...prev, lang]
    );
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!lessonId || !topic.trim()) return;
    setSubmitting(true);
    setError("");
    try {
      const created = await apiRequest<VideoProjectSummary>("/videos/projects", {
        method: "POST",
        body: JSON.stringify({
          lesson_id: lessonId,
          branch,
          topic: topic.trim(),
          target_duration_minutes: duration,
          target_languages: languages,
          teacher_profile_id: teacherId || null,
          voice_profile_id: voiceId || null,
        }),
      });
      router.push(`/admin/video-studio/${created.id}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not create video project.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div>
      <PageHeading
        eyebrow="STEP 1 · CREATE VIDEO LESSON"
        title="New AI Video Lesson"
        description="Link an existing Learnova lesson, select languages, AI teacher, voice, and target duration to build a costed production plan."
      />
      <VideoStudioNav />
      {error && <div className="form-error">{error}</div>}

      <form className="panel settings-panel" style={{ maxWidth: 780 }} onSubmit={submit}>
        <label>Academic Branch / Subject
          <select value={branch} onChange={(e) => setBranch(e.target.value)}>
            {branches.map((b) => <option key={b}>{b}</option>)}
          </select>
        </label>

        <label>Existing Learnova Lesson
          <select
            value={lessonId}
            onChange={(e) => {
              setLessonId(e.target.value);
              const found = options?.lessons.find((l) => l.id === e.target.value);
              if (found && !topic) setTopic(found.title);
            }}
            required
          >
            {(options?.lessons || []).map((l) => (
              <option key={l.id} value={l.id}>{l.title} ({l.slug})</option>
            ))}
          </select>
        </label>

        <label>Lesson Video Topic
          <input value={topic} onChange={(e) => setTopic(e.target.value)} placeholder="e.g. Recursion & Call Stack Mastery" required />
        </label>

        <label>Target Duration
          <div className="choice-grid">
            {[15, 30].map((d) => (
              <button
                type="button"
                key={d}
                className={duration === d ? "choice selected" : "choice"}
                onClick={() => setDuration(d as 15 | 30)}
              >
                {d} minutes (~{d * 135} words)
              </button>
            ))}
          </div>
        </label>

        <label>Target Languages
          <div className="choice-grid">
            {["English", "Hindi", "Hinglish"].map((lang) => (
              <button
                type="button"
                key={lang}
                className={languages.includes(lang) ? "choice selected" : "choice"}
                onClick={() => toggleLang(lang)}
              >
                {lang}
              </button>
            ))}
          </div>
        </label>

        <div className="onboarding-two-col">
          <label>AI Human Teacher
            <select value={teacherId} onChange={(e) => setTeacherId(e.target.value)}>
              {(options?.teachers || []).map((t) => (
                <option key={t.id} value={t.id}>{t.name} ({t.provider})</option>
              ))}
            </select>
          </label>
          <label>Default Voice Profile
            <select value={voiceId} onChange={(e) => setVoiceId(e.target.value)}>
              {(options?.voices || []).map((v) => (
                <option key={v.id} value={v.id}>{v.name} — {v.language}</option>
              ))}
            </select>
          </label>
        </div>

        <button className="btn btn-primary" type="submit" disabled={submitting} style={{ marginTop: 16 }}>
          <Sparkles size={15} /> {submitting ? "Generating production plan…" : "Create project & production plan"} <ArrowRight size={15} />
        </button>
      </form>
    </div>
  );
}
