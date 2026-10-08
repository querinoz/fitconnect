import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const conf = JSON.parse(readFileSync(new URL("../src-tauri/tauri.conf.json", import.meta.url), "utf8"));
const caps = JSON.parse(readFileSync(new URL("../src-tauri/capabilities/default.json", import.meta.url), "utf8"));
const main = readFileSync(new URL("../src-tauri/src/main.rs", import.meta.url), "utf8");
const configRs = readFileSync(new URL("../src-tauri/src/config.rs", import.meta.url), "utf8");

describe("desktop Tauri config", () => {
  it("has FitConnect identity and Windows installers", () => {
    expect(conf.productName).toBe("FitConnect");
    expect(conf.identifier).toBe("com.fitconnect.desktop");
    expect(conf.bundle.targets).toEqual(expect.arrayContaining(["nsis", "msi"]));
    expect(conf.bundle.windows.nsis.installMode).toBe("currentUser");
    expect(conf.bundle.icon).toContain("icons/icon.ico");
  });

  it("registers only the fitconnect:// deep-link scheme", () => {
    expect(conf.plugins["deep-link"].desktop.schemes).toEqual(["fitconnect"]);
  });

  it("gives the remote web app no IPC access", () => {
    expect(caps.remote).toBeUndefined();
    expect(conf.app.withGlobalTauri).toBe(false);
    expect(conf.app.security.csp).toContain("default-src 'self'");
  });

  it("defaults to production URL and localhost:3002 for dev", () => {
    expect(configRs).toContain('PRODUCTION_URL: &str = "https://fitconnect-phi.vercel.app"');
    expect(configRs).toContain('DEV_URL: &str = "http://localhost:3002"');
  });

  it("never enables auto-start at boot without the user", () => {
    const setup = main.slice(main.indexOf(".setup("), main.indexOf("on_menu_event"));
    expect(setup).not.toMatch(/\.enable\(\)/);
    expect(main).toMatch(/single_instance::init/);
  });

  it("ships no secrets in the desktop config", () => {
    const all = JSON.stringify(conf) + main + configRs;
    expect(all).not.toMatch(/service[_-]?role|sk_live|AIza[0-9A-Za-z_-]{20,}|GEOAPIFY/i);
  });
});
