/**
 * Re-posts the Firebase ID token into the HttpOnly `fc-firebase-id` cookie.
 * That cookie is otherwise written only at sign-in and expires in about 55 minutes.
 *
 * A Firebase Admin session cookie (up to 14 days) needs a server-only service
 * account. Provisioning that credential is a human decision; this module does
 * not read or embed one.
 */

export type SessionTokenUser = {
  getIdToken: (forceRefresh?: boolean) => Promise<string>;
};

export async function postFirebaseIdToken(idToken: string): Promise<boolean> {
  if (!idToken) return false;
  try {
    const response = await fetch("/api/v1/identity/session", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${idToken}`
      },
      body: JSON.stringify({ idToken })
    });
    return response.ok;
  } catch {
    return false;
  }
}

/** Mint a fresh cookie from the current Firebase user. `force` rotates the ID token. */
export async function refreshServerSession(
  user: SessionTokenUser,
  options?: { force?: boolean }
): Promise<boolean> {
  const force = options?.force ?? false;
  try {
    const token = await user.getIdToken(force);
    return await postFirebaseIdToken(token);
  } catch {
    return false;
  }
}
