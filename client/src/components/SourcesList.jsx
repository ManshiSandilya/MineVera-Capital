import React, { useState } from "react";

export function SourcesList({ sources = [] }) {
  const [filter, setFilter] = useState("");

  if (sources.length === 0) return null;

  const getDomain = (urlStr) => {
    try {
      const url = new URL(urlStr);
      return url.hostname.replace("www.", "");
    } catch {
      return "external source";
    }
  };

  const filtered = filter
    ? sources.filter(
        (s) =>
          (s.title || "").toLowerCase().includes(filter.toLowerCase()) ||
          getDomain(s.url).toLowerCase().includes(filter.toLowerCase())
      )
    : sources;

  return (
    <div className="sources-section animate-fade-in-up" id="sources-list-section">
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "flex-start",
          flexWrap: "wrap",
          gap: "1rem",
          marginBottom: "1rem",
        }}
      >
        <div>
          <h3
            style={{
              fontSize: "1.05rem",
              fontWeight: "700",
              display: "flex",
              alignItems: "center",
              gap: "0.5rem",
              fontFamily: "var(--font-display)",
            }}
          >
            <span
              style={{
                background: "rgba(99,102,241,0.1)",
                border: "1px solid rgba(99,102,241,0.2)",
                borderRadius: "10px",
                width: "32px",
                height: "32px",
                display: "inline-flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: "1rem",
              }}
            >
              📂
            </span>
            Source Material &amp; Fact-Checking Base
            <span
              style={{
                fontSize: "0.72rem",
                background: "var(--primary-glow)",
                border: "1px solid rgba(99,102,241,0.25)",
                color: "var(--primary-light)",
                padding: "0.15rem 0.5rem",
                borderRadius: "99px",
                fontWeight: 700,
              }}
            >
              {sources.length}
            </span>
          </h3>
          <p
            style={{
              fontSize: "0.82rem",
              color: "var(--text-muted)",
              marginTop: "0.25rem",
            }}
          >
            All metrics and claims are grounded in these verified external resources.
          </p>
        </div>

        {/* Filter input */}
        {sources.length > 4 && (
          <input
            type="text"
            placeholder="Filter sources..."
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            style={{
              background: "var(--bg-tertiary)",
              border: "1px solid var(--border-color)",
              borderRadius: "8px",
              padding: "0.4rem 0.8rem",
              fontSize: "0.82rem",
              color: "var(--text-primary)",
              outline: "none",
              minWidth: "160px",
              transition: "border-color 0.2s ease",
            }}
            onFocus={(e) => (e.target.style.borderColor = "var(--primary)")}
            onBlur={(e) => (e.target.style.borderColor = "var(--border-color)")}
          />
        )}
      </div>

      <div className="sources-list">
        {filtered.length === 0 ? (
          <div
            style={{
              color: "var(--text-muted)",
              fontSize: "0.88rem",
              padding: "1.5rem",
              textAlign: "center",
              gridColumn: "1 / -1",
            }}
          >
            No sources match your filter.
          </div>
        ) : (
          filtered.map((source, index) => {
            const domain = getDomain(source.url);
            return (
              <a
                key={index}
                href={source.url}
                target="_blank"
                rel="noopener noreferrer"
                className="source-card animate-fade-in-up"
                title={source.url}
                id={`source-link-${index}`}
                style={{ animationDelay: `${index * 50}ms`, opacity: 0, animationFillMode: "forwards" }}
              >
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    gap: "0.5rem",
                  }}
                >
                  <div className="source-domain">{domain}</div>
                  <span
                    style={{
                      fontSize: "0.7rem",
                      color: "var(--text-muted)",
                      opacity: 0.6,
                    }}
                  >
                    ↗
                  </span>
                </div>
                <div className="source-title">{source.title || "Source Document"}</div>
                {source.content && (
                  <div className="source-snippet">{source.content}</div>
                )}
              </a>
            );
          })
        )}
      </div>
    </div>
  );
}
