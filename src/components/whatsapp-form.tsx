import { useEffect, useState } from "react";

interface CountryPrefix {
  number: string;
  country: string;
}

const countryPrefixes: CountryPrefix[] = [
  {
    number: "597",
    country: "Suriname",
  },
  {
    number: "1",
    country: "USA",
  },
  {
    number: "1",
    country: "Canada",
  },
  {
    number: "53",
    country: "Cuba",
  },
  {
    number: "549",
    country: "Argentina",
  },
  {
    number: "380",
    country: "Ukraine",
  },
];

function phoneDigits(value: string) {
  return value.replace(/[^0-9]/g, "");
}

export function parsePhoneNumber(rawPhone: string, countryCode: string) {
  const digits = phoneDigits(rawPhone);
  return digits.startsWith(countryCode)
    ? digits.slice(countryCode.length)
    : digits;
}

export function detectPhonePrefix(rawPhone: string, preferredCountry?: string) {
  if (!rawPhone.trimStart().startsWith("+")) return null;

  const digits = phoneDigits(rawPhone);
  const match = countryPrefixes.find(
    ({ number }) => digits.length > number.length && digits.startsWith(number),
  );
  if (!match) return null;

  const country =
    countryPrefixes.find(
      (option) =>
        option.country === preferredCountry && option.number === match.number,
    ) ?? match;

  return { country, phone: digits.slice(match.number.length) };
}

