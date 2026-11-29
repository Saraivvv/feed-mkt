import assert from "node:assert/strict";
import { load } from "cheerio";
import { crmSimulator } from "./crm-simulator.mjs";

const $ = load(crmSimulator());
const scenarios = JSON.parse($("#crm-requests").text());
assert.equal(scenarios.length, 3);
for (const [i, scenario] of scenarios.entries()) {
  const transcript = $(".transcription details").eq(i).text();
  assert.ok(scenario.paths.length >= 2);
  for (const field of ["label", "owner", "next", "due", "proposal"]) {
    const values = scenario.paths.map(path => path[field]);
    assert.equal(new Set(values).size, values.length, scenario.name + " / " + field);
    for (const value of values) {
      assert.ok(value?.trim() && transcript.toLowerCase().includes(value.toLowerCase()), value);
    }
  }
}
