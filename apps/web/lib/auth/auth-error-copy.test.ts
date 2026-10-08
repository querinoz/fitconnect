import { describe, expect, it } from "vitest";
import { AUTH_ERROR_COPY, authErrorText } from "./auth-error-copy";

describe("auth error copy", () => {
  it("every language covers every code", () => {
    const codes = Object.keys(AUTH_ERROR_COPY.en).sort();
    for (const table of Object.values(AUTH_ERROR_COPY)) {
      expect(Object.keys(table).sort()).toEqual(codes);
      for (const text of Object.values(table)) expect(text.trim().length).toBeGreaterThan(0);
    }
  });

  it("pt-PT sign-in failure is Portuguese", () => {
    expect(authErrorText("pt", "invalid_credentials")).toBe("Email ou palavra-passe inválidos.");
    expect(authErrorText("pt", undefined)).toBe("Não foi possível concluir o início de sessão.");
  });
});
