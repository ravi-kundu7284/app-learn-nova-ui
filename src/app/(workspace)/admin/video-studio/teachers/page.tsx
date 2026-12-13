"use client";
import { useCallback, useEffect, useState } from "react";
import { Plus } from "lucide-react";
import { PageHeading } from "@/components/ui";
import { VideoStudioNav } from "@/components/video-studio-nav";
import { apiRequest, VideoTeacherProfile, VideoVoiceProfile } from "@/lib/api";

export default function TeachersAndVoicesPage() {
  const [teachers, setTeachers] = useState<VideoTeacherProfile[]>([]);
  const [voices, setVoices] = useState<VideoVoiceProfile[]>([]);
  const [tName, setTName] = useState("");
  const [tSlug, setTSlug] = useState("");
  const [tAvatar, setTAvatar] = useState("");
  const [vName, setVName] = useState("");
  const [vLang, setVLang] = useState<"English" | "Hindi" | "Hinglish">("English");
  const [vId, setVId] = useState("en-IN-NeerjaNeural");
  const [error, setError] = useState("");

  const load = useCallback(() => {
    apiRequest<VideoTeacherProfile[]>("/videos/teachers").then(setTeachers).catch((e) => setError(e.message));
    apiRequest<VideoVoiceProfile[]>("/videos/voices").then(setVoices).catch(() => {});
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  async function addTeacher(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    try {
      await apiRequest("/videos/teachers", {
        method: "POST",
        body: JSON.stringify({
          name: tName,
          slug: tSlug || tName.toLowerCase().replace(/[^a-z0-9]+/g, "-"),
          provider: "heygen",
          external_avatar_id: tAvatar,
        }),
      });
      setTName("");
      setTSlug("");
      setTAvatar("");
      load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not add teacher.");
    }
  }

  async function addVoice(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    try {
      await apiRequest("/videos/voices", {
        method: "POST",
        body: JSON.stringify({
          name: vName,
          language: vLang,
          provider: "azure_speech",
          external_voice_id: vId,
          locale: vLang === "English" ? "en-IN" : "hi-IN",
        }),
      });
      setVName("");
      load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not add voice.");
    }
  }

  return (
    <div>
      <PageHeading
        eyebrow="CONSISTENT TEACHER IDENTITY & VOICES"
        title="AI Teachers & Voice Profiles"
        description="Maintain consistent human teacher avatars and multi-language neural voices across Learnova lessons."
      />
      <VideoStudioNav />
      {error && <div className="form-error">{error}</div>}

      <div className="settings-layout" style={{ maxWidth: "100%" }}>
        <section className="panel settings-panel">
          <h2>AI Teacher Profiles</h2>
          {teachers.map((t) => (
            <div key={t.id} className="dsa-example-box" style={{ marginBottom: 8 }}>
              <b>{t.name} ({t.provider})</b>
              <small>{t.persona_description}</small>
              <small>Avatar ID: {t.external_avatar_id || "default"} · Languages: {t.supported_languages.join(", ")}</small>
            </div>
          ))}
          <form onSubmit={addTeacher} style={{ marginTop: 14, display: "grid", gap: 10 }}>
            <input value={tName} onChange={(e) => setTName(e.target.value)} placeholder="Teacher Name" required />
            <input value={tAvatar} onChange={(e) => setTAvatar(e.target.value)} placeholder="Provider Avatar ID (e.g. HeyGen ID)" />
            <button className="btn btn-primary" type="submit"><Plus size={14} /> Add Teacher Profile</button>
          </form>
        </section>

        <section className="panel settings-panel">
          <h2>Voice Profiles</h2>
          {voices.map((v) => (
            <div key={v.id} className="dsa-example-box" style={{ marginBottom: 8 }}>
              <b>{v.name} — {v.language}</b>
              <small>{v.provider} · Voice: {v.external_voice_id} · Locale: {v.locale}</small>
            </div>
          ))}
          <form onSubmit={addVoice} style={{ marginTop: 14, display: "grid", gap: 10 }}>
            <input value={vName} onChange={(e) => setVName(e.target.value)} placeholder="Voice Display Name" required />
            <select value={vLang} onChange={(e) => setVLang(e.target.value as "English" | "Hindi" | "Hinglish")}>
              <option>English</option><option>Hindi</option><option>Hinglish</option>
            </select>
            <input value={vId} onChange={(e) => setVId(e.target.value)} placeholder="External Voice ID" required />
            <button className="btn btn-primary" type="submit"><Plus size={14} /> Add Voice Profile</button>
          </form>
        </section>
      </div>
    </div>
  );
}
