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
        className="mb-3 block text-sm font-medium text-slate-300"
      >
        Search for a city
      </label>

      <div className="relative">
        <span className="absolute left-4 top-1/2 -translate-y-1/2 text-xl text-slate-400">
          ⌕
        </span>

        <input
          id="location-search"
          type="search"
          autoComplete="off"
          placeholder="Search city, country..."
          value={query}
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
          className="w-full rounded-2xl border border-slate-700
            bg-slate-900 py-4 pl-12 pr-5 text-white
            outline-none transition
            placeholder:text-slate-500
            focus:border-sky-400 focus:ring-2 focus:ring-sky-400/20"
        />
      </div>

      {/* Recent searches */}
      {showRecentLocations && (
        <div
          className="absolute z-50 mt-2 w-full overflow-hidden
          rounded-2xl border border-slate-700 bg-slate-900 shadow-2xl"
        >
          <div className="flex items-center justify-between border-b border-slate-800 px-5 py-3">
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Recent Searches
            </p>

            <button
              type="button"
              onClick={handleClearRecent}
              className="text-xs font-medium text-sky-400 transition hover:text-sky-300"
            >
              Clear all
            </button>
          </div>

          {recentLocations.map((location) => (
            <button
              key={getLocationKey(location)}
              type="button"
              onClick={() => handleSelect(location)}
              className="flex w-full items-center gap-3 border-b
                border-slate-800 px-5 py-4 text-left
                transition last:border-0 hover:bg-slate-800"
            >
              <span className="text-lg">🕘</span>

              <span className="flex flex-col gap-1">
                <span className="font-medium text-white">{location.name}</span>

                <span className="text-sm text-slate-400">
                  {[location.admin1, location.country]
                    .filter(Boolean)
                    .join(", ")}
                </span>
              </span>
            </button>
          ))}
        </div>
      )}

      {/* Search suggestions */}
      {showSearchResults && (
        <div
          className="absolute z-50 mt-2 w-full overflow-hidden
          rounded-2xl border border-slate-700 bg-slate-900 shadow-2xl"
        >
          {loading && (
            <p className="px-5 py-4 text-sm text-slate-400">
              Searching locations...
            </p>
          )}

          {!loading && error && (
            <p className="px-5 py-4 text-sm text-red-400">{error}</p>
          )}

          {!loading && !error && locations.length === 0 && (
            <p className="px-5 py-4 text-sm text-slate-400">
              No matching locations found.
            </p>
          )}

          {!loading &&
            locations.map((location) => (
              <button
                key={`${location.id}-${location.latitude}`}
                type="button"
                onClick={() => handleSelect(location)}
                className="flex w-full flex-col gap-1 border-b
                border-slate-800 px-5 py-4 text-left
                transition last:border-0 hover:bg-slate-800"
              >
                <span className="font-medium text-white">{location.name}</span>

                <span className="text-sm text-slate-400">
                  {[location.admin1, location.country]
                    .filter(Boolean)
                    .join(", ")}
                </span>
              </button>
            ))}
        </div>
      )}
    </div>
  );
}

export default LocationSearch;
