"use client";

import { FormEvent, useMemo, useState } from "react";

type Severity = "critical" | "warning" | "suggestion";

type ReviewIssue = {
  id: string;
  category: "bug" | "performance" | "security" | "style" | "architecture";
  severity: Severity;
  description: string;
  lineRange: {
    start: number;
    end: number;
  };
  recommendation: string;
};

type ReviewResponse = {
  summary: {
    overallQuality: "excellent" | "good" | "fair" | "poor";
    mainConcerns: string[];
  };
  issues: ReviewIssue[];
  positiveNotes: string[];
  finalRecommendation: "approve" | "approve_with_changes" | "request_changes";
};

const LANGUAGES = ["TypeScript", "JavaScript", "Python", "Go", "Java"] as const;
const FRAMEWORKS = [
  "None",
  "React",
  "Next.js",
  "Express",
  "FastAPI",
  "Django"
] as const;

export default function Home() {
  const [code, setCode] = useState("");
  const [language, setLanguage] = useState<(typeof LANGUAGES)[number]>("TypeScript");
  const [framework, setFramework] =
    useState<(typeof FRAMEWORKS)[number]>("Next.js");
  const [runtime, setRuntime] = useState("Node.js 22");
  const [filePurpose, setFilePurpose] = useState(
    "Core application/component logic"
  );
  const [expectedBehavior, setExpectedBehavior] = useState(
    "Behaves correctly, is maintainable, and follows best practices."
  );

  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [review, setReview] = useState<ReviewResponse | null>(null);

  const groupedIssues = useMemo(() => {
    if (!review) return null;
    const groups: Record<Severity, ReviewIssue[]> = {
      critical: [],
      warning: [],
      suggestion: []
    };
    for (const issue of review.issues) {
      groups[issue.severity].push(issue);
    }
    return groups;
  }, [review]);

  const isCleanApproval = useMemo(() => {
    if (!review) return false;
    return (
      review.summary.overallQuality === "good" ||
      review.summary.overallQuality === "excellent"
    ) && review.issues.length === 0 &&
      review.summary.mainConcerns.length === 0 &&
      review.finalRecommendation === "approve";
  }, [review]);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setReview(null);

    if (!code.trim()) {
      setError("Please paste some source code to review.");
      return;
    }

    setIsLoading(true);
    try {
      const res = await fetch("/api/review", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          language,
          framework,
          runtime,
          filePurpose,
          expectedBehavior,
          code
        })
      });

      if (!res.ok) {
        const errBody = await res.json().catch(() => null);
        throw new Error(
          errBody?.details || errBody?.error || "Review request failed."
        );
      }

      const data = (await res.json()) as ReviewResponse;
      setReview(data);
    } catch (err: any) {
      setError(err.message || "Unexpected error while running review.");
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <main className="min-h-screen bg-background text-foreground">
      <div className="mx-auto flex max-w-6xl flex-col gap-8 px-4 py-10">
        <section className="space-y-3">
          <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">
            AI Code Review Assistant
          </h1>
          <p className="max-w-2xl text-sm text-neutral-500">
            Paste real source code, pick the stack, and get structured,
            deterministic feedback that reads like a senior engineer&apos;s review.
          </p>
        </section>

        <section className="grid gap-6 lg:grid-cols-[minmax(0,1.5fr),minmax(0,1fr)]">
          <form
            onSubmit={handleSubmit}
            className="flex flex-col gap-4 rounded-lg border border-neutral-800 bg-neutral-950/60 p-4"
          >
            <div className="flex flex-wrap gap-3">
              <div className="flex flex-col gap-1 text-xs">
                <label className="text-neutral-300">Language</label>
                <select
                  className="min-w-[160px] rounded border border-neutral-700 bg-neutral-900 px-2 py-1 text-xs text-neutral-50 outline-none"
                  value={language}
                  onChange={(e) =>
                    setLanguage(e.target.value as (typeof LANGUAGES)[number])
                  }
                >
                  {LANGUAGES.map((lang) => (
                    <option key={lang} value={lang}>
                      {lang}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex flex-col gap-1 text-xs">
                <label className="text-neutral-300">Framework</label>
                <select
                  className="min-w-[160px] rounded border border-neutral-700 bg-neutral-900 px-2 py-1 text-xs text-neutral-50 outline-none"
                  value={framework}
                  onChange={(e) =>
                    setFramework(
                      e.target.value as (typeof FRAMEWORKS)[number]
                    )
                  }
                >
                  {FRAMEWORKS.map((fw) => (
                    <option key={fw} value={fw}>
                      {fw}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex min-w-[160px] flex-1 flex-col gap-1 text-xs">
                <label className="text-neutral-300">Runtime</label>
                <input
                  className="rounded border border-neutral-700 bg-neutral-900 px-2 py-1 text-xs text-neutral-50 outline-none"
                  value={runtime}
                  onChange={(e) => setRuntime(e.target.value)}
                />
              </div>
            </div>

            <div className="grid gap-3 text-xs sm:grid-cols-2">
              <div className="flex flex-col gap-1">
                <label className="text-neutral-300">File purpose</label>
                <input
                  className="rounded border border-neutral-700 bg-neutral-900 px-2 py-1 text-xs text-neutral-50 outline-none"
                  value={filePurpose}
                  onChange={(e) => setFilePurpose(e.target.value)}
                />
              </div>
              <div className="flex flex-col gap-1">
                <label className="text-neutral-300">Expected behavior</label>
                <input
                  className="rounded border border-neutral-700 bg-neutral-900 px-2 py-1 text-xs text-neutral-50 outline-none"
                  value={expectedBehavior}
                  onChange={(e) => setExpectedBehavior(e.target.value)}
                />
              </div>
            </div>

            <div className="flex flex-col gap-2">
              <label className="text-xs text-neutral-300">
                Source code to review
              </label>
              <textarea
                className="min-h-[260px] w-full resize-y rounded border border-neutral-700 bg-neutral-900 px-3 py-2 text-xs font-mono text-neutral-50 outline-none"
                placeholder="// Paste a real file here"
                value={code}
                onChange={(e) => setCode(e.target.value)}
              />
            </div>

            <div className="mt-1 flex items-center justify-between gap-3">
              {error && (
                <p className="text-xs text-red-400">
                  <span className="font-semibold">Error:</span> {error}
                </p>
              )}
              <div className="ml-auto flex items-center gap-2">
                <button
                  type="submit"
                  disabled={isLoading}
                  className="rounded bg-neutral-50 px-3 py-1.5 text-xs font-medium text-black disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {isLoading ? "Running review…" : "Run review"}
                </button>
              </div>
            </div>
          </form>

          <section className="flex min-h-[260px] flex-col gap-3 rounded-lg border border-neutral-800 bg-neutral-950/60 p-4">
            <h2 className="text-sm font-medium text-neutral-100">
              Structured review
            </h2>

            {!review && !error && (
              <p className="text-xs text-neutral-500">
                Submit code to see issues grouped by severity, plus the raw JSON
                response from the reviewer model.
              </p>
            )}

            {groupedIssues && !isCleanApproval && (
              <div className="space-y-3 text-xs">
                {(["critical", "warning", "suggestion"] as Severity[]).map(
                  (sev) => {
                    const items = groupedIssues[sev];
                    if (!items || items.length === 0) return null;
                    return (
                      <div key={sev} className="space-y-1">
                        <div className="flex items-center justify-between">
                          <span className="font-semibold capitalize">
                            {sev} ({items.length})
                          </span>
                        </div>
                        <ul className="space-y-1.5">
                          {items.map((issue) => (
                            <li
                              key={issue.id}
                              className="rounded border border-neutral-800 bg-neutral-900/70 p-2"
                            >
                              <div className="flex flex-wrap items-center justify-between gap-1 text-[11px] text-neutral-400">
                                <span className="uppercase tracking-wide">
                                  {issue.category}
                                </span>
                                <span>
                                  L{issue.lineRange.start}–{issue.lineRange.end}
                                </span>
                              </div>
                              <p className="mt-1 text-xs text-neutral-100">
                                {issue.description}
                              </p>
                              <p className="mt-1 text-[11px] text-neutral-400">
                                Recommendation: {issue.recommendation}
                              </p>
                            </li>
                          ))}
                        </ul>
                      </div>
                    );
                  }
                )}
              </div>
            )}

            {isCleanApproval && (
              <div className="mt-3 rounded border border-emerald-700/70 bg-emerald-900/30 p-3 text-xs text-emerald-100">
                <p className="font-medium">Looks good.</p>
                <p className="mt-1 text-[11px] text-emerald-200/90">
                  No issues or major concerns were detected. The file is approved as-is.
                </p>
              </div>
            )}

            {review && !isCleanApproval && (
              <div className="mt-3 space-y-1 text-xs">
                <p className="text-[11px] font-medium text-neutral-300">
                  Raw JSON review (no extra formatting):
                </p>
                <pre className="max-h-[260px] overflow-y-auto overflow-x-hidden rounded border border-neutral-800 bg-black/80 p-2 text-[11px] text-neutral-100 whitespace-pre-wrap wrap-break-word">
                  {JSON.stringify(review, null, 2)}
                </pre>
              </div>
            )}
          </section>
        </section>
      </div>
    </main>
  );
}
