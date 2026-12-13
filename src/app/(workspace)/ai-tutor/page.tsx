"use client";

import { useCallback, useEffect, useState } from "react";
import {
  BrainCircuit, Sparkles, Send, RefreshCw, Lightbulb, BookOpen, Code2,
  MessageCircle, RotateCcw, History, Plus, LoaderCircle
} from "lucide-react";
import { AIQuota, apiRequest, UserAIUsageSummary } from "@/lib/api";

type ChatMessage = { id?: string; role: "user" | "assistant"; content: string };
type Conversation = { id: string; title: string; updated_at: string };
type ConversationDetail = Conversation & { messages: ChatMessage[] };

const modes = [
  { name: "Explain simply", value: "simple_language", icon: Lightbulb, desc: "Use clear, simple language" },
  { name: "Step by step", value: "step_by_step", icon: BookOpen, desc: "Build understanding gradually" },
  { name: "Use an analogy", value: "socratic", icon: MessageCircle, desc: "Connect ideas and ask questions" },
  { name: "Show an example", value: "examples_first", icon: Code2, desc: "Learn by seeing it work" },
];

export default function AITutor() {
  const [mode, setMode] = useState("simple_language");
  const [input, setInput] = useState("");
  const [topic, setTopic] = useState("General learning");
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [conversationId, setConversationId] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [loadingHistory, setLoadingHistory] = useState(true);
  const [error, setError] = useState("");
  const [profileSummary, setProfileSummary] = useState("Your saved learning preferences");
  const [quota, setQuota] = useState<AIQuota | null>(null);
  const [usageSummary, setUsageSummary] = useState<UserAIUsageSummary | null>(null);

  const loadConversations = useCallback(async () => {
    try {
      const items = await apiRequest<Conversation[]>("/ai/conversations");
      setConversations(items);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not load chat history.");
    } finally {
      setLoadingHistory(false);
    }
  }, []);

  const refreshQuota = useCallback(() => {
    apiRequest<AIQuota>("/ai/quota").then(setQuota).catch(() => {});
    apiRequest<UserAIUsageSummary>("/ai/usage?days=30").then(setUsageSummary).catch(() => {});
  }, []);

  useEffect(() => {
    void loadConversations();
    refreshQuota();
    apiRequest<{profile: {branch: string | null; education_level: string | null}; preferences: {preferred_language: string; explanation_style: string; daily_study_minutes: number}}>("/profile")
      .then(data => {
        setProfileSummary([
          data.profile.branch,
          data.profile.education_level,
          data.preferences.preferred_language,
          `${data.preferences.daily_study_minutes} min/day`
        ].filter(Boolean).join(" · "));
        if (data.preferences.explanation_style) setMode(data.preferences.explanation_style);
      })
      .catch(() => setProfileSummary("Complete onboarding to personalize explanations."));
  }, [loadConversations, refreshQuota]);

  async function openConversation(id: string) {
    setError("");
    try {
      const detail = await apiRequest<ConversationDetail>(`/ai/conversations/${id}`);
      setConversationId(id);
      setMessages(detail.messages || []);
      setTopic(detail.title || "General learning");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not open conversation.");
    }
  }

  function newConversation() {
    setConversationId(null);
    setMessages([]);
    setInput("");
    setTopic("General learning");
    setError("");
  }

  async function send(text = input) {
    const question = text.trim();
    if (!question || loading) return;
    setError("");
    setInput("");
    setMessages(previous => [...previous, { role: "user", content: question }]);
    setLoading(true);
    try {
      let id = conversationId;
      if (!id) {
        const created = await apiRequest<Conversation>("/ai/conversations", {
          method: "POST",
          body: JSON.stringify({ title: question.slice(0, 150) })
        });
        id = created.id;
        setConversationId(id);
      }
      const result = await apiRequest<ChatMessage[]>(`/ai/conversations/${id}/messages`, {
        method: "POST",
        body: JSON.stringify({ content: question, topic, teaching_style: mode })
      });
      const answer = result.find(message => message.role === "assistant");
      if (answer) setMessages(previous => [...previous, answer]);
      await loadConversations();
      refreshQuota();
    } catch (err) {
      setMessages(previous => previous.filter((message, index) => !(index === previous.length - 1 && message.role === "user" && message.content === question)));
      setError(err instanceof Error ? err.message : "The tutor could not respond. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  async function explainDifferently() {
    const lastQuestion = [...messages].reverse().find(message => message.role === "user");
    if (!lastQuestion) return;
    const retry = `Please explain this differently from your previous answer. Use a new approach, a simple real-life analogy, and one small worked example. My question was: ${lastQuestion.content}`;
    await send(retry);
  }

  return (
    <div className="tutor-page">
      <div className="tutor-heading">
        <div><div className="eyebrow">YOUR PERSONAL LEARNING COMPANION</div><h1>Let&apos;s figure it out, <span>together.</span></h1><p>No question is too small. No concept is too complex.</p></div>
        <button className="btn btn-soft" onClick={newConversation}><RefreshCw size={15}/> New conversation</button>
      </div>
      <div className="tutor-layout">
        <section className="chat-panel">
          <div className="chat-top"><div className="ai-avatar"><BrainCircuit/></div><div><b>Learnova AI</b><span><i/> {loading ? "Thinking through your question…" : "Ready to help you learn"}</span></div><span className="chat-topic">{topic}</span></div>
          <div className="chat-messages">
            {messages.length === 0 ? <div className="chat-welcome"><div className="welcome-orb"><Sparkles size={25}/></div><h2>What would you like to understand today?</h2><p>I&apos;ll adapt the explanation to your level and help you find a way that clicks.</p><div className="suggestion-grid">{["Explain recursion like I'm a beginner","Why do we need APIs?","Help me understand Newton's laws","Give me a DSA practice question"].map(s=><button key={s} onClick={()=>void send(s)}>{s}<span>↗</span></button>)}</div></div> : messages.map((message,index)=><div className={`message ${message.role === "assistant" ? "ai" : "user"}`} key={message.id || `${index}-${message.role}`}><div className="message-bubble">{message.content}</div></div>)}
            {loading && <div className="message ai"><span className="message-avatar"><Sparkles size={14}/></span><div className="message-bubble typing"><LoaderCircle size={15}/> Learnova is preparing an explanation…</div></div>}
          </div>
          {error && <div className="form-error tutor-error" role="alert">{error}</div>}
          {messages.some(message=>message.role==="assistant") && !loading && <div className="tutor-response-actions"><button onClick={()=>void explainDifferently()}><RotateCcw size={14}/> Explain differently</button></div>}
          <div className="chat-compose"><div className="topic-input"><input value={topic} onChange={e=>setTopic(e.target.value)} aria-label="Topic" placeholder="Topic (optional)"/></div><textarea value={input} onChange={e=>setInput(e.target.value)} onKeyDown={e=>{if(e.key==="Enter"&&!e.shiftKey){e.preventDefault();void send();}}} placeholder="Ask anything. I'm here to help…" rows={2}/><div className="compose-bottom"><div><span className="mode-inline"><Sparkles size={13}/> {modes.find(item=>item.value===mode)?.name}</span><span className="compose-hint">Enter to send · Shift+Enter for a new line</span></div><button className="send-button" onClick={()=>void send()} aria-label="Send message" disabled={loading || !input.trim()}><Send size={17}/></button></div></div>
          <div className="chat-disclaimer">AI explanations can make mistakes. Verify important academic or professional information.</div>
        </section>
        <aside className="tutor-side">
          <div className="side-widget"><div className="widget-title"><div><Sparkles size={16}/> <b>How should I explain?</b></div><span>ADAPT YOUR SESSION</span></div><p>Choose an approach. You can switch any time.</p><div className="mode-list">{modes.map(item=>{const Icon=item.icon;return <button className={mode===item.value?"mode-active":""} key={item.value} onClick={()=>setMode(item.value)}><span className="mode-icon"><Icon size={17}/></span><span><b>{item.name}</b><small>{item.desc}</small></span>{mode===item.value&&<i>✓</i>}</button>;})}</div></div>
          <div className="side-widget context-widget"><div className="widget-title"><BookOpen size={16}/><b>Your learning context</b></div><p>Personalized using your saved learner profile.</p><div className="context-line"><span>Profile</span><b>{profileSummary}</b></div><div className="context-line"><span>Teaching style</span><b>{modes.find(item=>item.value===mode)?.name}</b></div>{quota && <div className="context-line"><span>Daily AI turns ({quota.plan})</span><b>{quota.tutor_turns_used} / {quota.tutor_turns_limit}</b></div>}{usageSummary && <div className="context-line"><span>30d AI usage</span><b>{usageSummary.total_tokens.toLocaleString()} tok · {usageSummary.total_requests} req</b></div>}</div>
          <div className="side-widget history-widget"><div className="widget-title"><History size={16}/><b>Recent conversations</b><button onClick={newConversation}><Plus size={15}/></button></div>{loadingHistory ? <p>Loading history…</p> : conversations.length===0 ? <p>Your conversations will appear here.</p> : <div className="history-list">{conversations.map(item=><button key={item.id} className={conversationId===item.id?"history-active":""} onClick={()=>void openConversation(item.id)}>{item.title}</button>)}</div>}</div>
          <div className="tutor-tip"><Lightbulb size={18}/><div><b>Learning tip</b><p>If something doesn&apos;t click, ask me to explain it another way. That&apos;s how we find what works for you.</p></div></div>
        </aside>
      </div>
    </div>
  );
}
