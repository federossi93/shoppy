import { describe, expect, it } from "vitest";
import { canAssignRole, hasDashboardAccess } from "@/lib/roles";

describe("permessi recruiter", () => {
  it("consente l'accesso alla dashboard ad admin e recruiter", () => {
    expect(hasDashboardAccess("admin")).toBe(true);
    expect(hasDashboardAccess("recruiter")).toBe(true);
    expect(hasDashboardAccess("user")).toBe(false);
  });

  it("impedisce al recruiter di assegnare il ruolo admin", () => {
    expect(canAssignRole("recruiter", "admin")).toBe(false);
    expect(canAssignRole("recruiter", "vendor")).toBe(true);
    expect(canAssignRole("admin", "admin")).toBe(true);
  });
});
