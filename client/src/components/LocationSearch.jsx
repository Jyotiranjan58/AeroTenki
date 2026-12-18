import { useEffect, useState } from "react";
import { searchLocations } from "../services/weatherApi";

const RECENT_LOCATIONS_KEY = "aerotenki-recent-locations";
const MAX_RECENT_LOCATIONS = 5;

// Load previously searched locations safely.
function getSavedRecentLocations() {
  try {
    const saved = localStorage.getItem(RECENT_LOCATIONS_KEY);

    if (!saved) return [];

    const parsed = JSON.parse(saved);

    if (!Array.isArray(parsed)) return [];

    return parsed
      .filter(
        (location) =>
          location &&
          typeof location.name === "string" &&
          location.name.trim().length > 0 &&
          location.latitude != null &&
          location.longitude != null &&
          location.latitude !== "" &&
          location.longitude !== "" &&
          Number.isFinite(Number(location.latitude)) &&
          Number.isFinite(Number(location.longitude)),
      )
      .slice(0, MAX_RECENT_LOCATIONS);
  } catch {
    return [];
  }
}

function getLocationKey(location) {
  if (location.id != null) {
    return String(location.id);
  }

  return `${Number(location.latitude).toFixed(4)},${Number(
    location.longitude,
  ).toFixed(4)}`;
}

function getLocationLabel(location) {
  return [location.name, location.admin1, location.country]
    .filter(Boolean)
    .join(", ");
}

