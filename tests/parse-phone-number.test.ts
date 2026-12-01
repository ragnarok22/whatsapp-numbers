import { describe, expect, it } from "vitest";
import { findCountry } from "../src/lib/countries";
import {
  detectPhonePrefix,
  formatWhatsappNumber,
  parsePhoneNumber,
} from "../src/lib/phone-number";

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
    ["+53 55-123 456", "CU", "53", "55123456"],
    ["  +380 (50) 123-4567", "UA", "380", "501234567"],
    ["+1234567890", "US", "1", "234567890"],
    ["+5353551234", "CU", "53", "53551234"],
    ["+44 20 7946 0958", "GB", "44", "2079460958"],
    ["+1 242 555 1234", "BS", "1", "2425551234"],
    ["+44 1534 456789", "JE", "44", "1534456789"],
    ["+7 701 555 1234", "KZ", "7", "7015551234"],
    ["+54 9 11 2345 6789", "AR", "54", "91123456789"],
  ])(
    "detects the country and removes only its prefix from %s",
    (input, region, callingCode, phone) => {
      expect(detectPhonePrefix(input, "SR")).toEqual({
        country: expect.objectContaining({ region, callingCode }),
        phone,
      });
    },
  );

  it("prefers the selected country when a shared code is ambiguous", () => {
    expect(detectPhonePrefix("+1 23", "CA")?.country.region).toBe("CA");
  });

  it("uses a known shared-code region ahead of the selected country", () => {
    expect(detectPhonePrefix("+1 416 555 1234", "US")?.country.region).toBe(
      "CA",
    );
  });

  it.each(["+9991234567", "5355123456", "+5", "+53"])(
    "does not detect a country for %s",
    (input) => {
      expect(detectPhonePrefix(input, "CU")).toBeNull();
    },
  );
});

describe("formatWhatsappNumber", () => {
  it.each([
    ["SR", "597 812-3456", "5978123456"],
    ["CU", "5355 1234", "5353551234"],
    ["UA", "050 123 4567", "380501234567"],
    ["GB", "(020) 7946 0958", "442079460958"],
    ["IT", "02 1234 5678", "390212345678"],
    ["AR", "11 2345 6789", "5491123456789"],
    ["AR", "549 11 2345 6789", "5491123456789"],
  ])("formats %s number %s", (region, input, expected) => {
    const country = findCountry(region);
    if (!country) throw new Error(`Unknown country ${region}`);
    expect(formatWhatsappNumber(input, country)).toBe(expected);
  });

  it.each([
    ["+53 53 551234", "5353551234"],
    ["+54 11 2345 6789", "541123456789"],
    ["+54 9 11 2345 6789", "5491123456789"],
  ])(
    "preserves all the digits in international number %s",
    (input, expected) => {
      const detected = detectPhonePrefix(input);
      if (!detected) throw new Error(`No matching country for ${input}`);
      expect(formatWhatsappNumber(detected.phone, detected.country, true)).toBe(
        expected,
      );
    },
  );
});
