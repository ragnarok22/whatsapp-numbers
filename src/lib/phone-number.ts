import metadata from "libphonenumber-js/metadata.min.json";
import {
  parsePhoneNumberFromString,
  type CountryCode,
} from "libphonenumber-js/min";
import { findCountry, type Country } from "./countries";

export function phoneDigits(value: string) {
  return value.replace(/[^0-9]/g, "");
}

export function parsePhoneNumber(rawPhone: string, callingCode: string) {
  const digits = phoneDigits(rawPhone);
  return digits.startsWith(callingCode)
    ? digits.slice(callingCode.length)
    : digits;
}

export function detectPhonePrefix(
  rawPhone: string,
  preferredRegion?: CountryCode,
) {
  if (!rawPhone.trimStart().startsWith("+")) return null;

  const digits = phoneDigits(rawPhone);
  const callingCode = [1, 2, 3]
    .map((length) => digits.slice(0, length))
    .find(
      (code) =>
        digits.length > code.length && metadata.country_calling_codes[code],
    );
  if (!callingCode) return null;

  const regions = metadata.country_calling_codes[callingCode];
  let region = regions[0];
  if (regions.length > 1) {
    const parsedRegion = parsePhoneNumberFromString(`+${digits}`)?.country;
    const preferredMatch = preferredRegion && regions.includes(preferredRegion);
    region = parsedRegion ?? (preferredMatch ? preferredRegion : region);
  }

  const country = findCountry(region);
  if (!country) return null;
  return { country, phone: digits.slice(callingCode.length) };
}

export function formatWhatsappNumber(
  rawPhone: string,
  country: Country,
  prefixRemoved = false,
) {
  const digits = phoneDigits(rawPhone);
  if (prefixRemoved) return `${country.callingCode}${digits}`;

  const parsed = parsePhoneNumberFromString(digits, country.region);
  const nationalNumber =
    parsed?.countryCallingCode === country.callingCode
      ? parsed.nationalNumber
      : parsePhoneNumber(digits, country.callingCode);

  // Keep the existing Argentina mobile shortcut for numbers entered locally.
  const needsMobilePrefix =
    country.region === "AR" &&
    parsed?.number !== `+${digits}` &&
    !nationalNumber.startsWith("9");

  return `${country.callingCode}${needsMobilePrefix ? "9" : ""}${nationalNumber}`;
}
