import { useEffect, useState } from "react";
import { searchLocations } from "../services/weatherApi";

function LocationSearch({ onSelect }) {
  const [query, setQuery] = useState("");
  const [locations, setLocations] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [isOpen, setIsOpen] = useState(false);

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

  const handleSelect = (location) => {
    const details = [location.admin1, location.country]
      .filter(Boolean)
      .join(", ");

    setQuery(details ? `${location.name}, ${details}` : location.name);

    setLocations([]);
    setIsOpen(false);

    onSelect(location);
  };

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
          className="w-full rounded-2xl border border-slate-700
            bg-slate-900 py-4 pl-12 pr-5 text-white
            outline-none transition
            placeholder:text-slate-500
            focus:border-sky-400 focus:ring-2 focus:ring-sky-400/20"
        />
      </div>

      {isOpen && query.trim().length >= 2 && (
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
                transition last:border-0
                hover:bg-slate-800"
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
