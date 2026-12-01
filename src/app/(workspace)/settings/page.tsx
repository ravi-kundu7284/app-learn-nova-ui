"use client";
import { useEffect, useState } from "react";
import { CheckCircle2, Sparkles } from "lucide-react";
import { PageHeading } from "@/components/ui";
import { apiRequest, LearnerBundle, PlanResponse } from "@/lib/api";

export default function Settings() {
  const [educationLevel, setEducationLevel] = useState("undergraduate");
  const [branch, setBranch] = useState("Computer Science");
  const [degree, setDegree] = useState("B.Tech");
  const [semester, setSemester] = useState("5");
  const [experienceLevel, setExperienceLevel] = useState("beginner");
  const [primaryGoal, setPrimaryGoal] = useState("");
  const [careerGoal, setCareerGoal] = useState("");
  const [lang, setLang] = useState("English");
  const [style, setStyle] = useState("step_by_step");
  const [minutes, setMinutes] = useState(45);
  const [budget, setBudget] = useState("free");
  const [plan, setPlan] = useState<"free" | "plus" | "scholarship">("free");
  const [scholarshipNote, setScholarshipNote] = useState("");
  const [statusMsg, setStatusMsg] = useState("");
  const [errorMsg, setErrorMsg] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    apiRequest<LearnerBundle>("/profile")
      .then((data) => {
        setEducationLevel(data.profile.education_level || "undergraduate");
        setBranch(data.profile.branch || "Computer Science");
        setDegree(data.profile.degree || "");
        setSemester(data.profile.semester ? String(data.profile.semester) : "");
        setExperienceLevel(data.profile.experience_level || "beginner");
        setPrimaryGoal(data.profile.primary_goal || "");
        setCareerGoal(data.profile.career_goal || "");
        setLang(data.preferences.preferred_language || "English");
        setStyle(data.preferences.explanation_style || "step_by_step");
        setMinutes(data.preferences.daily_study_minutes || 45);
        setBudget(data.preferences.budget_preference || "free");
      })
      .catch(() => {});

    apiRequest<PlanResponse>("/plans/me")
      .then((p) => {
        setPlan(p.plan);
        setScholarshipNote(p.scholarship_note || "");
      })
      .catch(() => {});
  }, []);

  async function saveProfile() {
    setSaving(true);
    setStatusMsg("");
    setErrorMsg("");
    try {
      await apiRequest<LearnerBundle>("/profile", {
        method: "PATCH",
        body: JSON.stringify({
          profile: {
            education_level: educationLevel,
            degree: degree || null,
            field_of_study: branch,
            branch,
            semester: semester ? Number(semester) : null,
            experience_level: experienceLevel,
            primary_goal: primaryGoal || null,
            career_goal: careerGoal || null,
          },
          preferences: {
            preferred_language: lang,
            explanation_style: style,
            daily_study_minutes: Number(minutes),
            budget_preference: budget,
          },
        }),
      });
      setStatusMsg("Your customization profile and AI preferences were saved.");
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Complete onboarding before saving profile.");
    } finally {
      setSaving(false);
    }
  }

  async function updatePlan(nextPlan: "free" | "plus" | "scholarship") {
    setStatusMsg("");
    setErrorMsg("");
    try {
      const updated = await apiRequest<PlanResponse>("/plans/me", {
        method: "POST",
        body: JSON.stringify({
          plan: nextPlan,
          scholarship_note: nextPlan === "scholarship" ? scholarshipNote || "Student financial aid request" : null,
        }),
      });
      setPlan(updated.plan);
      setStatusMsg(`Active plan updated to ${updated.plan.toUpperCase()}.`);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Could not update plan.");
    }
  }

  return (
    <div>
      <PageHeading
        eyebrow="TOTAL CUSTOMIZATION"
        title="Learning preferences & plan"
        description="Customize your branch, AI teaching style, daily pace, and free or affordable access tier."
      />
      {statusMsg && <div className="answer-feedback good" style={{ marginBottom: 16 }}><b><CheckCircle2 size={14} /> {statusMsg}</b></div>}
      {errorMsg && <div className="form-error">{errorMsg}</div>}

      <div className="settings-layout">
        <section className="panel settings-panel">
          <h2>Academic &amp; Branch Profile</h2>
          <p>Used to personalize roadmaps, hands-on Bytes, and AI explanations.</p>
          <label>Education level
            <select value={educationLevel} onChange={(e) => setEducationLevel(e.target.value)}>
              <option value="school">School</option>
              <option value="diploma">Diploma</option>
              <option value="undergraduate">Undergraduate</option>
              <option value="postgraduate">Postgraduate</option>
              <option value="working_professional">Working professional</option>
              <option value="independent_learner">Independent learner</option>
            </select>
          </label>
          <label>Branch / Discipline
            <select value={branch} onChange={(e) => setBranch(e.target.value)}>
              <option>Computer Science</option>
              <option>Information Technology</option>
              <option>Electronics</option>
              <option>Electrical</option>
              <option>Mechanical</option>
              <option>Civil</option>
              <option>Mathematics</option>
              <option>Business</option>
              <option>Commerce</option>
              <option>Science</option>
              <option>Other / Exploring</option>
            </select>
          </label>
          <label>Degree &amp; Semester
            <div className="onboarding-two-col">
              <input value={degree} onChange={(e) => setDegree(e.target.value)} placeholder="B.Tech / B.Sc" />
              <input type="number" min={1} max={12} value={semester} onChange={(e) => setSemester(e.target.value)} placeholder="Sem" />
            </div>
          </label>
          <label>Experience level
            <select value={experienceLevel} onChange={(e) => setExperienceLevel(e.target.value)}>
              <option value="beginner">Beginner</option>
              <option value="intermediate">Intermediate</option>
              <option value="advanced">Advanced</option>
            </select>
          </label>
          <label>Target career goal
            <input value={careerGoal} onChange={(e) => setCareerGoal(e.target.value)} placeholder="e.g. Software Engineer, Core Embedded Engineer" />
          </label>
          <button className="btn btn-primary" disabled={saving} onClick={saveProfile}>
            {saving ? "Saving…" : "Save profile & preferences"}
          </button>
        </section>

        <section className="panel settings-panel">
          <h2>AI Tutor &amp; Budget Preferences</h2>
          <p>Control how Learnova teaches and which tracks are recommended first.</p>
          <label>Preferred language
            <select value={lang} onChange={(e) => setLang(e.target.value)}>
              <option>English</option>
              <option>Hindi</option>
              <option>Hinglish</option>
            </select>
          </label>
          <label>Default AI explanation style
            <select value={style} onChange={(e) => setStyle(e.target.value)}>
              <option value="simple_language">Simple language</option>
              <option value="step_by_step">Step by step</option>
              <option value="examples_first">Examples first</option>
              <option value="visual">Visual explanations</option>
              <option value="socratic">Ask guiding questions</option>
            </select>
          </label>
          <label>Daily study budget (minutes)
            <select value={minutes} onChange={(e) => setMinutes(Number(e.target.value))}>
              <option value={15}>15 minutes</option>
              <option value={30}>30 minutes</option>
              <option value={45}>45 minutes</option>
              <option value={60}>1 hour</option>
              <option value={120}>2 hours</option>
            </select>
          </label>
          <label>Resource budget filter
            <select value={budget} onChange={(e) => setBudget(e.target.value)}>
              <option value="free">Free resources only (₹0)</option>
              <option value="affordable">Affordable student options</option>
              <option value="flexible">Flexible</option>
            </select>
          </label>

          <div className="plan-switcher">
            <div className="eyebrow"><Sparkles size={13} /> ACTIVE ACCESS TIER: {plan.toUpperCase()}</div>
            <p>Core learning tracks &amp; trending DSA are free forever. Need higher AI limits?</p>
            <div className="choice-grid">
              <button type="button" className={plan === "free" ? "choice selected" : "choice"} onClick={() => void updatePlan("free")}>
                Free Forever (₹0)
              </button>
              <button type="button" className={plan === "plus" ? "choice selected" : "choice"} onClick={() => void updatePlan("plus")}>
                Affordable Plus (₹149/mo)
              </button>
              <button type="button" className={plan === "scholarship" ? "choice selected" : "choice"} onClick={() => void updatePlan("scholarship")}>
                Student Scholarship (₹0)
              </button>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
