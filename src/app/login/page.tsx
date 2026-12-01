"use client";
import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { BrainCircuit, ArrowRight, Mail, LockKeyhole } from "lucide-react";
import { apiRequest, saveSession, TokenResponse } from "@/lib/api";
import { AuthMessage } from "@/components/auth-message";

export default function Login(){
  const router = useRouter();
  const [email,setEmail] = useState("");
  const [password,setPassword] = useState("");
  const [error,setError] = useState("");
  const [loading,setLoading] = useState(false);
  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault(); setError(""); setLoading(true);
    try {
      const body = new URLSearchParams({ username: email, password });
      const data = await apiRequest<TokenResponse>("/auth/login", {
        method: "POST", body, headers: { "Content-Type": "application/x-www-form-urlencoded" }
      }, false);
      saveSession(data);
      router.replace("/dashboard");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to log in.");
    } finally { setLoading(false); }
  }
  return <div className="auth-page"><div className="auth-brand"><Link href="/" className="brand"><span className="brand-mark"><BrainCircuit/></span>learnova</Link><div className="auth-quote"><h2>Every big idea starts with a question.</h2><p>Welcome back to your learning journey.</p></div><span className="auth-foot">Understand More. Learn Better.</span></div><div className="auth-form-wrap"><form className="auth-form" onSubmit={submit}><span className="eyebrow">WELCOME BACK</span><h1>Good to see you.</h1><p>Log in to pick up where you left off.</p><AuthMessage message={error}/><label>Email address<div className="input-icon"><Mail/><input type="email" autoComplete="email" value={email} onChange={e=>setEmail(e.target.value)} placeholder="you@example.com" required/></div></label><label>Password<div className="input-icon"><LockKeyhole/><input type="password" autoComplete="current-password" value={password} onChange={e=>setPassword(e.target.value)} placeholder="Enter your password" required/></div></label><button className="btn btn-primary btn-large" type="submit" disabled={loading}>{loading?"Logging in…":"Log in"} <ArrowRight size={16}/></button><div className="auth-switch">New to Learnova? <Link href="/register">Create an account</Link></div><small className="demo-note">Your account is authenticated by the Learnova API.</small></form></div></div>
}
