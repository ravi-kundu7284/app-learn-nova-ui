"use client";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import {
  Users, BookOpen, FileCheck2, Sparkles, CheckCircle2, XCircle,
  RefreshCw, Film, KeyRound, Activity, Cpu, Trash2, PlugZap, Coins
} from "lucide-react";
import { PageHeading } from "@/components/ui";
import {
  AdminAIConfig,
  AdminAIConfigTestResponse,
  AdminAIUsageReport,
  AdminOverview,
  apiRequest,
  ContentDraft,
} from "@/lib/api";

const PROVIDER_PRESETS: Record<string, { baseUrl: string; model: string }> = {
  openai: { baseUrl: "https://api.openai.com/v1", model: "gpt-4o-mini" },
  openrouter: { baseUrl: "https://openrouter.ai/api/v1", model: "openai/gpt-4o-mini" },
  groq: { baseUrl: "https://api.groq.com/openai/v1", model: "llama-3.3-70b-versatile" },
  custom: { baseUrl: "https://api.openai.com/v1", model: "gpt-4o-mini" },
};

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

  // Admin AI Integration configuration
  const [aiConfig, setAiConfig] = useState<AdminAIConfig | null>(null);
  const [provider, setProvider] = useState("openai");
  const [baseUrl, setBaseUrl] = useState("https://api.openai.com/v1");
  const [model, setModel] = useState("gpt-4o-mini");
  const [apiKeyInput, setApiKeyInput] = useState("");
  const [aiActive, setAiActive] = useState(true);
  const [savingAi, setSavingAi] = useState(false);
  const [testingAi, setTestingAi] = useState(false);
  const [testResult, setTestResult] = useState<AdminAIConfigTestResponse | null>(null);

  // Per-user AI usage analytics
  const [usageDays, setUsageDays] = useState(30);
  const [usageReport, setUsageReport] = useState<AdminAIUsageReport | null>(null);

  const loadAiConfig = useCallback(() => {
    apiRequest<AdminAIConfig>("/admin/ai-config")
      .then((cfg) => {
        setAiConfig(cfg);
        setProvider(cfg.provider || "openai");
        setBaseUrl(cfg.base_url || "https://api.openai.com/v1");
        setModel(cfg.model || "gpt-4o-mini");
        setAiActive(cfg.is_active);
      })
      .catch(() => {});
  }, []);

  const loadUsageReport = useCallback((days: number) => {
    apiRequest<AdminAIUsageReport>(`/admin/ai-usage?days=${days}`)
      .then(setUsageReport)
      .catch(() => {});
  }, []);

  const loadAdminData = useCallback(() => {
    apiRequest<AdminOverview>("/admin/overview").then(setOverview).catch((err) => {
      setError(err instanceof Error ? err.message : "Admin access required.");
    });
    apiRequest<ContentDraft[]>("/admin/drafts").then(setDrafts).catch(() => {});
    loadAiConfig();
    loadUsageReport(usageDays);
  }, [loadAiConfig, loadUsageReport, usageDays]);

  useEffect(() => {
    loadAdminData();
  }, [loadAdminData]);

  function onProviderChange(nextProvider: string) {
    setProvider(nextProvider);
    const preset = PROVIDER_PRESETS[nextProvider];
    if (preset) {
      setBaseUrl(preset.baseUrl);
      setModel(preset.model);
    }
  }

  async function saveAiSettings(e: React.FormEvent) {
    e.preventDefault();
    setSavingAi(true);
    setError("");
    setBanner("");
    try {
      const updated = await apiRequest<AdminAIConfig>("/admin/ai-config", {
        method: "PUT",
        body: JSON.stringify({
          provider,
          base_url: baseUrl,
          model,
          api_key: apiKeyInput.trim() || undefined,
          is_active: aiActive,
        }),
      });
      setAiConfig(updated);
      setApiKeyInput("");
      setBanner(`AI configuration saved (${updated.provider} · ${updated.model}, source: ${updated.source}).`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not save AI configuration.");
    } finally {
      setSavingAi(false);
    }
  }

  async function testAiSettings() {
    setTestingAi(true);
    setError("");
    setBanner("");
    setTestResult(null);
    try {
      const res = await apiRequest<AdminAIConfigTestResponse>("/admin/ai-config/test", {
        method: "POST",
        body: JSON.stringify({
          provider,
          base_url: baseUrl,
          model,
          api_key: apiKeyInput.trim() || undefined,
        }),
      });
      setTestResult(res);
      setBanner(`AI connection succeeded in ${res.latency_ms} ms (${res.model}).`);
      loadUsageReport(usageDays);
    } catch (err) {
      setError(err instanceof Error ? err.message : "AI connection test failed.");
    } finally {
      setTestingAi(false);
    }
  }

  async function clearDbKey() {
    setSavingAi(true);
    setError("");
    setBanner("");
    try {
      const res = await apiRequest<AdminAIConfig>("/admin/ai-config/key", { method: "DELETE" });
      setAiConfig(res);
      setApiKeyInput("");
      setTestResult(null);
      setBanner("Stored database API key cleared.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not clear stored API key.");
    } finally {
      setSavingAi(false);
    }
  }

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
        description="Configure OpenAI / LLM integration, monitor per-user AI usage, and verify AI-generated drafts before publishing."
        action={<Link href="/admin/video-studio" className="btn btn-primary"><Film size={15} /> AI Video Studio</Link>}
      />

      {error && <div className="form-error">{error}</div>}
      {banner && <div className="answer-feedback good" style={{ marginBottom: 16 }}><b>{banner}</b></div>}

      <div className="metric-row four">
        <div className="metric-card"><Users /><b>{overview?.total_learners ?? 0}</b><span>Registered learners</span></div>
        <div className="metric-card"><BookOpen /><b>{overview?.published_tracks ?? 0}</b><span>Published tracks</span></div>
        <div className="metric-card"><FileCheck2 /><b>{overview?.drafts_pending_review ?? 0}</b><span>Drafts awaiting review</span></div>
        <div className="metric-card"><Sparkles /><b>{overview?.ai_turns_today ?? 0}</b><span>AI tutor turns today</span></div>
      </div>

      <form className="panel gen-dsa-panel" onSubmit={saveAiSettings} style={{ marginBottom: 20 }}>
        <div className="panel-heading" style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12, flexWrap: "wrap" }}>
          <div>
            <h2><KeyRound size={17} style={{ verticalAlign: "text-bottom", marginRight: 6 }} />OpenAI &amp; AI Provider Integration</h2>
            <p>Manage server-side API credentials securely (encrypted at rest; raw keys are never returned to the browser).</p>
          </div>
          <span className="status-pill">
            {aiConfig?.configured
              ? `Configured (${aiConfig.source === "admin_db" ? "Admin DB" : ".env fallback"}${aiConfig.masked_api_key ? ` · ${aiConfig.masked_api_key}` : ""})`
              : "Not configured"}
          </span>
        </div>

        <div className="customizer-grid">
          <label>
            Provider
            <select value={provider} onChange={(e) => onProviderChange(e.target.value)}>
              <option value="openai">OpenAI</option>
              <option value="openrouter">OpenRouter</option>
              <option value="groq">Groq</option>
              <option value="custom">Custom OpenAI-compatible</option>
            </select>
          </label>
          <label>
            Base URL
            <input value={baseUrl} onChange={(e) => setBaseUrl(e.target.value)} placeholder="https://api.openai.com/v1" required />
          </label>
          <label>
            Model
            <input value={model} onChange={(e) => setModel(e.target.value)} placeholder="gpt-4o-mini" required />
          </label>
          <label>
            API Key {aiConfig?.has_db_key ? `(saved: ${aiConfig.masked_api_key})` : ""}
            <input
              type="password"
              autoComplete="new-password"
              value={apiKeyInput}
              onChange={(e) => setApiKeyInput(e.target.value)}
              placeholder={aiConfig?.has_db_key ? "Leave blank to keep existing key" : "sk-proj-..."}
            />
          </label>
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap", marginBottom: 12 }}>
          <label style={{ display: "inline-flex", alignItems: "center", gap: 8, margin: 0 }}>
            <input type="checkbox" checked={aiActive} onChange={(e) => setAiActive(e.target.checked)} style={{ width: "auto" }} />
            <span>Enable Admin DB configuration override</span>
          </label>
          <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginLeft: "auto" }}>
            {["gpt-4o-mini", "gpt-4.1-mini", "gpt-4o"].map((presetModel) => (
              <button
                key={presetModel}
                type="button"
                className="btn btn-soft"
                style={{ padding: "5px 10px", fontSize: 12 }}
                onClick={() => setModel(presetModel)}
              >
                {presetModel}
              </button>
            ))}
          </div>
        </div>

        <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
          <button className="btn btn-primary" type="submit" disabled={savingAi || testingAi}>
            <KeyRound size={15} /> {savingAi ? "Saving…" : "Save AI Config"}
          </button>
          <button className="btn btn-soft" type="button" onClick={() => void testAiSettings()} disabled={savingAi || testingAi}>
            <PlugZap size={15} /> {testingAi ? "Testing…" : "Test Connection"}
          </button>
          {aiConfig?.has_db_key && (
            <button className="btn btn-soft" type="button" onClick={() => void clearDbKey()} disabled={savingAi || testingAi}>
              <Trash2 size={15} /> Clear DB Key
            </button>
          )}
        </div>

        {testResult && (
          <div className="answer-feedback good" style={{ marginTop: 12 }}>
            <b>Connection OK</b> · Model: {testResult.model} · Latency: {testResult.latency_ms} ms · Tokens: {testResult.total_tokens} · Reply: &ldquo;{testResult.reply_preview}&rdquo;
          </div>
        )}
      </form>

      <section className="panel admin-table" style={{ marginBottom: 20 }}>
        <div className="panel-heading" style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12, flexWrap: "wrap" }}>
          <div>
            <h2><Activity size={17} style={{ verticalAlign: "text-bottom", marginRight: 6 }} />User AI Usage &amp; Cost Analytics</h2>
            <p>Token consumption, AI tutor turns, generations, and calculated cost per learner.</p>
          </div>
          <label style={{ display: "inline-flex", alignItems: "center", gap: 8, margin: 0 }}>
            <span>Window</span>
            <select
              value={usageDays}
              onChange={(e) => {
                const nextDays = Number(e.target.value);
                setUsageDays(nextDays);
                loadUsageReport(nextDays);
              }}
              style={{ width: "auto" }}
            >
              <option value={7}>Last 7 days</option>
              <option value={30}>Last 30 days</option>
              <option value={90}>Last 90 days</option>
            </select>
          </label>
        </div>

        <div className="metric-row four" style={{ marginBottom: 14 }}>
          <div className="metric-card"><Sparkles /><b>{usageReport?.total_requests ?? 0}</b><span>AI requests ({usageDays}d)</span></div>
          <div className="metric-card"><Cpu /><b>{(usageReport?.total_tokens ?? 0).toLocaleString()}</b><span>Total tokens</span></div>
          <div className="metric-card"><Coins /><b>${(usageReport?.total_cost_usd ?? 0).toFixed(4)} / ₹{(usageReport?.total_cost_inr ?? 0).toFixed(2)}</b><span>Estimated AI cost</span></div>
          <div className="metric-card"><Users /><b>{usageReport?.active_ai_users ?? 0} / {usageReport?.total_users ?? 0}</b><span>Active AI users</span></div>
        </div>

        {usageReport && usageReport.by_operation.length > 0 && (
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 14 }}>
            {usageReport.by_operation.map((op) => (
              <span key={op.operation} className="status-pill">
                {op.operation}: {op.requests_count} req · {op.total_tokens.toLocaleString()} tok · ₹{op.estimated_cost_inr.toFixed(2)}
              </span>
            ))}
          </div>
        )}

        <div className="table-scroll">
          <table>
            <thead>
              <tr>
                <th>USER</th>
                <th>ROLE / PLAN</th>
                <th>REQUESTS</th>
                <th>TUTOR TURNS</th>
                <th>GENERATIONS</th>
                <th>TOKENS (IN / OUT / TOTAL)</th>
                <th>EST. COST</th>
                <th>LAST ACTIVE</th>
              </tr>
            </thead>
            <tbody>
              {(usageReport?.users ?? []).map((u) => (
                <tr key={u.user_id}>
                  <td><b>{u.full_name}</b><br /><small>{u.email}</small></td>
                  <td><span className="status-pill">{u.role} · {u.plan}</span></td>
                  <td>{u.requests_count}</td>
                  <td>{u.tutor_turns}</td>
                  <td>{u.generations_count}</td>
                  <td>
                    {u.prompt_tokens.toLocaleString()} / {u.completion_tokens.toLocaleString()} / <b>{u.total_tokens.toLocaleString()}</b>
                  </td>
                  <td>${u.estimated_cost_usd.toFixed(4)}<br /><small>₹{u.estimated_cost_inr.toFixed(2)}</small></td>
                  <td>{u.last_active_at ? new Date(u.last_active_at).toLocaleString() : "—"}</td>
                </tr>
              ))}
              {(!usageReport || usageReport.users.length === 0) && (
                <tr>
                  <td colSpan={8}><small>No users registered yet.</small></td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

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
