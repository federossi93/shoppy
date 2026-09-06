import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  requireAdmin: vi.fn(),
  updateMany: vi.fn(),
  revalidatePath: vi.fn(),
}));

vi.mock("@/lib/auth-guard", () => ({ requireAdmin: mocks.requireAdmin }));
vi.mock("@/lib/prisma", () => ({
  default: { user: { updateMany: mocks.updateMany } },
}));
vi.mock("next/cache", () => ({ revalidatePath: mocks.revalidatePath }));

import { changeUserRole } from "@/app/actions/users";

const session = (id: number, role: string) => ({
  user: { id: String(id), role },
});

describe("changeUserRole", () => {
  beforeEach(() => vi.clearAllMocks());

  it("blocca la modifica del proprio ruolo", async () => {
    mocks.requireAdmin.mockResolvedValue(session(3, "recruiter"));

    await expect(changeUserRole(3, "vendor")).rejects.toThrow("stesso account");
    expect(mocks.updateMany).not.toHaveBeenCalled();
  });

  it("impedisce al recruiter di assegnare admin", async () => {
    mocks.requireAdmin.mockResolvedValue(session(3, "recruiter"));

    await expect(changeUserRole(2, "admin")).rejects.toThrow("assegnare");
    expect(mocks.updateMany).not.toHaveBeenCalled();
  });

  it("protegge gli account admin anche da richieste dirette", async () => {
    mocks.requireAdmin.mockResolvedValue(session(3, "recruiter"));
    mocks.updateMany.mockResolvedValue({ count: 0 });

    await expect(changeUserRole(1, "vendor")).rejects.toThrow("account admin");
    expect(mocks.updateMany).toHaveBeenCalledWith({
      where: { id: 1, role: { not: "admin" } },
      data: { role: "vendor" },
    });
  });

  it("consente al recruiter di modificare un ruolo non privilegiato", async () => {
    mocks.requireAdmin.mockResolvedValue(session(3, "recruiter"));
    mocks.updateMany.mockResolvedValue({ count: 1 });

    await changeUserRole(2, "vendor");

    expect(mocks.revalidatePath).toHaveBeenCalledWith("/dashboard/account");
  });
});
