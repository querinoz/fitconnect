export type ZenithNavItem = {
  id: string;
  href: string;
  label: string;
  group?: string;
};

export function activeNavItem(pathname: string, items: readonly ZenithNavItem[]): ZenithNavItem | null {
  const matches = items.filter(
    (item) => pathname === item.href || (item.href !== "/" && pathname.startsWith(`${item.href}/`))
  );
  matches.sort((a, b) => b.href.length - a.href.length);
  return matches[0] ?? null;
}
