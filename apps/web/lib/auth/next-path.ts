/**
 * `next` value for sign-in redirects: the path plus its query, so deep links such as
 * /train?fc_action=start (desktop app / extension) survive the sign-in round trip.
 * The LOCAL_DEMO `demo` switch is dropped because callers append it separately.
 */
export function nextWithSearch(pathname: string, search?: string | null): string {
  const params = new URLSearchParams(search ?? "");
  params.delete("demo");
  const query = params.toString();
  return query ? `${pathname}?${query}` : pathname;
}
