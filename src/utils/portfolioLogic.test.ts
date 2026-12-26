import test from "node:test";
import assert from "node:assert/strict";
import { PORTFOLIO_CONTENT } from "../data/portfolio";
import {
  clampExplodeFactor,
  getAdjacentCaseStudyId,
  getRecruiterTrackBundle,
  matchesStackFilter,
  searchCommands,
  type CommandItem,
} from "./portfolioLogic";

test("matchesStackFilter filters case studies accurately", () => {
  const studies = PORTFOLIO_CONTENT.en.caseStudies;
  const all = studies.filter((s) => matchesStackFilter(s, "All"));
  assert.equal(all.length, studies.length);

  const javaStudies = studies.filter((s) => matchesStackFilter(s, "Java / Spring"));
  assert.deepEqual(
    javaStudies.map((s) => s.id),
    ["stealth-startup"]
  );

  const nodeStudies = studies.filter((s) => matchesStackFilter(s, "Node.js"));
  assert.deepEqual(
    nodeStudies.map((s) => s.id),
    ["stealth-startup", "wondersign", "latgo"]
  );
});

test("getRecruiterTrackBundle returns matching resume and related case studies", () => {
  const bundle = getRecruiterTrackBundle("fs-angular-java", PORTFOLIO_CONTENT.en);
  assert.equal(bundle.track.id, "fs-angular-java");
  assert.equal(bundle.track.filename, "Rolando_Alvarez_Senior_FullStack_Angular_Java.docx");
  assert.equal(bundle.relatedStudies.length, 3);
  assert.equal(bundle.relatedStudies[0].id, "stealth-startup");
});

test("getAdjacentCaseStudyId wraps circularly in both directions", () => {
  const studies = PORTFOLIO_CONTENT.en.caseStudies;
  assert.equal(getAdjacentCaseStudyId(studies, studies[0].id, "next"), studies[1].id);
  assert.equal(
    getAdjacentCaseStudyId(studies, studies[0].id, "prev"),
    studies[studies.length - 1].id
  );
  assert.equal(
    getAdjacentCaseStudyId(studies, studies[studies.length - 1].id, "next"),
    studies[0].id
  );
  assert.equal(getAdjacentCaseStudyId(studies, null, "next"), null);
});

test("clampExplodeFactor clamps out-of-range and NaN values", () => {
  assert.equal(clampExplodeFactor(-0.5), 0);
  assert.equal(clampExplodeFactor(1.7), 1);
  assert.equal(clampExplodeFactor(0.45), 0.45);
  assert.equal(clampExplodeFactor(Number.NaN), 0);
});

test("searchCommands performs accent-insensitive ranked search", () => {
  const noop = () => {};
  const commands: CommandItem[] = [
    {
      id: "cv-java",
      group: "resumes",
      title: "Full Stack: Angular + Java Spring",
      subtitle: "Download DOCX",
      keywords: ["java", "spring", "resume", "cv"],
      run: noop,
    },
    {
      id: "nav-arch",
      group: "navigation",
      title: "Arquitectura 3D",
      subtitle: "Sección principal",
      keywords: ["3d", "hero", "capas"],
      run: noop,
    },
  ];

  assert.equal(searchCommands(commands, "").length, 2);
  const javaResults = searchCommands(commands, "java cv");
  assert.deepEqual(
    javaResults.map((c) => c.id),
    ["cv-java"]
  );
  const accentResults = searchCommands(commands, "seccion");
  assert.deepEqual(
    accentResults.map((c) => c.id),
    ["nav-arch"]
  );
});
