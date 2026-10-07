/**
 * Public community author identity.
 * Email addresses are never a public name. Stock pravatar faces are never a public avatar.
 */

const EMAIL_LIKE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function isEmailLike(value: string): boolean {
  return EMAIL_LIKE.test(value.trim());
}

export function publicCommunityAuthorName(input: {
  requestedName?: string | null;
  profileName?: string | null;
  demo?: boolean;
}): string {
  const profile = input.profileName?.trim() ?? "";
  if (profile && !isEmailLike(profile)) return profile;
  const requested = input.requestedName?.trim() ?? "";
  if (requested && !isEmailLike(requested)) return requested;
  return input.demo ? "You" : "Athlete";
}

/** Drop remote stock faces. Relative app paths stay. */
export function publicCommunityAvatar(url?: string | null): string {
  const value = url?.trim() ?? "";
  if (!value) return "";
  try {
    const host = new URL(value).hostname.toLowerCase();
    if (host === "i.pravatar.cc" || host.endsWith(".pravatar.cc")) return "";
  } catch {
    return value;
  }
  return value;
}
