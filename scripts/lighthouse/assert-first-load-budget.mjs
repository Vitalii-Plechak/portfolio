import { formatKilobytes, measureFirstLoadBytes, readLighthouseReports } from "./read-lighthouse-reports.mjs";

const FIRST_LOAD_BUDGET_BYTES = 400 * 1024;

const reportsOverBudget = (await readLighthouseReports()).filter(
  (report) => measureFirstLoadBytes(report) > FIRST_LOAD_BUDGET_BYTES,
);

for (const report of reportsOverBudget) {
  const firstLoad = formatKilobytes(measureFirstLoadBytes(report));
  const budget = formatKilobytes(FIRST_LOAD_BUDGET_BYTES);
  console.error(`${report.finalDisplayedUrl}: first load ${firstLoad} is over the ${budget} budget`);
}

if (reportsOverBudget.length > 0) {
  process.exit(1);
}
