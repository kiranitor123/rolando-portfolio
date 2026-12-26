import type {
  CaseStudy,
  LocalizedPortfolio,
  ResumeVariant,
  StackFilter,
} from "../data/portfolio";

export interface CommandItem {
  id: string;
  group: "navigation" | "layers" | "caseStudies" | "resumes" | "actions";
  title: string;
  subtitle?: string;
  keywords: string[];
  shortcut?: string;
  run: () => void;
}

export function matchesStackFilter(study: CaseStudy, filter: StackFilter): boolean {
  if (filter === "All") return true;
  const joined = study.stack.join(" ").toLowerCase();
  if (filter === "Angular") return joined.includes("angular");
  if (filter === "React / Next.js") return joined.includes("react") || joined.includes("next.js");
  if (filter === "Node.js") return joined.includes("node.js");
  if (filter === "Java / Spring") return joined.includes("java") || joined.includes("spring");
  if (filter === "AWS / Azure") return joined.includes("aws") || joined.includes("azure");
  return true;
}

export function getRecruiterTrackBundle(
  trackId: ResumeVariant["id"],
  content: LocalizedPortfolio
): {
  track: ResumeVariant;
  relatedStudies: CaseStudy[];
} {
  const track =
    content.resumeVariants.find((v) => v.id === trackId) ?? content.resumeVariants[0];
  const idSet = new Set(track.relatedCaseStudyIds);
  const relatedStudies = content.caseStudies.filter((c) => idSet.has(c.id));
  return { track, relatedStudies };
}

export function getAdjacentCaseStudyId(
  studies: CaseStudy[],
  currentId: string | null,
  direction: "prev" | "next"
): string | null {
  if (!currentId || studies.length === 0) return null;
  const index = studies.findIndex((s) => s.id === currentId);
  if (index === -1) return studies[0].id;
  const delta = direction === "next" ? 1 : -1;
  const nextIndex = (index + delta + studies.length) % studies.length;
  return studies[nextIndex].id;
}

export function clampExplodeFactor(value: number): number {
  if (!Number.isFinite(value)) return 0;
  return Math.max(0, Math.min(1, value));
}

function normalizeText(value: string): string {
  return value
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .trim();
}

export function searchCommands(items: CommandItem[], query: string): CommandItem[] {
  const normalized = normalizeText(query);
  if (!normalized) return items;

  const tokens = normalized.split(/\s+/).filter(Boolean);

  const scored: { item: CommandItem; score: number }[] = [];

  for (const item of items) {
    const title = normalizeText(item.title);
    const subtitle = normalizeText(item.subtitle ?? "");
    const keywords = normalizeText(item.keywords.join(" "));
    const haystack = `${title} ${subtitle} ${keywords}`;

    if (!tokens.every((token) => haystack.includes(token))) {
      continue;
    }

    let score = 0;
    if (title.startsWith(normalized)) score += 100;
    else if (title.includes(normalized)) score += 60;
    else if (keywords.includes(normalized)) score += 35;
    else score += 20;

    scored.push({ item, score });
  }

  scored.sort((a, b) => b.score - a.score);
  return scored.map((entry) => entry.item);
}
