import { useEffect, useState } from "react";
import {
  AlertCircle,
  Bot,
  CheckCircle2,
  Info,
  Loader2,
  Sparkles,
  TriangleAlert,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "../ui/button";
import {
  REVIEW_TYPES,
  getAiStatus,
  getSubmissionReview,
  requestAiReview,
} from "../../services/reviewService";
import {
  getSubmissionSource,
  saveSubmissionSource,
} from "../../services/submissionService";

const severityClass = {
  error:
    "border-red-300 bg-red-50 text-red-900 dark:border-red-500/40 dark:bg-red-500/10 dark:text-red-100",
  warning:
    "border-amber-300 bg-amber-50 text-amber-900 dark:border-amber-500/40 dark:bg-amber-500/10 dark:text-amber-100",
  info: "border-slate-200 bg-white text-slate-800 dark:border-slate-600 dark:bg-slate-900/70 dark:text-slate-200",
};

const severityIcon = {
  error: TriangleAlert,
  warning: TriangleAlert,
  info: Info,
};

function formatWhen(iso) {
  if (!iso) return null;
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return null;
  return d.toLocaleString();
}

export default function AiReviewSection({
  submission,
  hasUsableSource,
  storedSource,
  sourceDraft,
  langDraft,
  sourceLoading,
  onNeedSource,
  onSourcePersisted,
}) {
  const [aiStatus, setAiStatus] = useState(null);
  const [reviewType, setReviewType] = useState("explain");
  const [aiReview, setAiReview] = useState(null);
  const [aiLoading, setAiLoading] = useState(false);
  const [aiRunning, setAiRunning] = useState(false);

  const selectedType =
    REVIEW_TYPES.find((t) => t.id === reviewType) || REVIEW_TYPES[0];
  const live = aiStatus?.providerId && aiStatus.providerId !== "mock";

  useEffect(() => {
    if (!submission?._id) return;
    let cancelled = false;
    (async () => {
      setAiLoading(true);
      try {
        const [status, review] = await Promise.all([
          getAiStatus().catch(() => null),
          getSubmissionReview(submission._id, reviewType),
        ]);
        if (cancelled) return;
        setAiStatus(status);
        setAiReview(review);
      } catch {
        if (!cancelled) setAiReview(null);
      } finally {
        if (!cancelled) setAiLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [submission?._id, reviewType]);

  const runAiReview = async () => {
    if (!hasUsableSource && !storedSource?.sourceCode) {
      toast.error("Save source code before requesting an AI review");
      onNeedSource?.();
      return;
    }
    if (!storedSource?.sourceCode && sourceDraft.trim()) {
      try {
        await saveSubmissionSource(submission._id, {
          sourceCode: sourceDraft,
          programmingLanguage: langDraft,
        });
        const refreshed = await getSubmissionSource(submission._id);
        if (refreshed.ok) {
          onSourcePersisted?.(refreshed);
        }
      } catch (err) {
        toast.error(err.response?.data?.message || "Failed to save source");
        return;
      }
    }

    setAiRunning(true);
    try {
      const data = await requestAiReview(submission._id, reviewType);
      setAiReview(data.review);
      toast.success(
        data.providerId === "mock"
          ? "Sample review ready (live Gemini is not configured)"
          : "AI review complete"
      );
    } catch (err) {
      toast.error(err.response?.data?.message || "AI review failed");
    } finally {
      setAiRunning(false);
    }
  };

  return (
    <div className="space-y-4">
      <div
        className="rounded-xl border p-4 space-y-3"
        style={{
          borderColor: "var(--accent-border)",
          background: "var(--accent-bg)",
        }}
      >
        <div className="flex items-start justify-between gap-3 flex-wrap">
          <div className="flex items-start gap-3 min-w-0">
            <div
              className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0 text-white"
              style={{
                background:
                  "linear-gradient(135deg, var(--accent-from), var(--accent-to))",
              }}
            >
              <Bot className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <p className="text-sm font-semibold text-slate-900 dark:text-white">
                AI code review
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Gemini discusses your submitted source. It does not run, test, or
                verify the program.
              </p>
            </div>
          </div>
          <div className="flex items-center gap-1.5 flex-wrap">
            <span
              className={`inline-flex items-center rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide ${
                live
                  ? "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300"
                  : "bg-slate-500/15 text-slate-600 dark:text-slate-300"
              }`}
            >
              {live ? "Live" : "Offline"}
            </span>
            {aiStatus?.providerId && (
              <span className="text-[10px] uppercase tracking-wide text-slate-500">
                {aiStatus.providerId}
                {aiStatus.model ? ` · ${aiStatus.model}` : ""}
              </span>
            )}
          </div>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {REVIEW_TYPES.map((t) => {
            const active = t.id === reviewType;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setReviewType(t.id)}
                className={`h-8 rounded-lg px-2.5 text-xs font-medium border transition-colors ${
                  active
                    ? "text-white border-transparent"
                    : "border-slate-200 dark:border-slate-700 bg-white/80 dark:bg-slate-950/60 text-slate-700 dark:text-slate-200 hover:bg-white dark:hover:bg-slate-900"
                }`}
                style={
                  active
                    ? {
                        background:
                          "linear-gradient(135deg, var(--accent-from), var(--accent-to))",
                      }
                    : undefined
                }
              >
                {t.label}
              </button>
            );
          })}
        </div>
        <p className="text-xs text-slate-500">{selectedType.hint}</p>

        <Button
          type="button"
          className="h-9"
          disabled={aiRunning || sourceLoading || !hasUsableSource}
          onClick={runAiReview}
        >
          {aiRunning ? (
            <Loader2 className="w-4 h-4 animate-spin mr-2" />
          ) : (
            <Sparkles className="w-4 h-4 mr-2" />
          )}
          {aiReview ? "Re-run this review" : "Run AI review"}
        </Button>
        {!hasUsableSource && (
          <p className="text-xs text-amber-800 dark:text-amber-200">
            Attach source on the Source tab first.
          </p>
        )}
      </div>

      {aiLoading ? (
        <div className="flex items-center justify-center py-10 text-slate-400">
          <Loader2 className="w-5 h-5 animate-spin mr-2" /> Loading review…
        </div>
      ) : aiReview ? (
        <div className="space-y-4">
          <div className="rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950/40 p-4 space-y-2">
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <p className="text-xs uppercase tracking-wide text-slate-500">
                Summary
              </p>
              <div className="flex flex-wrap gap-1.5 text-[10px] uppercase tracking-wide text-slate-500">
                {aiReview.mock && (
                  <span className="rounded-md border border-slate-200 dark:border-slate-700 px-1.5 py-0.5">
                    sample
                  </span>
                )}
                {formatWhen(aiReview.createdAt) && (
                  <span>{formatWhen(aiReview.createdAt)}</span>
                )}
              </div>
            </div>
            <p className="text-sm leading-relaxed text-slate-800 dark:text-slate-100 whitespace-pre-wrap">
              {aiReview.summary}
            </p>
          </div>

          <div>
            <h3 className="text-sm font-semibold mb-2 text-slate-900 dark:text-white">
              Comments
            </h3>
            {(aiReview.comments || []).length === 0 ? (
              <p className="text-sm text-slate-500 flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                No structured comments
              </p>
            ) : (
              <div className="space-y-2">
                {aiReview.comments.map((c, idx) => {
                  const Icon = severityIcon[c.severity] || Info;
                  return (
                    <div
                      key={`${c.topic}-${idx}`}
                      className={`rounded-xl border px-3 py-2.5 text-sm ${
                        severityClass[c.severity] || severityClass.info
                      }`}
                    >
                      <div className="flex items-start gap-2">
                        <Icon className="w-4 h-4 mt-0.5 shrink-0 opacity-80" />
                        <div className="min-w-0">
                          <p className="font-medium">
                            {c.topic}
                            {typeof c.confidence === "number" ? (
                              <span className="ml-2 text-[10px] font-normal uppercase tracking-wide opacity-70">
                                {Math.round(c.confidence * 100)}%
                              </span>
                            ) : null}
                          </p>
                          <p className="text-xs mt-1 opacity-90 leading-relaxed whitespace-pre-wrap">
                            {c.body}
                          </p>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {(aiReview.limitations || []).length > 0 && (
            <div className="rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950/50 px-3 py-2.5">
              <h3 className="text-sm font-semibold mb-1 text-slate-900 dark:text-white">
                Limitations
              </h3>
              <ul className="text-xs text-slate-500 list-disc pl-4 space-y-0.5">
                {aiReview.limitations.map((l) => (
                  <li key={l}>{l}</li>
                ))}
              </ul>
            </div>
          )}
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center py-12 text-slate-500 gap-2 rounded-xl border border-dashed border-slate-200 dark:border-slate-700">
          <AlertCircle className="w-8 h-8 opacity-50" />
          <p className="text-sm font-medium">No review for {selectedType.label} yet</p>
          <p className="text-xs text-slate-400 max-w-sm text-center">
            Pick a review type and run it against the stored source.
          </p>
        </div>
      )}
    </div>
  );
}
