"use client";

import Link from "next/link";
import { ArrowRight, BrainCircuit, BookOpen, Sparkles, Target, CheckCircle2, GraduationCap, Menu } from "lucide-react";

export default function LandingPage() {
  return <main className="landing">
    <nav className="landing-nav wrap">
      <Link href="/" className="brand"><span className="brand-mark"><BrainCircuit size={21}/></span>learnova</Link>
      <div className="landing-links"><a href="#how">How it works</a><a href="#features">Features</a><a href="#pricing">Pricing</a></div>
      <div className="nav-actions"><Link className="btn btn-ghost" href="/login">Log in</Link><Link className="btn btn-primary" href="/register">Get started <ArrowRight size={16}/></Link></div>
      <button className="icon-button mobile-menu" aria-label="Menu"><Menu/></button>
    </nav>
    <section className="hero wrap">
      <div className="hero-copy">
        <div className="eyebrow"><Sparkles size={14}/> YOUR LEARNING, REIMAGINED</div>
        <h1>Big ideas.<br/><span>Made simple.</span></h1>
        <p className="hero-sub">A learning platform that understands how you learn. Get a personal AI teacher, a roadmap built around your goals, and practice that grows with you.</p>
        <div className="hero-actions"><Link className="btn btn-primary btn-large" href="/register">Start learning for free <ArrowRight size={18}/></Link><Link className="btn btn-soft btn-large" href="/dashboard">Explore dashboard</Link></div>
        <div className="hero-proof"><div className="avatar-stack"><i>R</i><i>A</i><i>S</i><i>+</i></div><span>Built for curious minds in every field</span></div>
      </div>
      <div className="hero-visual">
        <div className="hero-orb orb-one"></div><div className="hero-orb orb-two"></div>
        <div className="preview-card preview-main">
          <div className="preview-head"><span className="tiny-icon"><BrainCircuit size={16}/></span><div><b>Your learning space</b><small>Tuesday, your way</small></div><span className="live-dot"></span></div>
          <div className="preview-greeting"><small>YOUR NEXT STEP</small><h3>Let&apos;s make progress.</h3><p>You&apos;re building a strong foundation in programming.</p></div>
          <div className="preview-progress"><div className="progress-label"><span>Programming fundamentals</span><b>68%</b></div><div className="progress-track"><i style={{width:"68%"}}/></div></div>
          <div className="preview-next"><div className="next-icon"><BookOpen size={18}/></div><div><b>Understand recursion</b><small>12 min · Beginner friendly</small></div><ArrowRight size={17}/></div>
          <div className="preview-ai"><Sparkles size={16}/><span><b>Your AI teacher</b> found a simpler way to explain this topic.</span></div>
        </div>
        <div className="floating-note note-top"><span className="note-icon"><Target size={16}/></span><div><b>Made for you</b><small>Personalized roadmap</small></div></div>
        <div className="floating-note note-bottom"><span className="note-icon purple"><CheckCircle2 size={16}/></span><div><b>Concept mastered</b><small>You&apos;re getting stronger!</small></div></div>
      </div>
    </section>
    <section className="trust-strip"><div className="wrap trust-inner"><span>ONE PLATFORM, MANY POSSIBILITIES</span><b>Technology</b><b>Science</b><b>Business</b><b>Creative skills</b><b>And everything curious</b></div></section>
    <section id="features" className="section wrap"><div className="section-heading"><div className="eyebrow">LEARNING THAT MOVES WITH YOU</div><h2>Not another course library.<br/><span>Your personal learning partner.</span></h2><p>Learnova adapts the path, pace and explanation to the person behind the screen.</p></div>
      <div className="feature-grid"><article className="feature-card feature-highlight"><div className="feature-icon"><BrainCircuit/></div><h3>An AI teacher that gets you</h3><p>Ask questions, simplify difficult ideas, switch explanation styles and learn without feeling stuck.</p><Link href="/ai-tutor">Meet your AI teacher <ArrowRight size={15}/></Link><div className="mini-chat"><div className="mini-bubble">Can you explain APIs like I&apos;m new to programming?</div><div className="mini-answer"><Sparkles size={14}/> Absolutely. Think of an API like a restaurant menu...</div></div></article>
      <article className="feature-card"><div className="feature-icon mint"><Target/></div><h3>A roadmap made for you</h3><p>Start where you are. Move toward the goal you care about with clear, achievable steps.</p><div className="roadmap-mini"><i/><span>Foundations</span><i/><span>Core skills</span><i/><span>Build projects</span></div></article>
      <article className="feature-card"><div className="feature-icon amber"><GraduationCap/></div><h3>Every subject belongs</h3><p>From DSA and physics to finance, design and communication. One flexible learning home.</p><div className="subject-pills"><span>Computer science</span><span>Mathematics</span><span>Business</span><span>Science</span></div></article></div>
    </section>
    <section id="how" className="how-section"><div className="wrap how-grid"><div><div className="eyebrow">A BETTER WAY TO LEARN</div><h2>Your goals.<br/><span>Your pace.</span></h2><p>Learnova starts by understanding what you know and what you want to achieve. Then it helps you make steady, meaningful progress.</p><Link href="/onboarding" className="btn btn-primary">Build my learning path <ArrowRight size={16}/></Link></div><div className="steps"><div className="step"><b>01</b><div><h3>Tell us what matters</h3><p>Share your interests, goals and available time.</p></div></div><div className="step"><b>02</b><div><h3>Find your starting point</h3><p>A short assessment helps identify what you already understand.</p></div></div><div className="step"><b>03</b><div><h3>Learn, practice, grow</h3><p>Your roadmap evolves as your knowledge grows.</p></div></div></div></div></section>
    <section id="pricing" className="pricing-section wrap"><div className="section-heading"><div className="eyebrow">OPEN TO EVERY LEARNER</div><h2>Start free. Grow at your pace.</h2><p>Core learning should be accessible. Upgrade only when you need more.</p></div><div className="pricing-card"><div><span className="plan-label">LEARNOVA FREE</span><h3>Curiosity shouldn&apos;t have a price tag.</h3><p>Explore learning, build habits and get started with your personal learning journey.</p></div><div className="price">₹0 <small>/ forever</small></div><ul><li><CheckCircle2/> Learning library access</li><li><CheckCircle2/> Personal learning roadmap</li><li><CheckCircle2/> Limited AI tutor usage</li><li><CheckCircle2/> Progress tracking</li></ul><Link href="/register" className="btn btn-primary btn-large">Create your free account <ArrowRight size={17}/></Link></div></section>
    <footer className="footer wrap"><Link href="/" className="brand"><span className="brand-mark"><BrainCircuit size={20}/></span>learnova</Link><span>Understand More. Learn Better.</span><span>© 2026 Learnova</span></footer>
  </main>;
}
