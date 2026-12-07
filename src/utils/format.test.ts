import { formatDatetime, toDate } from "./format";

describe("toDate", () => {
  it("parses MySQL datetimes as local time (Safari can't parse the space form)", () => {
    expect(toDate("2026-12-04 10:12:33").getTime()).toBe(new Date(2026, 11, 4, 10, 12, 33).getTime());
  });

  it("keeps date-only strings and numbers unchanged", () => {
    expect(toDate("2026-12-04").getTime()).toBe(new Date("2026-12-04").getTime());
    expect(toDate(1764842400000).getTime()).toBe(1764842400000);
  });

  it("formats an API datetime without NaN", () => {
    expect(formatDatetime("2025-03-07 08:05:09")).toBe("7. 3. 2025 08:05:09");
  });

  it("shows a dash for dates the API never set", () => {
    expect(formatDatetime("0000-00-00 00:00:00")).toBe("–");
    expect(formatDatetime("garbage")).toBe("–");
  });
});
