"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { BrainCircuit, ArrowRight, ArrowLeft, GraduationCap, Compass, Sparkles } from "lucide-react";
import { apiRequest, LearnerBundle } from "@/lib/api";
import { AuthMessage } from "@/components/auth-message";

const goals = [
  "Crack placements & trending DSA",
  "Build real Crio-style hands-on projects",
  "Do better in branch coursework",
  "Switch into software or product roles",
  "Explore a new skill at my own pace",
];
const levels = [
  { label: "School", value: "school" },
  { label: "Diploma", value: "diploma" },
  { label: "Undergraduate", value: "undergraduate" },
  { label: "Postgraduate", value: "postgraduate" },
  { label: "Working professional", value: "working_professional" },
  { label: "Independent learner", value: "independent_learner" },
];
const experienceLevels = [
  { label: "Beginner", value: "beginner" },
  { label: "Intermediate", value: "intermediate" },
  { label: "Advanced", value: "advanced" },
];
const times = [
  { label: "15 minutes", value: 15 },
  { label: "30 minutes", value: 30 },
  { label: "1 hour", value: 60 },
  { label: "2 hours", value: 120 },
  { label: "More than 2 hours", value: 180 },
];
const formatsList = [
  { label: "Hands-on practice", value: "practice" },
  { label: "Mini-projects", value: "project" },
  { label: "Text bytes", value: "text" },
  { label: "Visual diagrams", value: "diagram" },
  { label: "Video walkthroughs", value: "video" },
] as const;

