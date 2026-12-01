"use client";
import { useCallback, useEffect, useState } from "react";
import { Brain, Code2, Sparkles, Play, Send, Lightbulb, CheckCircle2, Flame } from "lucide-react";
import { PageHeading } from "@/components/ui";
import { apiRequest, ContentDraft, DSACodeRunResponse, DSAProblemDetail, DSAProblemSummary } from "@/lib/api";

export default function Practice() {
  const [problems, setProblems] = useState<DSAProblemSummary[]>([]);
  const [selectedSlug, setSelectedSlug] = useState<string>("");
  const [detail, setDetail] = useState<DSAProblemDetail | null>(null);
  const [code, setCode] = useState("");
  const [patternFilter, setPatternFilter] = useState("All");
  const [diffFilter, setDiffFilter] = useState("all");
  const [runOutcome, setRunOutcome] = useState<DSACodeRunResponse | null>(null);
  const [hintText, setHintText] = useState("");
  const [hintLevel, setHintLevel] = useState(0);
  const [running, setRunning] = useState(false);
  const [error, setError] = useState("");

  // AI Trending DSA Generator state
  const [showGen, setShowGen] = useState(false);
  const [genTopic, setGenTopic] = useState("Subarray Sum Equals K");
  const [genPattern, setGenPattern] = useState("Prefix Sum + Hash Map");
  const [genDiff, setGenDiff] = useState<"easy" | "medium" | "hard">("medium");
  const [generating, setGenerating] = useState(false);
  const [genDraft, setGenDraft] = useState<ContentDraft | null>(null);

  const loadProblems = useCallback(() => {
    const params = new URLSearchParams({ trending: "true" });
    if (patternFilter !== "All") params.set("pattern", patternFilter);
    if (diffFilter !== "all") params.set("difficulty", diffFilter);
    apiRequest<DSAProblemSummary[]>(`/dsa/problems?${params.toString()}`)
      .then((list) => {
        setProblems(list);
        if (!selectedSlug && list.length > 0) setSelectedSlug(list[0].slug);
      })
      .catch((err) => setError(err instanceof Error ? err.message : "Could not load DSA problems."));
  }, [patternFilter, diffFilter, selectedSlug]);

  useEffect(() => {
    loadProblems();
  }, [loadProblems]);

  useEffect(() => {
    if (!selectedSlug) return;
    setRunOutcome(null);
    setHintText("");
    setHintLevel(0);
    setError("");
    apiRequest<DSAProblemDetail>(`/dsa/problems/${selectedSlug}`)
      .then((p) => {
        setDetail(p);
        setCode(p.starter_code?.python || `def ${p.function_name}():\n    pass\n`);
      })
      .catch((err) => setError(err instanceof Error ? err.message : "Could not load problem."));
  }, [selectedSlug]);

  async function execute(mode: "run" | "submit") {
    if (!detail || running) return;
    setRunning(true);
    setError("");
    try {
      const res = await apiRequest<DSACodeRunResponse>(`/dsa/problems/${detail.slug}/${mode}`, {
        method: "POST",
        body: JSON.stringify({ language: "python", code }),
      });
      setRunOutcome(res);
      if (mode === "submit" && res.verdict === "accepted") {
        loadProblems();
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Execution failed.");
    } finally {
      setRunning(false);
    }
  }

  async function revealNextHint() {
    if (!detail) return;
    const nextLvl = Math.min(3, hintLevel + 1);
    try {
      const res = await apiRequest<{ hint_level: number; hint: string }>(`/dsa/problems/${detail.slug}/hint`, {
        method: "POST",
        body: JSON.stringify({ hint_level: nextLvl }),
      });
      setHintLevel(res.hint_level);
      setHintText(res.hint);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not fetch hint.");
    }
  }

  async function generateTrendingDraft(e: React.FormEvent) {
    e.preventDefault();
    setGenerating(true);
    setError("");
    setGenDraft(null);
    try {
      const draft = await apiRequest<ContentDraft>("/ai/generate-dsa", {
        method: "POST",
        body: JSON.stringify({
          topic: genTopic,
          pattern: genPattern,
          difficulty: genDiff,
          branch: "Computer Science",
        }),
      });
      setGenDraft(draft);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not generate AI DSA problem.");
    } finally {
      setGenerating(false);
    }
  }

  return (
    <div>
      <PageHeading
        eyebrow="TRENDING DSA & AI PRACTICE STUDIO"
        title="Learn by solving"
        description="Practice trending interview patterns with isolated test execution, progressive AI hints, and AI-generated challenges."
        action={
          <button className="btn btn-primary" onClick={() => setShowGen(!showGen)}>
            <Sparkles size={15} /> Generate Trending DSA Question
          </button>
        }
      />

      <div className="practice-types">
        <div><span className="practice-icon blue"><Flame /></span><b>Trending 2026 DSA</b><small>Most-asked placement patterns</small></div>
        <div><span className="practice-icon violet"><Code2 /></span><b>Isolated Test Runner</b><small>Sample &amp; hidden verification</small></div>
        <div><span className="practice-icon orange"><Brain /></span><b>3-Level AI Hints</b><small>Nudge without spoiling answers</small></div>
      </div>

      {showGen && (
        <form className="panel gen-dsa-panel" onSubmit={generateTrendingDraft}>
          <div className="panel-heading">
            <div><h2>AI Trending DSA Generator</h2><p>Creates a structured DSA challenge + automatically tests the reference solution before admin publishing.</p></div>
          </div>
          <div className="customizer-grid">
            <label>Problem Topic
              <input value={genTopic} onChange={(e) => setGenTopic(e.target.value)} required />
            </label>
            <label>Pattern
              <input value={genPattern} onChange={(e) => setGenPattern(e.target.value)} required />
            </label>
            <label>Difficulty
              <select value={genDiff} onChange={(e) => setGenDiff(e.target.value as "easy" | "medium" | "hard")}>
                <option value="easy">Easy</option>
                <option value="medium">Medium</option>
                <option value="hard">Hard</option>
              </select>
            </label>
          </div>
          <button className="btn btn-primary" type="submit" disabled={generating}>
            <Sparkles size={15} /> {generating ? "Generating & verifying tests…" : "Generate & verify draft"}
          </button>
          {genDraft && (
            <div className={`answer-feedback ${genDraft.validation_status === "passed" ? "good" : "try-again"}`}>
              <b>Draft created: {String(genDraft.payload_json.title || genDraft.topic)}</b>
              <p>Validation: {genDraft.validation_status.toUpperCase()} — {genDraft.validation_log} (Queued in Admin Review)</p>
            </div>
          )}
        </form>
      )}

      <div className="dsa-filters">
        <div className="filter-pills">
          {["All", "Sliding Window", "Two Pointers", "Hash Map", "Monotonic Stack", "Dynamic Programming"].map((p) => (
            <button key={p} className={patternFilter === p ? "selected" : ""} onClick={() => setPatternFilter(p)}>
              {p}
            </button>
          ))}
        </div>
        <div className="filter-pills">
          {["all", "easy", "medium", "hard"].map((d) => (
            <button key={d} className={diffFilter === d ? "selected" : ""} onClick={() => setDiffFilter(d)}>
              {d.toUpperCase()}
            </button>
          ))}
        </div>
      </div>

      {error && <div className="form-error">{error}</div>}

      <div className="dsa-studio-grid">
        <aside className="panel dsa-list-panel">
          <div className="panel-heading"><div><h2>Trending bank</h2><p>{problems.length} problems</p></div></div>
          <div className="dsa-problem-list">
            {problems.map((p) => (
              <button
                key={p.id}
                onClick={() => setSelectedSlug(p.slug)}
                className={`dsa-list-item ${selectedSlug === p.slug ? "active" : ""}`}
              >
                <div>
                  <b>{p.title}</b>
                  <small>{p.pattern} · {p.difficulty.toUpperCase()} · {p.expected_time_complexity}</small>
                </div>
                {p.solved && <CheckCircle2 size={16} className="solved-icon" />}
              </button>
            ))}
          </div>
        </aside>

        {detail && (
          <section className="panel dsa-workspace">
            <div className="dsa-workspace-head">
              <div>
                <div className="eyebrow">{detail.pattern.toUpperCase()} · {detail.difficulty.toUpperCase()} · {detail.trend_tags.join(" · ")}</div>
                <h2>{detail.title}</h2>
              </div>
              <button className="btn btn-soft" onClick={() => void revealNextHint()}>
                <Lightbulb size={15} /> Hint ({hintLevel}/{detail.hints_count || 3})
              </button>
            </div>

            <p className="dsa-statement">{detail.statement_md}</p>
            {detail.constraints_md && <pre className="dsa-constraints">{detail.constraints_md}</pre>}

            <div className="dsa-examples">
              {detail.examples.map((ex, i) => (
                <div className="dsa-example-box" key={i}>
                  <b>Example {i + 1}</b>
                  <code>Input: {ex.input}</code>
                  <code>Output: {ex.output}</code>
                  {ex.explanation && <small>{ex.explanation}</small>}
                </div>
              ))}
            </div>

            {hintText && (
              <div className="lesson-callout">
                <Lightbulb size={17} />
                <div><b>Progressive Hint {hintLevel}</b><p>{hintText}</p></div>
              </div>
            )}

            <label className="editor-label">Python 3 Solution (target: {detail.expected_time_complexity} time, {detail.expected_space_complexity} space)</label>
            <textarea
              className="code-textarea"
              rows={11}
              value={code}
              onChange={(e) => setCode(e.target.value)}
              spellCheck={false}
            />

            <div className="dsa-actions">
              <button className="btn btn-soft" disabled={running} onClick={() => void execute("run")}>
                <Play size={14} /> {running ? "Running…" : "Run sample tests"}
              </button>
              <button className="btn btn-primary" disabled={running} onClick={() => void execute("submit")}>
                <Send size={14} /> Submit full suite
              </button>
            </div>

            {runOutcome && (
              <div className={`answer-feedback ${runOutcome.verdict === "accepted" ? "good" : "try-again"}`}>
                <b>{runOutcome.verdict.toUpperCase()} · {runOutcome.passed_tests}/{runOutcome.total_tests} passed ({runOutcome.runtime_ms}ms)</b>
                <p>{runOutcome.feedback}</p>
                <div className="test-cases-grid">
                  {runOutcome.cases.map((c) => (
                    <div key={c.index} className={`case-pill ${c.passed ? "pass" : "fail"}`}>
                      <b>Case #{c.index}: {c.passed ? "PASS" : "FAIL"}</b>
                      <small>Input: {c.input_preview} | Expected: {c.expected_preview} | Got: {c.error || c.actual_preview}</small>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </section>
        )}
      </div>
    </div>
  );
}