export default function WhatsappForm() {
  const [selectedCountry, setSelectedCountry] = useState<CountryPrefix>(
    countryPrefixes[0],
  );
  const [phoneInput, setPhoneInput] = useState({
    value: "",
    prefixRemoved: false,
  });

  const getWhatsappNumber = () => {
    // Once the country code has been removed, keep all remaining digits.
    const phone = phoneInput.prefixRemoved
      ? phoneDigits(phoneInput.value)
      : parsePhoneNumber(phoneInput.value, selectedCountry.number);
    return `${selectedCountry.number}${phone}`;
  };

  const handleSubmit = (e: React.SyntheticEvent<HTMLFormElement>) => {
    e.preventDefault();
    window.location.href = `https://wa.me/${getWhatsappNumber()}`;
  };

  const handleCountryChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setSelectedCountry(
      countryPrefixes.find((item) => item.country === e.target.value) ??
        countryPrefixes[0],
    );
  };

  const handlePhoneChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.currentTarget.value;
    const detected = detectPhonePrefix(value, selectedCountry.country);
    if (detected) setSelectedCountry(detected.country);

    setPhoneInput({
      value: detected?.phone ?? value,
      prefixRemoved:
        detected !== null || (value !== "" && phoneInput.prefixRemoved),
    });
  };

  const handlePhonePaste = (e: React.ClipboardEvent<HTMLInputElement>) => {
    const pasted = e.clipboardData.getData("text/plain");
    if (!pasted) return;
    e.preventDefault();

    const input = e.currentTarget;
    const { value, selectionStart, selectionEnd } = input;
    const start = selectionStart ?? value.length;
    const end = selectionEnd ?? start;
    const afterCaret = value.slice(end);
    const rawPhone = value.slice(0, start) + pasted + afterCaret;
    const detected = detectPhonePrefix(rawPhone, selectedCountry.country);
    const cleaned = detected?.phone ?? phoneDigits(rawPhone);
    const replacesNumber = start === 0 && end === value.length;

    if (detected) setSelectedCountry(detected.country);
    setPhoneInput({
      value: cleaned,
      prefixRemoved:
        detected !== null ||
        (cleaned !== "" && !replacesNumber && phoneInput.prefixRemoved),
    });

    // Keep the caret after the pasted digits when editing part of a number.
    input.value = cleaned;
    const caret = Math.max(0, cleaned.length - phoneDigits(afterCaret).length);
    input.setSelectionRange(caret, caret);
  };

  const handleShare = async () => {
    if (phoneInput.value === "") {
      alert("Please enter a phone number");
      return;
    }

    const url = new URL(window.location.href);
    url.searchParams.set("phone", `+${getWhatsappNumber()}`);
    const shareData = { url: url.href };

    if (navigator.canShare(shareData)) {
      await navigator.share(shareData);
      return;
    }

    // copy to clipboard
    await navigator.clipboard.writeText(shareData.url);
  };

  useEffect(() => {
    const query = new URLSearchParams(window.location.search);
    const phone = query.get("phone");

    if (!phone) return;

    const detected = detectPhonePrefix(phone);
    const number = detected
      ? `${detected.country.number}${detected.phone}`
      : `${countryPrefixes[0].number}${parsePhoneNumber(phone, countryPrefixes[0].number)}`;
    window.location.href = `https://wa.me/${number}`;
  }, []);

  return (
    <div className="w-10/12 md:w-[400px]">
      <h2 className="text-3xl font-bold tracking-tight text-primary sm:text-4xl">
        Whatsapp Redirect
      </h2>
      <form
        className="flex flex-col gap-4"
        action="post"
        onSubmit={handleSubmit}
      >
        <div>
          <label
            htmlFor="location"
            className="block text-sm font-medium leading-6 text-gray-900 dark:text-gray-100"
          >
            Location
          </label>
          <select
            id="location"
            name="location"
            className="mt-2 block w-full rounded-md border-0 py-1.5 pl-3 pr-10 text-gray-900 ring-1 ring-inset ring-gray-300 focus:ring-2 focus:ring-primary/60 sm:text-sm sm:leading-6 dark:bg-gray-900 dark:text-gray-100 dark:ring-gray-500 dark:focus:ring-primary"
            onChange={handleCountryChange}
            value={selectedCountry.country}
          >
            {countryPrefixes.map((item) => (
              <option value={item.country} key={item.country}>
                {item.country}
              </option>
            ))}
          </select>
        </div>

        <div className="sm:col-span-3">
          <label
            htmlFor="phone-number"
            className="block text-sm font-medium leading-6 text-gray-900 dark:text-gray-100"
          >
            Phone number
          </label>
          <div className="mt-2 flex">
            <span className="inline-flex items-center px-3 text-sm text-gray-900 bg-gray-200 border border-r-0 border-gray-300 rounded-l-md dark:border-gray-500 dark:bg-gray-800 dark:text-gray-200">
              +{selectedCountry.number}
            </span>
            <input
              type="tel"
              name="phone-number"
              id="phone-number"
              autoComplete="tel"
              className="flex-1 block w-full rounded-none rounded-r-md border-0 py-1.5 pl-1 text-gray-900 ring-1 ring-inset ring-gray-300 placeholder:text-gray-400 focus:ring-2 focus:ring-inset focus:ring-primary/60 sm:text-sm sm:leading-6 dark:bg-gray-900 dark:text-gray-100 dark:ring-gray-500 dark:placeholder:text-gray-400 dark:focus:ring-primary"
              placeholder="Country code optional"
              value={phoneInput.value}
              onChange={handlePhoneChange}
              onPaste={handlePhonePaste}
            />
          </div>
        </div>
        <div className="flex gap-4">
          <button
            type="button"
            className="w-2/3 rounded-md bg-slate-500 px-3 py-2 text-sm font-semibold text-white shadow-sm hover:bg-primary/80 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary/60 dark:bg-gray-700 dark:inset-ring dark:inset-ring-gray-500 dark:hover:bg-gray-600 dark:focus-visible:outline-primary"
            onClick={handleShare}
          >
            Share
          </button>
          <button
            type="submit"
            className="w-full rounded-md bg-primary px-3 py-2 text-sm font-semibold text-white shadow-sm hover:bg-primary/80 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary/60 dark:text-gray-950 dark:hover:bg-green-400 dark:focus-visible:outline-primary"
          >
            Go
          </button>
        </div>
      </form>
    </div>
  );
}
