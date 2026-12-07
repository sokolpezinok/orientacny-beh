import { flagsToMask } from "./notifyForm";

describe("flagsToMask", () => {
  it("ORs ids of set flags", () => {
    expect(flagsToMask([{ id: 2, value: true }, { id: 4, value: true }, { id: 1, value: false }])).toBe(6);
  });
  it("returns 0 for empty list", () => {
    expect(flagsToMask([])).toBe(0);
  });
});
