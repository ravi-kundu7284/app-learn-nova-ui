"use client";
import { useEffect, useState } from "react";
import { PageHeading } from "@/components/ui";
import { VideoStudioNav } from "@/components/video-studio-nav";
import { apiRequest, ProviderStatusItem } from "@/lib/api";

export default function VideoProvidersPage() {
  const [items, setItems] = useState<ProviderStatusItem[]>([]);
  const [error, setError] = useState("");

  useEffect(() => {
    apiRequest<ProviderStatusItem[]>("/videos/providers")
      .then(setItems)
      .catch((err) => setError(err instanceof Error ? err.message : "Could not load provider status."));
  }, []);

  return (
    <div>
      <PageHeading
        eyebrow="PROVIDER ABSTRACTION & COMPLIANCE"
        title="Configured AI Video Providers"
        description="Server-side provider status, commercial-use readiness, free-tier allowances, and cost controls (keys stay on backend only)."
      />
      <VideoStudioNav />
      {error && <div className="form-error">{error}</div>}

      <section className="panel admin-table">
        <div className="table-scroll">
          <table>
            <thead>
              <tr>
                <th>CATEGORY</th>
                <th>PROVIDER</th>
                <th>STATUS</th>
                <th>FREE TIER</th>
                <th>PAY-AS-YOU-GO PRICING</th>
                <th>LANGUAGES &amp; NOTES</th>
              </tr>
            </thead>
            <tbody>
              {items.map((p) => (
                <tr key={`${p.category}-${p.provider}`}>
                  <td><b>{p.category}</b></td>
                  <td>{p.provider}</td>
                  <td><span className="status-pill">{p.configured ? "Configured" : "Not configured"}</span></td>
                  <td>{p.free_tier}</td>
                  <td>{p.pricing_summary}</td>
                  <td>{p.supported_languages.join(", ")}<br /><small>{p.notes}</small></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
