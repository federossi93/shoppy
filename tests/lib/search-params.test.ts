import { describe, expect, it } from "vitest";
import { getSearchParam } from "@/lib/search-params";

describe("getSearchParam", () => {
  it("normalizza il primo valore e accetta solo quelli consentiti", () => {
    expect(getSearchParam({ q: ["  cuffie ", "mouse"] }, "q")).toBe("cuffie");
    expect(getSearchParam({ status: "paid" }, "status", ["paid"])).toBe("paid");
    expect(getSearchParam({ status: "unknown" }, "status", ["paid"])).toBeUndefined();
  });
});
