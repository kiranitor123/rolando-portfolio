import { useEffect, useRef } from "react";
import type { CaseStudy, LocalizedPortfolio } from "../data/portfolio";

interface CaseStudyDialogProps {
  caseStudy: CaseStudy | null;
  labels: LocalizedPortfolio["ui"]["dialog"];
  onClose: () => void;
}

export function CaseStudyDialog({ caseStudy, labels, onClose }: CaseStudyDialogProps) {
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

    dialog.addEventListener("close", handleClose);

    // Fallback for browsers without declarative closedby="any" support
    let cleanupFallback: (() => void) | undefined;
    if (!("closedBy" in HTMLDialogElement.prototype)) {
      const isOutside = (e: PointerEvent) => {
        const rect = dialog.getBoundingClientRect();
        return (
          e.clientX < rect.left ||
          e.clientX > rect.right ||
          e.clientY < rect.top ||
          e.clientY > rect.bottom
        );
      };
      let pressedOutside = false;
      const onPointerDown = (e: PointerEvent) => {
        pressedOutside = isOutside(e);
      };
      const onPointerUp = (e: PointerEvent) => {
        if (pressedOutside && isOutside(e) && dialog.open) {
          dialog.close();
        }
      };
      dialog.addEventListener("pointerdown", onPointerDown);
      dialog.addEventListener("pointerup", onPointerUp);
      cleanupFallback = () => {
        dialog.removeEventListener("pointerdown", onPointerDown);
        dialog.removeEventListener("pointerup", onPointerUp);
      };
    }

    return () => {
      dialog.removeEventListener("close", handleClose);
      cleanupFallback?.();
    };
  }, [onClose]);

  return (
    <dialog
      ref={dialogRef}
      className="case-dialog"
      {...({ closedby: "any" } as Record<string, string>)}
      aria-labelledby={caseStudy ? `dialog-title-${caseStudy.id}` : undefined}
    >
      {caseStudy && (
        <div className="dialog-inner">
          <div className="dialog-top">
            <div>
              <p className="flagship-meta">
                <span>{caseStudy.period}</span>
                <span>{caseStudy.location}</span>
                <span>{caseStudy.domain}</span>
              </p>
              <h1 id={`dialog-title-${caseStudy.id}`} className="dialog-title">
                {caseStudy.company}
              </h1>
              <p className="flagship-role" style={{ marginBottom: 0, marginTop: "0.25rem" }}>
                {caseStudy.role}
              </p>
            </div>
            <button
              type="button"
              className="dialog-close"
              autoFocus
              onClick={() => dialogRef.current?.close()}
            >
              {labels.close}
            </button>
          </div>

          <p className="flagship-summary" style={{ marginBottom: 0 }}>
            {caseStudy.summary}
          </p>

          <div>
            <h2 className="sub-block-title" style={{ fontSize: "1.05rem" }}>
              {labels.architectureHeading}
            </h2>
            <ul className="bullet-list" style={{ marginBottom: 0 }}>
              {caseStudy.architectureNotes.map((note, idx) => (
                <li key={idx} className="bullet-item">
                  {note}
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h2 className="sub-block-title" style={{ fontSize: "1.05rem" }}>
              {labels.outcomesHeading}
            </h2>
            <div style={{ display: "grid", gap: "0.75rem", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))" }}>
              {caseStudy.outcomes.map((o, idx) => (
                <div
                  key={idx}
                  style={{
                    padding: "0.85rem",
                    backgroundColor: "var(--bg-elevated)",
                    border: "1px solid var(--border)",
                    borderRadius: "var(--radius-panel)",
                  }}
                >
                  <div className="metric-value" style={{ fontSize: "1.45rem" }}>
                    {o.metric}
                  </div>
                  <div className="metric-detail" style={{ fontSize: "0.86rem" }}>
                    {o.detail}
                  </div>
                  <div className="metric-source">{o.source}</div>
                </div>
              ))}
            </div>
          </div>

          <div>
            <h2 className="sub-block-title" style={{ fontSize: "0.95rem" }}>
              {labels.stackHeading}
            </h2>
            <ul className="tag-row">
              {caseStudy.stack.map((tech) => (
                <li key={tech} className="tech-tag">
                  {tech}
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}
    </dialog>
  );
}
