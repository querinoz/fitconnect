import test from "node:test";
import assert from "node:assert/strict";
import {
  fileRecordedInMcpTracker,
  loadAppliedMcpNames
} from "./lib/supabase-migration-tracker.mjs";

test("matches MCP names with and without the numeric prefix", () => {
  const recorded = [
    "strength_workout_engine",
    "040_athlete_first_identity",
    "20260925150612"
  ];
  assert.equal(fileRecordedInMcpTracker("017_strength_workout_engine.sql", recorded), true);
  assert.equal(fileRecordedInMcpTracker("040_athlete_first_identity.sql", recorded), true);
  assert.equal(fileRecordedInMcpTracker("041_persona_assistant.sql", recorded), false);
  assert.equal(fileRecordedInMcpTracker("033_spots_redact_and_analytics.sql", recorded), false);
});

test("033 is recorded when the MCP name includes the number", () => {
  assert.equal(
    fileRecordedInMcpTracker("033_spots_redact_and_analytics.sql", ["033_spots_redact_and_analytics"]),
    true
  );
});

test("missing MCP tracker is an empty applied set", async () => {
  const client = {
    async query(sql) {
      if (String(sql).includes("information_schema.tables")) return { rows: [] };
      throw new Error("should not read schema_migrations when the tracker is absent");
    }
  };
  assert.deepEqual(await loadAppliedMcpNames(client), []);
});

test("loads name and version columns only", async () => {
  const client = {
    async query(sql) {
      const text = String(sql);
      if (text.includes("information_schema.tables")) return { rows: [{ "?column?": 1 }] };
      if (text.includes("information_schema.columns")) {
        return { rows: [{ column_name: "version" }, { column_name: "name" }, { column_name: "statements" }] };
      }
      assert.match(text, /select name, version from supabase_migrations\.schema_migrations/);
      assert.doesNotMatch(text, /statements/);
      return { rows: [{ version: "20260925150612", name: "040_athlete_first_identity" }] };
    }
  };
  assert.deepEqual(await loadAppliedMcpNames(client), ["040_athlete_first_identity", "20260925150612"]);
});
