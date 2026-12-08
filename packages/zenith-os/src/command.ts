export type ZenithCommand = {
  id: string;
  label: string;
  group: string;
  keywords?: readonly string[];
  href?: string;
};

export function rankCommands<T extends ZenithCommand>(query: string, commands: readonly T[]): T[] {
  const terms = query.trim().toLowerCase().split(/\s+/).filter(Boolean);
  if (terms.length === 0) return [...commands];

  const scored = commands.flatMap((command) => {
    const hay = [command.label, command.id, ...(command.keywords ?? [])].join(" ").toLowerCase();
    if (!terms.every((term) => hay.includes(term))) return [];
    const label = command.label.toLowerCase();
    const score = terms.reduce(
      (sum, term) => sum + (label.startsWith(term) ? 3 : label.includes(term) ? 2 : 1),
      0
    );
    return [{ command, score }];
  });

  scored.sort((a, b) => b.score - a.score || a.command.label.localeCompare(b.command.label));
  return scored.map((row) => row.command);
}
