import { readdir, readFile } from "node:fs/promises";
import path from "node:path";

export const LIGHTHOUSE_RESULTS_DIRECTORY = ".lighthouseci";

const BUDGETED_RESOURCE_TYPES = new Set(["Document", "Stylesheet", "Script", "Font"]);

function isLighthouseReportFile(fileName) {
  return fileName.startsWith("lhr-") && fileName.endsWith(".json");
}

async function readReport(fileName) {
  const reportPath = path.join(LIGHTHOUSE_RESULTS_DIRECTORY, fileName);
  const reportText = await readFile(reportPath, "utf8");

  return JSON.parse(reportText);
}

export async function readLighthouseReports() {
  const fileNames = await readdir(LIGHTHOUSE_RESULTS_DIRECTORY);
  const reportFileNames = fileNames.filter(isLighthouseReportFile).sort();

  if (reportFileNames.length === 0) {
    throw new Error(`No Lighthouse reports found in ${LIGHTHOUSE_RESULTS_DIRECTORY}. Run "lhci collect" first.`);
  }

  return Promise.all(reportFileNames.map(readReport));
}

export function measureFirstLoadBytes(report) {
  return report.audits["network-requests"].details.items
    .filter((request) => BUDGETED_RESOURCE_TYPES.has(request.resourceType))
    .reduce((total, request) => total + request.transferSize, 0);
}

export function formatKilobytes(bytes) {
  return `${(bytes / 1024).toFixed(1)} KB`;
}
