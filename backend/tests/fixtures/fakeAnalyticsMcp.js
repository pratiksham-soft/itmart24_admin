// Controlled stdio JSON-lines MCP fixture for AI-GROWTH-ENGINE-02A tests. No network or Google access.
const fs = require("node:fs");
const readline = require("node:readline");

const logPath = process.argv[2];
const scenarioPath = process.argv[3];
const scenario = JSON.parse(fs.readFileSync(scenarioPath, "utf8"));

function log(entry) {
  if (!logPath) return;
  try { fs.appendFileSync(logPath, JSON.stringify(entry) + "\n"); } catch { /* test logging only */ }
}

function send(message) {
  process.stdout.write(JSON.stringify(message) + "\n");
}

const rl = readline.createInterface({ input: process.stdin, crlfDelay: Infinity });
let gscCallCount = 0;
let ga4PropertyCallCount = 0;
let ga4ReportCallCount = 0;

rl.on("line", (line) => {
  if (!line.trim()) return;
  let message;
  try { message = JSON.parse(line); } catch { return; }
  log({ method: message.method, params: message.params || null });
  if (message.method === "initialize") {
    send({ jsonrpc: "2.0", id: message.id, result: { protocolVersion: "2024-11-05", capabilities: {}, serverInfo: { name: "fixture-analytics-mcp", version: "1.0.0" } } });
    return;
  }
  if (message.method === "notifications/initialized") return;
  if (message.method !== "tools/call") return;
  const name = message.params && message.params.name;
  const args = (message.params && message.params.arguments) || {};
  let result;
  if (name === "query_search_analytics") {
    gscCallCount++;
    if (scenario.gscError || (scenario.gscFailOnCall && gscCallCount === scenario.gscFailOnCall)) {
      result = { content: [{ type: "text", text: JSON.stringify({ error: scenario.gscError || { code: 503, message: `fixture failure on GSC call ${gscCallCount}` } }) }], isError: true };
    } else {
      const dims = Array.isArray(args.dimensions) ? args.dimensions : [];
      let rows = [];
      if (dims.length === 0) rows = scenario.gscTotals || [];
      else if (dims.length === 1) rows = scenario.gscPages || [];
      else rows = scenario.gscQueries || [];
      result = { content: [{ type: "text", text: JSON.stringify({ rows, warnings: scenario.gscWarnings || [], truncated: scenario.gscTruncated === true }) }] };
    }
  } else if (name === "get_property_details") {
    ga4PropertyCallCount++;
    if (scenario.ga4PropertyError || (scenario.ga4PropertyFailOnCall && ga4PropertyCallCount === scenario.ga4PropertyFailOnCall)) {
      result = { content: [{ type: "text", text: JSON.stringify({ error: scenario.ga4PropertyError || { code: 503, message: "fixture GA4 property metadata failure" } }) }], isError: true };
    } else {
      const timezone = Object.prototype.hasOwnProperty.call(scenario, "ga4PropertyTimezone")
        ? scenario.ga4PropertyTimezone
        : "UTC";
      result = {
        content: [{
          type: "text",
          text: JSON.stringify({
            name: `properties/${args.property_id}`,
            display_name: "fixture-property",
            time_zone: timezone,
          }),
        }],
      };
    }
  } else if (name === "run_report") {
    ga4ReportCallCount++;
    if (scenario.ga4Error || (scenario.ga4FailOnReportCall && ga4ReportCallCount === scenario.ga4FailOnReportCall)) {
      result = { content: [{ type: "text", text: JSON.stringify({ error: scenario.ga4Error || { code: 503, message: `fixture failure on GA4 report call ${ga4ReportCallCount}` } }) }], isError: true };
    } else {
      const configured = Array.isArray(scenario.ga4Rows) ? scenario.ga4Rows : [];
      const rows = configured.map((row) => ({ dimension_values: [{ value: row.landing }], metric_values: (row.metrics || []).map((value) => ({ value: value === null ? null : String(value) })) }));
      const reportTimezone = Object.prototype.hasOwnProperty.call(scenario, "ga4ReportTimezone")
        ? scenario.ga4ReportTimezone
        : (Object.prototype.hasOwnProperty.call(scenario, "ga4PropertyTimezone") ? scenario.ga4PropertyTimezone : "UTC");
      result = {
        content: [{
          type: "text",
          text: JSON.stringify({
            dimension_headers: [{ name: "landingPagePlusQueryString" }],
            metric_headers: [{ name: "sessions" }, { name: "engagedSessions" }, { name: "engagementRate" }],
            rows,
            row_count: scenario.ga4RowCount === undefined ? rows.length : scenario.ga4RowCount,
            metadata: reportTimezone === null || reportTimezone === undefined ? {} : { time_zone: reportTimezone },
            quota: scenario.ga4Quota || { tokensPerDay: { consumed: 1, remaining: 1999 } },
          }),
        }],
      };
    }
  } else {
    result = { content: [{ type: "text", text: JSON.stringify({ error: { message: `Unsupported fixture tool: ${name}` } }) }], isError: true };
  }
  send({ jsonrpc: "2.0", id: message.id, result });
});