function LocationSearch({ onSelect }) {
  const [query, setQuery] = useState("");
  const [locations, setLocations] = useState([]);
  const [recentLocations, setRecentLocations] = useState(
    getSavedRecentLocations,
  );
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [isOpen, setIsOpen] = useState(false);

  // Save a selected city to recent searches.
  const saveRecentLocation = (location) => {
    const locationKey = getLocationKey(location);
    const updatedLocations = [
      location,
      ...recentLocations.filter((item) => getLocationKey(item) !== locationKey),
    ].slice(0, MAX_RECENT_LOCATIONS);

    setRecentLocations(updatedLocations);

    try {
      localStorage.setItem(
        RECENT_LOCATIONS_KEY,
        JSON.stringify(updatedLocations),
      );
    } catch (err) {
      console.warn("Unable to save recent locations:", err);
    }
  };

  // Search after the user stops typing.
  useEffect(() => {
    const trimmedQuery = query.trim();

    if (trimmedQuery.length < 2) {
      setLocations([]);
      setLoading(false);
      setError("");
      return;
    }

    const controller = new AbortController();

    const timeoutId = setTimeout(async () => {
      try {
        setLoading(true);
        setError("");

        const results = await searchLocations(trimmedQuery, {
          count: 5,
          signal: controller.signal,
        });

        setLocations(results);
      } catch (err) {
        if (err.name === "AbortError") return;

        setLocations([]);
        setError(err.message || "Unable to search locations.");
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }, 350);

    return () => {
      clearTimeout(timeoutId);
      controller.abort();
    };
  }, [query]);

  // Handle selection from search results or recent searches.
  const handleSelect = (location) => {
    saveRecentLocation(location);
    setQuery(getLocationLabel(location));
    setLocations([]);
    setIsOpen(false);
    onSelect(location);
  };

  // Clear all recent searches.
  const handleClearRecent = () => {
    setRecentLocations([]);

    try {
      localStorage.removeItem(RECENT_LOCATIONS_KEY);
    } catch (err) {
      console.warn("Unable to clear recent locations:", err);
    }
  };

  const showRecentLocations =
    isOpen && query.trim().length < 2 && recentLocations.length > 0;
  const showSearchResults = isOpen && query.trim().length >= 2;

  return (
    <div className="relative w-full">
      <label
        htmlFor="location-search"
        className="mb-3 block text-sm font-medium text-[#e5d9f2]"
      >
        Find your next destination
      </label>

      <div className="group relative">
        <span
          aria-hidden="true"
          className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-xl text-[#c9b5e5] transition-colors duration-300 group-focus-within:text-[#f0b8d0]"
        >
          ⌕
        </span>

        <input
          id="location-search"
          type="search"
          autoComplete="off"
          placeholder="Search city, country..."
          value={query}
          aria-expanded={showRecentLocations || showSearchResults}
          aria-controls="location-search-panel"
          onChange={(event) => {
            setQuery(event.target.value);
            setIsOpen(true);
          }}
          onFocus={() => setIsOpen(true)}
          onKeyDown={(event) => {
            if (event.key === "Escape") {
              setIsOpen(false);
            }
          }}
          className="w-full rounded-2xl border border-[#78658f]/60 bg-[#292238]/90 py-4 pl-12 pr-5 text-[#fbf6ff] shadow-[0_12px_36px_rgba(10,7,20,0.22)] outline-none backdrop-blur-md transition duration-300 placeholder:text-[#9c90ad] hover:border-[#a68ab9]/70 focus:border-[#e7a6c4] focus:ring-4 focus:ring-[#e7a6c4]/15"
        />

        <div className="pointer-events-none absolute inset-0 rounded-2xl opacity-0 ring-1 ring-[#e7a6c4]/30 transition-opacity duration-300 group-focus-within:opacity-100" />
      </div>

      {/* Recent searches */}
      {showRecentLocations && (
        <div
          id="location-search-panel"
          className="absolute z-50 mt-3 w-full overflow-hidden rounded-2xl border border-[#78658f]/60 bg-[#292238]/[.98] shadow-[0_24px_70px_rgba(8,5,18,0.5)] backdrop-blur-xl sakura-fade-in"
        >
          <div className="flex items-center justify-between border-b border-[#78658f]/35 bg-[#332b47]/60 px-5 py-3">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#c9b5e5]">
              Recent journeys
            </p>

            <button
              type="button"
              onClick={handleClearRecent}
              className="rounded-full px-2 py-1 text-xs font-semibold text-[#e7a6c4] transition hover:bg-[#e7a6c4]/10 hover:text-[#ffd5e5] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#e7a6c4]"
            >
              Clear all
            </button>
          </div>

          {recentLocations.map((location) => (
            <button
              key={getLocationKey(location)}
              type="button"
              onClick={() => handleSelect(location)}
              className="flex w-full items-center gap-3 border-b border-[#78658f]/25 px-5 py-4 text-left transition duration-200 last:border-0 hover:bg-[#b9a8e2]/10 focus-visible:bg-[#b9a8e2]/10 focus-visible:outline-none"
            >
              <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full border border-[#e7a6c4]/20 bg-[#e7a6c4]/10 text-lg text-[#f0b8d0]">
                ◷
              </span>

              <span className="flex min-w-0 flex-col gap-1">
                <span className="truncate font-medium text-[#fbf6ff]">
                  {location.name}
                </span>
                <span className="truncate text-sm text-[#b9b0c8]">
                  {[location.admin1, location.country]
                    .filter(Boolean)
                    .join(", ")}
                </span>
              </span>
              <span className="ml-auto text-[#a995c4]" aria-hidden="true">
                ↗
              </span>
            </button>
          ))}
        </div>
      )}

      {/* Search suggestions */}
      {showSearchResults && (
        <div
          id="location-search-panel"
          className="absolute z-50 mt-3 w-full overflow-hidden rounded-2xl border border-[#78658f]/60 bg-[#292238]/[.98] shadow-[0_24px_70px_rgba(8,5,18,0.5)] backdrop-blur-xl sakura-fade-in"
          aria-live="polite"
        >
          {loading && (
            <div className="flex items-center gap-3 px-5 py-4 text-sm text-[#c9bfd5]">
              <span className="h-4 w-4 animate-spin rounded-full border-2 border-[#78658f] border-t-[#e7a6c4]" />
              Searching the world...
            </div>
          )}

          {!loading && error && (
            <p role="alert" className="px-5 py-4 text-sm text-[#f0a5b7]">
              {error}
            </p>
          )}

          {!loading && !error && locations.length === 0 && (
            <p className="px-5 py-4 text-sm text-[#b9b0c8]">
              No matching locations found. Try another city name.
            </p>
          )}

          {!loading &&
            locations.map((location) => (
              <button
                key={`${location.id}-${location.latitude}`}
                type="button"
                onClick={() => handleSelect(location)}
                className="flex w-full items-center gap-3 border-b border-[#78658f]/25 px-5 py-4 text-left transition duration-200 last:border-0 hover:bg-[#b9a8e2]/10 focus-visible:bg-[#b9a8e2]/10 focus-visible:outline-none"
              >
                <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full border border-[#b9a8e2]/25 bg-[#b9a8e2]/10 text-lg text-[#cfc0ed]">
                  ◌
                </span>
                <span className="flex min-w-0 flex-1 flex-col gap-1">
                  <span className="truncate font-medium text-[#fbf6ff]">
                    {location.name}
                  </span>
                  <span className="truncate text-sm text-[#b9b0c8]">
                    {[location.admin1, location.country]
                      .filter(Boolean)
                      .join(", ")}
                  </span>
                </span>
                <span className="text-[#e7a6c4]" aria-hidden="true">
                  ↗
                </span>
              </button>
            ))}
        </div>
      )}
    </div>
  );
}

export default LocationSearch;