export default function Onboarding() {
  const router = useRouter();
  const [step, setStep] = useState(1);
  const [level, setLevel] = useState("undergraduate");
  const [degree, setDegree] = useState("B.Tech");
  const [branch, setBranch] = useState("Computer Science");
  const [semester, setSemester] = useState("5");
  const [experience, setExperience] = useState("beginner");
  const [goal, setGoal] = useState(goals[0]);
  const [careerGoal, setCareerGoal] = useState("Software / Product Builder");
  const [time, setTime] = useState(60);
  const [language, setLanguage] = useState("English");
  const [budget, setBudget] = useState("free");
  const [style, setStyle] = useState("step_by_step");
  const [formats, setFormats] = useState<string[]>(["practice", "project", "text"]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!localStorage.getItem("learnova_access_token")) router.replace("/login");
  }, [router]);

  function toggleFormat(val: string) {
    setFormats((prev) =>
      prev.includes(val) ? (prev.length > 1 ? prev.filter((item) => item !== val) : prev) : [...prev, val]
    );
  }

  async function finish() {
    setLoading(true);
    setError("");
    try {
      await apiRequest<LearnerBundle>("/onboarding", {
        method: "POST",
        body: JSON.stringify({
          profile: {
            education_level: level,
            degree: degree.trim() || null,
            field_of_study: branch,
            branch,
            semester: semester ? Number(semester) : null,
            experience_level: experience,
            primary_goal: goal,
            career_goal: careerGoal.trim() || null,
            interests: [branch, "DSA", "Hands-on Projects"],
          },
          preferences: {
            preferred_language: language,
            explanation_style: style,
            daily_study_minutes: time,
            budget_preference: budget,
            content_formats: formats,
          },
        }),
      });
      router.replace("/dashboard");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not save your learning profile.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="onboarding-page">
      <header>
        <Link href="/" className="brand"><span className="brand-mark"><BrainCircuit /></span>learnova</Link>
        <span>TOTAL CUSTOMIZATION FOR YOUR BRANCH</span>
      </header>
      <div className="onboarding-card">
        <div className="onboarding-progress"><i style={{ width: `${step * 33.33}%` }} /></div>
        <div className="onboarding-step">STEP {step} OF 3</div>

        {step === 1 ? (
          <>
            <div className="onboarding-icon"><GraduationCap /></div>
            <h1>Tell us about your<br />branch &amp; level.</h1>
            <p>Learnova adapts projects, DSA problems, and explanations to your discipline.</p>
            <label>Where are you in your learning journey?</label>
            <div className="choice-grid">
              {levels.map((x) => (
                <button type="button" className={level === x.value ? "choice selected" : "choice"} onClick={() => setLevel(x.value)} key={x.value}>
                  {x.label}
                </button>
              ))}
            </div>
            <label>Branch / Discipline</label>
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
            <div className="onboarding-two-col">
              <div>
                <label>Degree / Program</label>
                <input value={degree} onChange={(e) => setDegree(e.target.value)} placeholder="B.Tech / B.Sc / MBA" />
              </div>
              <div>
                <label>Semester (optional)</label>
                <input type="number" min={1} max={12} value={semester} onChange={(e) => setSemester(e.target.value)} />
              </div>
            </div>
            <label>Current experience level</label>
            <div className="choice-grid">
              {experienceLevels.map((x) => (
                <button type="button" className={experience === x.value ? "choice selected" : "choice"} onClick={() => setExperience(x.value)} key={x.value}>
                  {x.label}
                </button>
              ))}
            </div>
          </>
        ) : step === 2 ? (
          <>
            <div className="onboarding-icon"><Compass /></div>
            <h1>What would you<br />like to build?</h1>
            <p>Choose your primary outcome so AI builds the right Crio-style roadmap.</p>
            <div className="goal-list">
              {goals.map((x) => (
                <button type="button" className={goal === x ? "goal-choice selected" : "goal-choice"} key={x} onClick={() => setGoal(x)}>
                  <span>{x}</span><i>{goal === x ? "✓" : "+"}</i>
                </button>
              ))}
            </div>
            <label>Target career or skill role</label>
            <input value={careerGoal} onChange={(e) => setCareerGoal(e.target.value)} placeholder="e.g. Backend Engineer, Embedded Developer, Product Analyst" />
          </>
        ) : (
          <>
            <div className="onboarding-icon"><Sparkles /></div>
            <h1>Customize your<br />pace &amp; budget.</h1>
            <p>Core learning stays ₹0 forever. We tune recommendations to your time and budget.</p>
            <label>Daily study time</label>
            <div className="choice-grid">
              {times.map((x) => (
                <button type="button" className={time === x.value ? "choice selected" : "choice"} onClick={() => setTime(x.value)} key={x.value}>
                  {x.label}
                </button>
              ))}
            </div>
            <label>Preferred learning language</label>
            <select value={language} onChange={(e) => setLanguage(e.target.value)}>
              <option>English</option>
              <option>Hindi</option>
              <option>Hinglish</option>
            </select>
            <label>AI teaching style</label>
            <select value={style} onChange={(e) => setStyle(e.target.value)}>
              <option value="step_by_step">Step by step</option>
              <option value="simple_language">Simple language</option>
              <option value="examples_first">Examples first</option>
              <option value="visual">Visual explanations</option>
              <option value="socratic">Ask me guiding questions</option>
            </select>
            <label>Preferred learning formats</label>
            <div className="choice-grid">
              {formatsList.map((f) => (
                <button type="button" className={formats.includes(f.value) ? "choice selected" : "choice"} onClick={() => toggleFormat(f.value)} key={f.value}>
                  {f.label}
                </button>
              ))}
            </div>
            <label>Budget preference</label>
            <select value={budget} onChange={(e) => setBudget(e.target.value)}>
              <option value="free">Free resources only (₹0)</option>
              <option value="affordable">Affordable student options</option>
              <option value="flexible">Flexible</option>
            </select>
            <div className="onboarding-summary">
              <b>Your personalized setup</b>
              <span>{branch} ({degree || level}{semester ? `, Sem ${semester}` : ""}) · {experience}</span>
              <span>{careerGoal || goal} · {times.find((x) => x.value === time)?.label}/day · {budget}</span>
            </div>
          </>
        )}

        <AuthMessage message={error} />
        <div className="onboarding-actions">
          {step > 1 && (
            <button className="btn btn-soft" type="button" onClick={() => setStep(step - 1)}>
              <ArrowLeft size={15} /> Back
            </button>
          )}
          {step < 3 ? (
            <button className="btn btn-primary" type="button" onClick={() => setStep(step + 1)}>
              Continue <ArrowRight size={15} />
            </button>
          ) : (
            <button className="btn btn-primary" type="button" disabled={loading} onClick={finish}>
              {loading ? "Saving profile…" : "Build my personalized roadmap"} <ArrowRight size={15} />
            </button>
          )}
        </div>
      </div>
      <footer>CHANGE YOUR BRANCH, PACE, OR BUDGET ANYTIME IN SETTINGS.</footer>
    </div>
  );
}
