import { appendFile, writeFile } from "node:fs/promises";
import path from "node:path";
import {
  formatKilobytes,
  LIGHTHOUSE_RESULTS_DIRECTORY,
  measureFirstLoadBytes,
  readLighthouseReports,
} from "./read-lighthouse-reports.mjs";

const IGNORED_SCORE_DISPLAY_MODES = new Set(["informative", "notApplicable", "manual", "error"]);
const SUMMARY_FILE_NAME = "summary.md";

function categoryScoreColumn(label, categoryId) {
  return { label, readValue: (report) => Math.round(report.categories[categoryId].score * 100) };
}

function metricColumn(label, auditId) {
  return { label, readValue: (report) => report.audits[auditId].displayValue };
}

const SUMMARY_COLUMNS = [
  categoryScoreColumn("Perf", "performance"),
  categoryScoreColumn("A11y", "accessibility"),
  categoryScoreColumn("Best pr.", "best-practices"),
  categoryScoreColumn("SEO", "seo"),
  metricColumn("FCP", "first-contentful-paint"),
  metricColumn("LCP", "largest-contentful-paint"),
  metricColumn("TBT", "total-blocking-time"),
  metricColumn("CLS", "cumulative-layout-shift"),
  metricColumn("SI", "speed-index"),
  { label: "First load", readValue: (report) => formatKilobytes(measureFirstLoadBytes(report)) },
];

function formatTableRow(cells) {
  return `| ${cells.join(" | ")} |`;
}

function groupReportsByUrl(reports) {
  const reportsByUrl = new Map();

  for (const report of reports) {
    const urlReports = reportsByUrl.get(report.finalDisplayedUrl) ?? [];
    reportsByUrl.set(report.finalDisplayedUrl, [...urlReports, report]);
  }

  return reportsByUrl;
}

function isLosingPoints(audit) {
  return audit.score !== null && audit.score < 1 && !IGNORED_SCORE_DISPLAY_MODES.has(audit.scoreDisplayMode);
}

function collectAuditsLosingPoints(reports) {
  const auditLines = new Map();

  for (const report of reports) {
    for (const [auditId, audit] of Object.entries(report.audits)) {
      if (isLosingPoints(audit) && !auditLines.has(auditId)) {
        const detail = audit.displayValue ? `: ${audit.displayValue}` : "";
        auditLines.set(auditId, `- ${audit.title}${detail}`);
      }
    }
  }

  return [...auditLines.values()];
}

function buildUrlSummary(url, reports) {
  const labels = ["Run", ...SUMMARY_COLUMNS.map((column) => column.label)];
  const runRows = reports.map((report, index) =>
    formatTableRow([index + 1, ...SUMMARY_COLUMNS.map((column) => column.readValue(report))]),
  );
  const auditLines = collectAuditsLosingPoints(reports);

  return [
    `## Lighthouse: ${url}`,
    "",
    formatTableRow(labels),
    formatTableRow(labels.map(() => "---")),
    ...runRows,
    "",
    "### Audits below full score in any run",
    "",
    ...(auditLines.length > 0 ? auditLines : ["None."]),
    "",
  ].join("\n");
}

function buildSummary(reports) {
  return [...groupReportsByUrl(reports)].map(([url, urlReports]) => buildUrlSummary(url, urlReports)).join("\n");
}

const summary = buildSummary(await readLighthouseReports());

console.log(summary);
await writeFile(path.join(LIGHTHOUSE_RESULTS_DIRECTORY, SUMMARY_FILE_NAME), summary);

if (process.env.GITHUB_STEP_SUMMARY) {
  await appendFile(process.env.GITHUB_STEP_SUMMARY, summary);
}
