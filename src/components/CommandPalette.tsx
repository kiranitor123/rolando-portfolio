import { useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowRight,
  Compass,
  Download,
  FileText,
  Layers,
  Search,
  SlidersHorizontal,
  X,
} from "lucide-react";
import type { LocalizedPortfolio } from "../data/portfolio";
import { searchCommands, type CommandItem } from "../utils/portfolioLogic";

interface CommandPaletteProps {
  open: boolean;
  onClose: () => void;
  commands: CommandItem[];
  labels: LocalizedPortfolio["ui"]["commandPalette"];
}

const GROUP_ORDER: CommandItem["group"][] = [
  "navigation",
  "resumes",
  "caseStudies",
  "layers",
  "actions",
];

function GroupIcon({ group }: { group: CommandItem["group"] }) {
  switch (group) {
    case "navigation":
      return <Compass className="h-4 w-4 text-[#a67923] dark:text-[#d4a853]" aria-hidden="true" />;
    case "layers":
      return <Layers className="h-4 w-4 text-[#697488] dark:text-[#9ea6b8]" aria-hidden="true" />;
    case "caseStudies":
      return <FileText className="h-4 w-4 text-[#697488] dark:text-[#9ea6b8]" aria-hidden="true" />;
    case "resumes":
      return <Download className="h-4 w-4 text-[#a67923] dark:text-[#d4a853]" aria-hidden="true" />;
    case "actions":
      return <SlidersHorizontal className="h-4 w-4 text-[#697488] dark:text-[#9ea6b8]" aria-hidden="true" />;
  }
}

export function CommandPalette({ open, onClose, commands, labels }: CommandPaletteProps) {
  const [query, setQuery] = useState("");
  const [activeIndex, setActiveIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  const filtered = useMemo(() => searchCommands(commands, query), [commands, query]);

  const grouped = useMemo(() => {
    const map = new Map<CommandItem["group"], CommandItem[]>();
    for (const g of GROUP_ORDER) {
      map.set(g, []);
    }
    for (const item of filtered) {
      map.get(item.group)?.push(item);
    }
    return GROUP_ORDER.map((group) => ({
      group,
      items: map.get(group) ?? [],
    })).filter((section) => section.items.length > 0);
  }, [filtered]);

  const flatOrdered = useMemo(
    () => grouped.flatMap((section) => section.items),
    [grouped]
  );

  useEffect(() => {
    if (open) {
      setQuery("");
      setActiveIndex(0);
      window.setTimeout(() => inputRef.current?.focus(), 10);
    }
  }, [open]);

  useEffect(() => {
    setActiveIndex(0);
  }, [query]);

  useEffect(() => {
    if (!open) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        onClose();
      } else if (e.key === "ArrowDown") {
        e.preventDefault();
        setActiveIndex((prev) =>
          flatOrdered.length === 0 ? 0 : (prev + 1) % flatOrdered.length
        );
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        setActiveIndex((prev) =>
          flatOrdered.length === 0
            ? 0
            : (prev - 1 + flatOrdered.length) % flatOrdered.length
        );
      } else if (e.key === "Enter" && flatOrdered[activeIndex]) {
        e.preventDefault();
        const chosen = flatOrdered[activeIndex];
        onClose();
        chosen.run();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [open, flatOrdered, activeIndex, onClose]);

  if (!open) return null;

  let runningIndex = -1;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={labels.title}
      data-testid="command-palette"
      className="fixed inset-0 z-50 flex items-start justify-center bg-[#050812]/72 px-4 pt-[12vh]"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) {
          onClose();
        }
      }}
    >
      <div className="w-full max-w-xl overflow-hidden rounded-2xl border border-[#0e172a]/15 bg-[#faf6ee] shadow-2xl dark:border-[#d4a853]/25 dark:bg-[#0f1629]">
        <div className="flex items-center gap-3 border-b border-[#0e172a]/12 px-4 py-3.5 dark:border-[#e8dcc8]/12">
          <Search className="h-4 w-4 text-[#a67923] dark:text-[#d4a853] shrink-0" aria-hidden="true" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={labels.placeholder}
            aria-label={labels.placeholder}
            className="w-full bg-transparent text-sm text-[#0e172a] placeholder:text-[#697488] focus:outline-none dark:text-[#f3ead8] dark:placeholder:text-[#7c8599]"
          />
          <button
            type="button"
            onClick={onClose}
            aria-label="Close command palette"
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-[#697488] transition-colors hover:bg-[#0e172a]/5 hover:text-[#0e172a] dark:text-[#9ea6b8] dark:hover:bg-[#e8dcc8]/10 dark:hover:text-[#f3ead8] shrink-0"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <div className="max-h-[56vh] overflow-y-auto p-2">
          {flatOrdered.length === 0 ? (
            <div className="px-4 py-10 text-center text-sm text-[#697488] dark:text-[#9ea6b8]">
              {labels.empty}
            </div>
          ) : (
            grouped.map((section) => (
              <div key={section.group} className="mb-2 last:mb-0">
                <p className="px-3 py-1.5 font-mono-tabular text-[11px] font-medium text-[#697488] dark:text-[#8b93a6]">
                  {labels.groups[section.group]}
                </p>
                <ul>
                  {section.items.map((item) => {
                    runningIndex += 1;
                    const idx = runningIndex;
                    const isSelected = idx === activeIndex;
                    return (
                      <li key={item.id}>
                        <button
                          type="button"
                          onMouseEnter={() => setActiveIndex(idx)}
                          onClick={() => {
                            onClose();
                            item.run();
                          }}
                          className={`flex w-full items-center justify-between gap-3 rounded-xl px-3 py-2.5 text-left transition-colors ${
                            isSelected
                              ? "bg-[#a67923]/12 text-[#0e172a] dark:bg-[#d4a853]/18 dark:text-[#f3ead8]"
                              : "text-[#2c384e] hover:bg-[#0e172a]/5 dark:text-[#c9c0ae] dark:hover:bg-[#e8dcc8]/[0.06]"
                          }`}
                        >
                          <div className="flex min-w-0 items-center gap-3">
                            <GroupIcon group={item.group} />
                            <div className="min-w-0">
                              <div className="truncate text-sm font-medium">{item.title}</div>
                              {item.subtitle && (
                                <div className="truncate text-xs text-[#697488] dark:text-[#8b93a6]">
                                  {item.subtitle}
                                </div>
                              )}
                            </div>
                          </div>

                          <div className="flex items-center gap-2 shrink-0">
                            {item.shortcut && (
                              <span className="font-mono-tabular text-[11px] text-[#697488] dark:text-[#8b93a6]">
                                {item.shortcut}
                              </span>
                            )}
                            <ArrowRight
                              className={`h-3.5 w-3.5 transition-opacity ${
                                isSelected
                                  ? "opacity-100 text-[#a67923] dark:text-[#e8c47a]"
                                  : "opacity-0"
                              }`}
                              aria-hidden="true"
                            />
                          </div>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </div>
            ))
          )}
        </div>

        <div className="flex items-center justify-between border-t border-[#0e172a]/12 bg-[#f3ece0] px-4 py-2.5 text-[11px] text-[#697488] dark:border-[#e8dcc8]/12 dark:bg-[#0a1020] dark:text-[#8b93a6]">
          <span>{labels.hint}</span>
          <span className="font-mono-tabular">ESC</span>
        </div>
      </div>
    </div>
  );
}
