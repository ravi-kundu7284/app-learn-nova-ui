"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Film, PlusCircle, Cpu, Users, Sliders, IndianRupee } from "lucide-react";

const tabs = [
  { href: "/admin/video-studio", label: "Overview", icon: Film },
  { href: "/admin/video-studio/create", label: "Create Lesson", icon: PlusCircle },
  { href: "/admin/video-studio/jobs", label: "Render Jobs", icon: Cpu },
  { href: "/admin/video-studio/teachers", label: "Teachers & Voices", icon: Users },
  { href: "/admin/video-studio/providers", label: "Providers", icon: Sliders },
  { href: "/admin/video-studio/usage", label: "Usage & Cost", icon: IndianRupee },
];

export function VideoStudioNav() {
  const pathname = usePathname();
  return (
    <div className="filter-pills" style={{ marginBottom: 20 }}>
      {tabs.map((t) => {
        const Icon = t.icon;
        const active = pathname === t.href;
        return (
          <Link key={t.href} href={t.href} className={`studio-tab ${active ? "selected" : ""}`}>
            <Icon size={13} /> {t.label}
          </Link>
        );
      })}
    </div>
  );
}
