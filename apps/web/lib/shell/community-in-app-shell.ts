/** Community stays on its public route, but a signed-in visitor sees the app shell. */
export function shouldRenderCommunityInAppShell(
  pathname: string | null | undefined,
  user: { id: string } | null | undefined
): boolean {
  if (!user?.id || !pathname) return false;
  return pathname === "/community" || pathname.startsWith("/community/");
}
