import englishNames from "i18n-iso-countries/langs/en.json";
import {
  getCountries,
  getCountryCallingCode,
  type CountryCode,
} from "libphonenumber-js/min";

export interface Country {
  region: CountryCode;
  name: string;
  callingCode: string;
}

const countryNames: Partial<Record<CountryCode, string | string[]>> = {
  ...englishNames.countries,
  AC: "Ascension Island",
  TA: "Tristan da Cunha",
};

function countryForRegion(region: CountryCode): Country {
  const names = countryNames[region] ?? region;
  return {
    region,
    name: Array.isArray(names) ? names[0] : names,
    callingCode: getCountryCallingCode(region),
  };
}

export const defaultCountry = countryForRegion("SR");

export const countries = getCountries()
  .map((region) =>
    region === defaultCountry.region
      ? defaultCountry
      : countryForRegion(region),
  )
  .sort((a, b) => a.name.localeCompare(b.name, "en"));

const countriesByRegion = new Map<string, Country>(
  countries.map((country) => [country.region, country]),
);

export function findCountry(region: string) {
  return countriesByRegion.get(region);
}

export function countryFromLocales(locales: readonly string[]) {
  for (const locale of locales) {
    try {
      const region = new Intl.Locale(locale).region;
      const country = region && findCountry(region);
      if (country) return country;
    } catch {
      // Ignore malformed locale tags and try the next browser preference.
    }
  }

  return defaultCountry;
}

function normalizeSearch(value: string) {
  return value.toLowerCase().normalize("NFD").replace(/\p{M}/gu, "");
}

export function filterCountries(search: string) {
  const query = normalizeSearch(search.trim());
  if (!query) return countries;

  const callingCodeQuery = query.replace(/^\+/, "");
  return countries.filter(
    ({ region, callingCode }) =>
      region.toLowerCase() === query ||
      callingCode.startsWith(callingCodeQuery) ||
      [countryNames[region] ?? region]
        .flat()
        .some((name) => normalizeSearch(name).includes(query)),
  );
}
