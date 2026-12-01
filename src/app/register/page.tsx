"use client";
import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { BrainCircuit, ArrowRight } from "lucide-react";
import { apiRequest, saveSession, TokenResponse } from "@/lib/api";
import { AuthMessage } from "@/components/auth-message";

export default function Register(){
  const router=useRouter();
  const [name,setName]=useState(""); const [email,setEmail]=useState(""); const [password,setPassword]=useState("");
  const [error,setError]=useState(""); const [loading,setLoading]=useState(false);
  async function submit(e:React.FormEvent<HTMLFormElement>){
    e.preventDefault();setError("");setLoading(true);
    try{
      await apiRequest("/auth/register",{method:"POST",body:JSON.stringify({full_name:name,email,password})},false);
      const body=new URLSearchParams({username:email,password});
      const session=await apiRequest<TokenResponse>("/auth/login",{method:"POST",body,headers:{"Content-Type":"application/x-www-form-urlencoded"}},false);
      saveSession(session);router.replace("/onboarding");
    }catch(err){setError(err instanceof Error?err.message:"Unable to create your account.");}
    finally{setLoading(false);}
  }
  return <div className="auth-page"><div className="auth-brand"><Link href="/" className="brand"><span className="brand-mark"><BrainCircuit/></span>learnova</Link><div className="auth-quote"><h2>Your curiosity can take you anywhere.</h2><p>Build a learning journey that feels like yours.</p></div><span className="auth-foot">Understand More. Learn Better.</span></div><div className="auth-form-wrap"><form className="auth-form" onSubmit={submit}><span className="eyebrow">YOUR NEXT CHAPTER STARTS HERE</span><h1>Create your account.</h1><p>Start exploring. Your learning journey is free.</p><AuthMessage message={error}/><label>Full name<input type="text" autoComplete="name" value={name} onChange={e=>setName(e.target.value)} placeholder="Your name" minLength={2} required/></label><label>Email address<input type="email" autoComplete="email" value={email} onChange={e=>setEmail(e.target.value)} placeholder="you@example.com" required/></label><label>Create password<input type="password" autoComplete="new-password" value={password} onChange={e=>setPassword(e.target.value)} minLength={10} placeholder="At least 10 characters" required/></label><button className="btn btn-primary btn-large" type="submit" disabled={loading}>{loading?"Creating account…":"Create free account"} <ArrowRight size={16}/></button><div className="auth-switch">Already have an account? <Link href="/login">Log in</Link></div><small className="demo-note">Your account details are securely processed by the Learnova API.</small></form></div></div>
}
