import { describe, expect, it } from "vitest";
import {
  detectPhonePrefix,
  parsePhoneNumber,
} from "../src/components/whatsapp-form";

describe("parsePhoneNumber", () => {
  it("strips non-numeric characters and the plus-prefixed country code", () => {
    expect(parsePhoneNumber("+597-812-3456", "597")).toBe("8123456");
  });

  it("handles numbers with spaces", () => {
    expect(parsePhoneNumber("597 812 3456", "597")).toBe("8123456");
  });

  it("returns digits when no prefix is provided in the input", () => {
    expect(parsePhoneNumber("812-3456", "597")).toBe("8123456");
  });

  it("strips +380 country code for Ukraine", () => {
    expect(parsePhoneNumber("+380-50-123-4567", "380")).toBe("501234567");
  });

  it.each([
    ["555 123 4567", "5551234567"],
    ["555-123-4567", "5551234567"],
    ["(555) 123-4567", "5551234567"],
    ["555.123.4567", "5551234567"],
    ["+53 55-123 456", "5355123456"],
    ["\t(555)\u00a0123–45/67.\n", "5551234567"],
    ["a55+5.123-45(67)z", "5551234567"],
    ["+ ( - . )", ""],
  ])("keeps only digits from %j", (input, expected) => {
    expect(parsePhoneNumber(input, "597")).toBe(expected);
  });
});

describe("detectPhonePrefix", () => {
  it.each([
    ["+53 55-123 456", "Cuba", "53", "55123456"],
    ["  +380 (50) 123-4567", "Ukraine", "380", "501234567"],
    ["+1234567890", "USA", "1", "234567890"],
    ["+5353551234", "Cuba", "53", "53551234"],
  ])(
    "detects the country and removes only its prefix from %s",
    (input, country, number, phone) => {
      expect(detectPhonePrefix(input, "Suriname")).toEqual({
        country: { country, number },
        phone,
      });
    },
  );

  it("keeps the selected country when it shares the detected code", () => {
    expect(detectPhonePrefix("+14165551234", "Canada")).toEqual({
      country: { country: "Canada", number: "1" },
      phone: "4165551234",
    });
  });

  it.each(["+44 20 7946 0958", "5355123456", "+5", "+53"])(
    "does not detect a country for %s",
    (input) => {
      expect(detectPhonePrefix(input, "Cuba")).toBeNull();
    },
  );
});
