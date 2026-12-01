import { Combobox } from "@base-ui/react/combobox";
import { useRef, useState } from "react";
import { countries, filterCountries, type Country } from "../lib/countries";

interface CountryComboboxProps {
  value: Country;
  onValueChange: (country: Country) => void;
}

function countryLabel(country: Country) {
  return `${country.name} (+${country.callingCode})`;
}

export default function CountryCombobox({
  value,
  onValueChange,
}: CountryComboboxProps) {
  // The closed field displays the selection; an open field edits only the query.
  const [search, setSearch] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  return (
    <div>
      <label
        id="location-label"
        htmlFor="location"
        className="block text-sm font-medium leading-6 text-gray-900 dark:text-gray-100"
      >
        Location
      </label>
      <Combobox.Root
        name="location"
        items={countries}
        filteredItems={filterCountries(search ?? "")}
        value={value}
        itemToStringLabel={countryLabel}
        itemToStringValue={(country) => country.region}
        onValueChange={(country, details) => {
          if (country === null) {
            details.cancel();
            return;
          }
          onValueChange(country);
        }}
        open={search !== null}
        onOpenChange={(open) => {
          setSearch((current) => (open ? (current ?? "") : null));
        }}
        onOpenChangeComplete={(open) => {
          const input = inputRef.current;
          if (!open && input === document.activeElement) input?.select();
        }}
        inputValue={search ?? countryLabel(value)}
        onInputValueChange={(query, { reason }) => {
          if (reason === "input-change") setSearch(query);
        }}
        autoHighlight
      >
        <Combobox.InputGroup className="relative mt-2">
          <Combobox.Input
            id="location"
            ref={inputRef}
            aria-labelledby="location-label"
            placeholder="Search by country or calling code"
            className="block min-h-11 w-full rounded-md border-0 bg-white py-2 pr-11 pl-3 text-sm leading-6 text-gray-900 ring-1 ring-gray-300 outline-none ring-inset placeholder:text-gray-500 focus:ring-2 focus:ring-primary/60 any-pointer-coarse:text-base dark:bg-gray-900 dark:text-gray-100 dark:ring-gray-500 dark:placeholder:text-gray-400 dark:focus:ring-primary"
            onFocus={(event) => {
              if (search === null) event.currentTarget.select();
            }}
            onKeyDown={(event) => {
              if (event.key === "Enter" && !event.nativeEvent.isComposing) {
                event.preventDefault();
              }
            }}
          />
          <Combobox.Trigger
            aria-label="Show countries"
            className="group absolute inset-y-0 right-0 flex w-11 items-center justify-center rounded-r-md text-gray-500 hover:text-gray-900 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-primary dark:text-gray-400 dark:hover:text-gray-100"
          >
            <svg
              aria-hidden="true"
              className="size-4 group-data-popup-open:rotate-180"
              viewBox="0 0 16 16"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="m4 6 4 4 4-4" />
            </svg>
          </Combobox.Trigger>
        </Combobox.InputGroup>
        <Combobox.Portal>
          <Combobox.Positioner sideOffset={6} className="z-10">
            <Combobox.Popup className="w-(--anchor-width) max-w-(--available-width) rounded-lg border border-gray-200 bg-white text-gray-900 shadow-lg dark:border-gray-700 dark:bg-gray-900 dark:text-gray-100">
              <Combobox.Empty>
                <div className="px-3 py-3 text-sm text-gray-600 dark:text-gray-400">
                  No countries match your search.
                </div>
              </Combobox.Empty>
              <Combobox.List
                aria-labelledby="location-label"
                className="max-h-[min(19rem,var(--available-height))] overflow-y-auto overscroll-contain p-1 scroll-py-1 data-empty:p-0"
              >
                {(country: Country) => (
                  <Combobox.Item
                    key={country.region}
                    value={country}
                    className="flex cursor-default items-center justify-between gap-2 rounded-md px-2 py-1.5 outline-none select-none data-highlighted:bg-green-50 dark:data-highlighted:bg-gray-800"
                  >
                    <span className="min-w-0">
                      <span className="block text-sm font-medium">
                        {country.name}
                      </span>
                      <span className="block text-xs text-gray-600 dark:text-gray-400">
                        +{country.callingCode}
                      </span>
                    </span>
                    <Combobox.ItemIndicator className="shrink-0 text-green-700 dark:text-green-400">
                      <svg
                        aria-hidden="true"
                        className="size-4"
                        viewBox="0 0 16 16"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.5"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      >
                        <path d="m3.5 8 3 3 6-6" />
                      </svg>
                    </Combobox.ItemIndicator>
                  </Combobox.Item>
                )}
              </Combobox.List>
            </Combobox.Popup>
          </Combobox.Positioner>
        </Combobox.Portal>
      </Combobox.Root>
    </div>
  );
}
