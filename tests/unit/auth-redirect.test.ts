import { describe, expect, it } from "vitest";
import { getSafeRedirectPath } from "@/modules/auth/redirect";

describe("getSafeRedirectPath", () => {
  const origin = "http://localhost:3000";

  it("allows relative internal paths", () => {
    expect(getSafeRedirectPath("/dashboard", origin)).toBe("/dashboard");
    expect(getSafeRedirectPath("/auth/verify-email", origin)).toBe("/auth/verify-email");
  });

  it("rejects external, protocol-relative, and backslash URLs", () => {
    expect(getSafeRedirectPath("https://evil.com", origin)).toBe("/");
    expect(getSafeRedirectPath("//evil.com", origin)).toBe("/dashboard");
    expect(getSafeRedirectPath("/\\evil.com", origin)).toBe("/dashboard");
    expect(getSafeRedirectPath("", origin)).toBe("/dashboard");
    expect(getSafeRedirectPath(null, origin)).toBe("/dashboard");
  });
});
