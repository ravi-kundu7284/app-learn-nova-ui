"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  BrainCircuit, LayoutDashboard, Compass, BookOpen, MessageCircle, Map, Dumbbell,
  ChartNoAxesCombined, Settings, Menu, Bell, Search, ChevronDown, LogOut, ShieldCheck, Film
} from "lucide-react";
import { useEffect, useState } from "react";
import { ApiUser, apiRequest, clearSession, getStoredUser, LearnerBundle, PlanResponse } from "@/lib/api";

const links = [
  {
    label: "Overview",
    items: [
      { name: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
      { name: "Discover", href: "/discover", icon: Compass },
      { name: "My learning", href: "/my-learning", icon: BookOpen },
    ],
  },
  {
    label: "YOUR WORKSPACE",
    items: [
      { name: "AI learning studio", href: "/ai-tutor", icon: MessageCircle, tag: "AI" },
      { name: "My roadmaps", href: "/roadmaps", icon: Map },
      { name: "DSA & Practice", href: "/practice", icon: Dumbbell },
      { name: "Progress", href: "/progress", icon: ChartNoAxesCombined },
    ],
  },
];

export function AppShell({ children, admin = false }: { children: React.ReactNode; admin?: boolean }) {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [user, setUser] = useState<ApiUser | null>(null);
  const [branch, setBranch] = useState("Personal learning");
  const [plan, setPlan] = useState("Free learner");

  useEffect(() => {
    setUser(getStoredUser());
    apiRequest<LearnerBundle>("/profile")
      .then((b) => {
        if (b.profile.branch) setBranch(b.profile.branch);
      })
      .catch(() => {});
    apiRequest<PlanResponse>("/plans/me")
      .then((p) => {
        setPlan(p.plan === "plus" ? "Learnova Plus" : p.plan === "scholarship" ? "Scholarship Free" : "Free learner");
      })
      .catch(() => {});
  }, []);

  const showAdmin = admin || user?.role === "admin" || user?.role === "instructor";

  function logout() {
    clearSession();
    router.replace("/login");
  }

  return (
    <div className="app-shell">
      <aside className={`sidebar ${mobileOpen ? "sidebar-open" : ""}`}>
        <Link href="/" className="brand sidebar-brand">
          <span className="brand-mark"><BrainCircuit size={21} /></span>learnova
        </Link>
        <div className="workspace-switch">
          <span className="workspace-avatar">{branch.slice(0, 1).toUpperCase()}</span>
          <span>
            <b>My workspace</b>
            <small>{branch}</small>
          </span>
          <ChevronDown size={15} />
        </div>
        <nav className="side-nav">
          {links.map((group) => (
            <div className="nav-group" key={group.label}>
              <div className="nav-label">{group.label}</div>
              {group.items.map((item) => {
                const Icon = item.icon;
                const active = pathname === item.href || (item.href !== "/dashboard" && pathname.startsWith(item.href));
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setMobileOpen(false)}
                    className={`nav-link ${active ? "active" : ""}`}
                  >
                    <Icon size={18} />
                    <span>{item.name}</span>
                    {item.tag && <em>{item.tag}</em>}
                  </Link>
                );
              })}
            </div>
          ))}
          <div className="nav-group">
            <div className="nav-label">PREFERENCES</div>
            <Link className={`nav-link ${pathname === "/settings" ? "active" : ""}`} href="/settings">
              <Settings size={18} />Settings
            </Link>
            {showAdmin && (
              <>
                <Link className={`nav-link ${pathname === "/admin" ? "active" : ""}`} href="/admin">
                  <ShieldCheck size={18} />Admin panel
                </Link>
                <Link className={`nav-link ${pathname.startsWith("/admin/video-studio") ? "active" : ""}`} href="/admin/video-studio">
                  <Film size={18} />Video Studio <em>AI</em>
                </Link>
              </>
            )}
          </div>
        </nav>
        <div className="sidebar-bottom">
          <div className="upgrade-card">
            <div className="upgrade-spark"><BrainCircuit size={17} /></div>
            <b>Free or Affordable</b>
            <p>Core tracks & trending DSA stay free. Upgrade or apply for scholarship anytime.</p>
            <Link href="/settings">Manage plan <span>→</span></Link>
          </div>
          <div className="user-mini">
            <div className="user-avatar">{(user?.full_name || "L").slice(0, 1).toUpperCase()}</div>
            <div>
              <b>{user?.full_name || "Learner"}</b>
              <small>{plan}</small>
            </div>
            <button aria-label="Log out" onClick={logout}><LogOut size={16} /></button>
          </div>
        </div>
      </aside>
      <div className="main-column">
        <header className="topbar">
          <button className="icon-button mobile-menu" onClick={() => setMobileOpen(!mobileOpen)} aria-label="Toggle menu">
            <Menu />
          </button>
          <div className="breadcrumb">My workspace <span>/</span> <b>{getTitle(pathname)}</b></div>
          <div className="topbar-actions">
            <Link href="/discover" className="search-trigger">
              <Search size={16} /> <span>Search tracks or DSA...</span><kbd>⌘ K</kbd>
            </Link>
            <button className="icon-button notification" aria-label="Notifications"><Bell size={18} /><i /></button>
            <div className="top-user">
              <div className="user-avatar">{(user?.full_name || "L").slice(0, 1).toUpperCase()}</div>
              <span className="top-user-name">{user?.full_name || "Learner"}</span>
              <button className="icon-button" aria-label="Log out" onClick={logout}><LogOut size={15} /></button>
            </div>
          </div>
        </header>
        <main className="page-content">{children}</main>
      </div>
    </div>
  );
}

function getTitle(path: string) {
  const map: Record<string, string> = {
    "/dashboard": "Dashboard",
    "/discover": "Discover",
    "/my-learning": "My learning",
    "/ai-tutor": "AI learning studio",
    "/roadmaps": "My roadmaps",
    "/practice": "DSA & Practice",
    "/progress": "Progress",
    "/settings": "Settings",
    "/admin": "Admin",
  };
  if (path.startsWith("/admin/video-studio")) return "AI Video Studio";
  if (path.startsWith("/learn/")) return "Hands-on Byte";
  return map[path] || "Learn";
}
