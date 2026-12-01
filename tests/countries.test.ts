import { describe, expect, it } from "vitest";
import {
  countries,
  countryFromLocales,
  filterCountries,
  findCountry,
} from "../src/lib/countries";

it("lists more than 200 countries and territories with distinct region codes", () => {
  expect(countries.length).toBeGreaterThan(200);
  expect(new Set(countries.map(({ region }) => region)).size).toBe(
    countries.length,
  );
  expect(findCountry("GB")?.callingCode).toBe("44");
  expect(findCountry("AU")?.callingCode).toBe("61");
  expect(findCountry("BR")?.callingCode).toBe("55");
  expect(findCountry("JP")?.callingCode).toBe("81");
});

describe("countryFromLocales", () => {
  it.each([
    [["en-CA"], "CA"],
    [["es-MX", "en-US"], "MX"],
    [["zh-Hant-TW"], "TW"],
    [["en", "fr-FR"], "FR"],
    [["en_US", "es-419", "pt-BR"], "BR"],
    [["en", "es-419"], "SR"],
    [[], "SR"],
  ])("resolves %j to %s", (locales, region) => {
    expect(countryFromLocales(locales).region).toBe(region);
  });
});

describe("filterCountries", () => {
  it.each([
    [" jAPAn ", "JP"],
    ["cote d'ivoire", "CI"],
    ["ivory coast", "CI"],
    ["uk", "GB"],
    ["+44", "GB"],
    ["44", "JE"],
  ])("finds %s", (query, region) => {
    expect(filterCountries(query)).toContain(findCountry(region));
  });

  it("limits a calling code search to matching entries", () => {
    expect(
      filterCountries("+44").map(({ callingCode }) => callingCode),
    ).toEqual(["44", "44", "44", "44"]);
  });

  it("returns no matches for an unknown country", () => {
    expect(filterCountries("atlantis")).toEqual([]);
  });
});
