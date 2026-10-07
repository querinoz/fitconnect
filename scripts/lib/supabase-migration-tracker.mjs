/**
 * Production has two migration trackers:
 * - public.schema_migrations (repo runner): 001–032
 * - supabase_migrations.schema_migrations (Supabase MCP apply_migration): 017–040
 * A file is already applied when either tracker records it.
 * MCP names are sometimes stored without the numeric prefix (017–032) and
 * sometimes with it (033–040).
 */

export function fileRecordedInMcpTracker(filename, recordedNames) {
  const stem = filename.replace(/\.sql$/i, "");
  const unprefixed = stem.replace(/^\d+_/, "");
  for (const raw of recordedNames) {
    if (raw == null) continue;
    const name = String(raw).trim();
    if (!name) continue;
    const nameStem = name.replace(/\.sql$/i, "");
    const nameUnprefixed = nameStem.replace(/^\d+_/, "");
    if (
      name === filename ||
      nameStem === stem ||
      nameUnprefixed === unprefixed ||
      nameUnprefixed === stem
    ) {
      return true;
    }
  }
  return false;
}

const NAME_COLUMNS = ["name", "version"];

export async function loadAppliedMcpNames(client) {
  const exists = await client.query(
    `select 1
     from information_schema.tables
     where table_schema = 'supabase_migrations'
       and table_name = 'schema_migrations'`
  );
  if (!exists.rows?.length) return [];

  const cols = await client.query(
    `select column_name
     from information_schema.columns
     where table_schema = 'supabase_migrations'
       and table_name = 'schema_migrations'`
  );
  const present = new Set(cols.rows.map((row) => row.column_name));
  const selected = NAME_COLUMNS.filter((column) => present.has(column));
  if (selected.length === 0) return [];

  const { rows } = await client.query(
    `select ${selected.join(", ")} from supabase_migrations.schema_migrations`
  );
  const names = [];
  for (const row of rows) {
    for (const column of selected) {
      if (row[column] != null && String(row[column]).trim()) {
        names.push(String(row[column]));
      }
    }
  }
  return names;
}
