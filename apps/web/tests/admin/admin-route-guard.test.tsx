import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const demoCookie = vi.hoisted(() => ({ value: undefined as string | undefined }));

vi.mock("next/headers", () => ({
  cookies: async () => ({
    get: (name: string) =>
      name === "fc-demo-session" && demoCookie.value !== undefined
        ? { name, value: demoCookie.value }
        : undefined
  }),
  headers: async () => new Headers()
}));

vi.mock("next/navigation", () => ({
  redirect: (url: string) => {
    throw new Error(`NEXT_REDIRECT:${url}`);
  },
  usePathname: () => "/admin",
  useRouter: () => ({ replace: vi.fn(), push: vi.fn() })
}));

vi.mock("next/server", async (orig) => ({
  ...(await orig<typeof import("next/server")>()),
  connection: async () => undefined
}));

vi.mock("@/app/admin/admin-gate", () => ({
  AdminGate: ({ children }: { children: React.ReactNode }) => children
}));

import AdminLayout from "@/app/admin/layout";

describe("admin route guard", () => {
  const previousDemo = process.env.NEXT_PUBLIC_DEMO_MODE;

  beforeEach(() => {
    process.env.NEXT_PUBLIC_DEMO_MODE = "true";
    demoCookie.value = undefined;
  });

  afterEach(() => {
    if (previousDemo === undefined) delete process.env.NEXT_PUBLIC_DEMO_MODE;
    else process.env.NEXT_PUBLIC_DEMO_MODE = previousDemo;
  });

  it("rejects an athlete session on /admin even when the menu is wrong", async () => {
    demoCookie.value = "athlete";
    await expect(AdminLayout({ children: <p>secret admin</p> })).rejects.toThrow(
      "NEXT_REDIRECT:/dashboard"
    );
  });

  it("rejects a coach session on /admin even when the menu is wrong", async () => {
    demoCookie.value = "coach";
    await expect(AdminLayout({ children: <p>secret admin</p> })).rejects.toThrow(
      "NEXT_REDIRECT:/dashboard"
    );
  });

  it("still admits the admin demo session", async () => {
    demoCookie.value = "admin";
    const view = await AdminLayout({ children: <p>secret admin</p> });
    expect(view).toBeTruthy();
  });
});
