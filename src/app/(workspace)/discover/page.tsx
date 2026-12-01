"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { Search, Sparkles } from "lucide-react";
import { PageHeading, CourseCard, EmptyState } from "@/components/ui";
import { apiRequest, LearnerBundle, TrackSummary } from "@/lib/api";

const branches = ["All", "Computer Science", "Information Technology", "Electronics", "Mechanical", "Business"];
const tiers = [
  { label: "All tiers", value: "all" },
  { label: "Free (₹0)", value: "free" },
  { label: "Affordable Plus", value: "affordable" },
];

export default function Discover() {
  const [branch, setBranch] = useState("All");
  const [tier, setTier] = useState("all");
  const [query, setQuery] = useState("");
  const [tracks, setTracks] = useState<TrackSummary[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiRequest<LearnerBundle>("/profile")
      .then((b) => {
        if (b.profile.branch && branches.includes(b.profile.branch)) {
          setBranch(b.profile.branch);
        }
        if (b.preferences.budget_preference === "free") {
          setTier("free");
        }
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    setLoading(true);
    const params = new URLSearchParams();
    if (branch !== "All") params.set("branch", branch);
    if (tier !== "all") params.set("access_tier", tier);
    if (query.trim()) params.set("q", query.trim());
    apiRequest<TrackSummary[]>(`/tracks?${params.toString()}`)
      .then(setTracks)
      .catch(() => setTracks([]))
      .finally(() => setLoading(false));
  }, [branch, tier, query]);

  return (
    <div>
      <PageHeading
        eyebrow="MULTI-BRANCH CRIO-STYLE TRACKS"
        title="Discover hands-on learning"
        description="Learn by building real Bytes and labs across engineering, computing, and business—starting at ₹0."
      />
      <div className="discover-banner">
        <div>
          <span className="eyebrow"><Sparkles size={13} /> ADAPTIVE ROADMAPS</span>
          <h2>Want a custom plan for your branch &amp; semester?</h2>
          <p>Update your goals anytime and generate a tailored milestone path.</p>
          <Link href="/roadmaps" className="btn btn-white">Open my roadmap</Link>
        </div>
        <div className="discover-banner-art">✳</div>
      </div>

      <div className="catalog-toolbar">
        <div className="catalog-search">
          <Search size={17} />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search tracks, branch labs, or projects..."
          />
        </div>
        <div className="filter-pills">
          {tiers.map((t) => (
            <button key={t.value} onClick={() => setTier(t.value)} className={tier === t.value ? "selected" : ""}>
              {t.label}
            </button>
          ))}
        </div>
      </div>

      <div className="filter-pills">
        {branches.map((b) => (
          <button key={b} onClick={() => setBranch(b)} className={branch === b ? "selected" : ""}>
            {b}
          </button>
        ))}
      </div>

      <div className="catalog-heading">
        <div>
          <h2>Explore hands-on tracks</h2>
          <p>{loading ? "Loading tracks…" : `${tracks.length} tracks matching your filters`}</p>
        </div>
        <span className="sort-label">Free-first order ↓</span>
      </div>

      {tracks.length ? (
        <div className="course-grid three">
          {tracks.map((t) => <CourseCard key={t.id} track={t} />)}
        </div>
      ) : (
        <EmptyState title="No tracks match those filters" description="Try selecting 'All' branches or 'All tiers'." />
      )}
    </div>
  );
}
