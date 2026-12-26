import { useEffect, useRef } from "react";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import type { CaseStudy, LocalizedPortfolio } from "../data/portfolio";

interface CaseStudyDialogProps {
  caseStudy: CaseStudy | null;
  labels: LocalizedPortfolio["ui"]["dialog"];
  onClose: () => void;
  onNavigate: (direction: "prev" | "next") => void;
}

export function CaseStudyDialog({
  caseStudy,
  labels,
  onClose,
  onNavigate,
}: CaseStudyDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (caseStudy) {
      if (!dialog.open) {
        dialog.showModal();
      }
    } else if (dialog.open) {
      dialog.close();
    }
  }, [caseStudy]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    const handleClose = () => {
      dialog.returnValue = "";
      onClose();
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (!dialog.open) return;
      if (e.key === "ArrowLeft") {
        e.preventDefault();
        onNavigate("prev");
      } else if (e.key === "ArrowRight") {
        e.preventDefault();
        onNavigate("next");
      }
    };

    const handleBackdropClick = (e: MouseEvent) => {
      if (e.target === dialog) {
        dialog.close();
      }
    };

    dialog.addEventListener("close", handleClose);
    dialog.addEventListener("keydown", handleKeyDown);
    dialog.addEventListener("click", handleBackdropClick);

    return () => {
      dialog.removeEventListener("close", handleClose);
      dialog.removeEventListener("keydown", handleKeyDown);
      dialog.removeEventListener("click", handleBackdropClick);
    };
  }, [onClose, onNavigate]);

  return (
    <dialog
      ref={dialogRef}
      data-testid="case-study-dialog"
      className="editorial-dialog m-auto max-h-[88dvh] w-[min(800px,calc(100vw-2rem))] overflow-y-auto rounded-2xl border border-[#0e172a]/15 bg-[#faf6ee] p-0 text-[#0e172a] shadow-2xl dark:border-[#d4a853]/25 dark:bg-[#0f1629] dark:text-[#f3ead8]"
      aria-labelledby={caseStudy ? `dialog-title-${caseStudy.id}` : undefined}
    >
      {caseStudy && (
        <div className="flex flex-col gap-7 p-6 sm:p-8">
          <div className="flex items-start justify-between gap-4 border-b border-[#0e172a]/12 pb-5 dark:border-[#e8dcc8]/12">
            <div>
              <p className="flex flex-wrap items-center gap-x-2 gap-y-1 font-mono-tabular text-xs text-[#697488] dark:text-[#9ea6b8]">
                <span>{caseStudy.period}</span>
                <span aria-hidden="true">·</span>
                <span>{caseStudy.location}</span>
                <span aria-hidden="true">·</span>
                <span className="text-[#a67923] dark:text-[#d4a853]">{caseStudy.domain}</span>
              </p>
              <h2
                id={`dialog-title-${caseStudy.id}`}
                className="font-display mt-2 text-2xl font-semibold tracking-tight text-[#0e172a] dark:text-[#f3ead8] sm:text-3xl"
              >
                {caseStudy.company}
              </h2>
              <p className="mt-1 text-sm font-medium text-[#3e4b61] dark:text-[#c2b9a7]">
                {caseStudy.role}
              </p>
            </div>

            <button
              type="button"
              autoFocus
              aria-label={labels.close}
              onClick={() => dialogRef.current?.close()}
              className="inline-flex min-h-[40px] min-w-[40px] items-center justify-center rounded-xl border border-[#0e172a]/15 bg-[#f3ece0] text-[#0e172a] transition-colors hover:border-[#a67923] dark:border-[#e8dcc8]/15 dark:bg-[#162038] dark:text-[#f3ead8] dark:hover:border-[#d4a853] shrink-0"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>

          <div>
            <h3 className="font-mono-tabular text-xs font-semibold text-[#a67923] dark:text-[#d4a853]">
              01. {labels.challengeHeading}
            </h3>
            <p className="mt-2.5 text-[15px] leading-relaxed text-[#2c384e] dark:text-[#d7cfbe]">
              {caseStudy.challenge}
            </p>
          </div>

          <div>
            <h3 className="font-mono-tabular text-xs font-semibold text-[#a67923] dark:text-[#d4a853]">
              02. {labels.architectureHeading}
            </h3>
            <ul className="mt-3 space-y-2.5">
              {caseStudy.architectureNotes.map((note, idx) => (
                <li
                  key={idx}
                  className="relative pl-4 text-sm leading-relaxed text-[#3e4b61] dark:text-[#c9c0ae] before:absolute before:top-2.5 before:left-0 before:h-1 before:w-2 before:rounded-full before:bg-[#a67923] dark:before:bg-[#d4a853]"
                >
                  {note}
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="font-mono-tabular text-xs font-semibold text-[#a67923] dark:text-[#d4a853]">
              03. {labels.outcomesHeading}
            </h3>
            <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {caseStudy.outcomes.map((o, idx) => (
                <div
                  key={idx}
                  className="rounded-xl border border-[#0e172a]/10 bg-[#f3ece0] p-4 dark:border-[#e8dcc8]/12 dark:bg-[#141d33]"
                >
                  <div className="font-display font-mono-tabular text-2xl font-bold text-[#a67923] dark:text-[#e8c47a]">
                    {o.metric}
                  </div>
                  <p className="mt-1.5 text-sm leading-snug text-[#0e172a] dark:text-[#f3ead8]">
                    {o.detail}
                  </p>
                  <p className="mt-2 font-mono-tabular text-[11px] text-[#697488] dark:text-[#8b93a6]">
                    {o.source}
                  </p>
                </div>
              ))}
            </div>
          </div>

          <div className="border-t border-[#0e172a]/12 pt-4 dark:border-[#e8dcc8]/12">
            <p className="text-xs font-semibold text-[#697488] dark:text-[#8b93a6]">
              {labels.stackHeading}
            </p>
            <div className="mt-2 flex flex-wrap items-center gap-x-2.5 gap-y-1 font-mono-tabular text-xs text-[#2c384e] dark:text-[#d7cfbe]">
              {caseStudy.stack.map((tech, idx) => (
                <span key={tech} className="inline-flex items-center gap-2.5">
                  <span>{tech}</span>
                  {idx < caseStudy.stack.length - 1 && (
                    <span className="text-[#0e172a]/25 dark:text-[#e8dcc8]/25" aria-hidden="true">
                      ·
                    </span>
                  )}
                </span>
              ))}
            </div>
          </div>

          <div className="flex items-center justify-between gap-3 border-t border-[#0e172a]/12 pt-4 dark:border-[#e8dcc8]/12">
            <button
              type="button"
              onClick={() => onNavigate("prev")}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-[#0e172a]/15 px-3.5 py-2 text-xs font-semibold text-[#0e172a] transition-colors hover:border-[#a67923] dark:border-[#e8dcc8]/15 dark:text-[#f3ead8] dark:hover:border-[#d4a853]"
            >
              <ChevronLeft className="h-4 w-4" aria-hidden="true" />
              <span>{labels.previous}</span>
            </button>

            <button
              type="button"
              onClick={() => onNavigate("next")}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-[#0e172a]/15 px-3.5 py-2 text-xs font-semibold text-[#0e172a] transition-colors hover:border-[#a67923] dark:border-[#e8dcc8]/15 dark:text-[#f3ead8] dark:hover:border-[#d4a853]"
            >
              <span>{labels.next}</span>
              <ChevronRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      )}
    </dialog>
  );
}
