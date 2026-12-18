import { useState } from "react";

const FAVORITES_KEY = "aerotenki-favorite-locations";

function getSavedFavorites() {
  try {
    const saved = localStorage.getItem(FAVORITES_KEY);

    if (!saved) return [];

    const parsed = JSON.parse(saved);

    if (!Array.isArray(parsed)) return [];

    return parsed.filter(
      (location) =>
        location &&
        typeof location.name === "string" &&
        location.name.trim().length > 0 &&
        location.latitude != null &&
        location.longitude != null &&
        Number.isFinite(Number(location.latitude)) &&
        Number.isFinite(Number(location.longitude)),
    );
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

function FavoriteLocations({ selectedLocation, onSelect }) {
  const [favorites, setFavorites] = useState(getSavedFavorites);
  const [message, setMessage] = useState("");

  const isFavorite = selectedLocation
    ? favorites.some(
        (location) =>
          getLocationKey(location) === getLocationKey(selectedLocation),
      )
    : false;

  // Save updated favorites to React state and browser storage.
  const saveFavorites = (updatedFavorites) => {
    setFavorites(updatedFavorites);

    try {
      localStorage.setItem(FAVORITES_KEY, JSON.stringify(updatedFavorites));
    } catch (error) {
      console.warn("Unable to save favorite locations:", error);
      setMessage("Unable to save favorites in this browser.");
    }
  };

  // Add the currently selected location.
  const handleAddFavorite = () => {
    if (!selectedLocation) return;

    if (isFavorite) {
      setMessage("This city is already in your favorites.");
      return;
    }

    saveFavorites([selectedLocation, ...favorites]);
    setMessage(`${selectedLocation.name} added to favorites.`);
  };

  // Remove a city from favorites.
  const handleRemoveFavorite = (location) => {
    const locationKey = getLocationKey(location);

    const updatedFavorites = favorites.filter(
      (item) => getLocationKey(item) !== locationKey,
    );

    saveFavorites(updatedFavorites);
    setMessage(`${location.name} removed from favorites.`);
  };

  return (
    <section className="relative mt-8 overflow-hidden rounded-3xl border border-[var(--sakura-border)] bg-gradient-to-br from-[#332b47]/95 via-[#292338]/95 to-[#241e32]/95 p-5 shadow-[0_18px_50px_rgba(10,7,20,0.18)] backdrop-blur-xl sm:p-6">
      <div className="pointer-events-none absolute -right-12 -top-16 h-44 w-44 rounded-full bg-[#ca83a6]/10 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-20 left-1/3 h-40 w-40 rounded-full bg-[#b9a8e2]/10 blur-3xl" />

      <div className="relative mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#e7a6c4]">
            Your saved locations
          </p>
          <h4 className="sakura-heading mt-1 text-xl font-semibold text-[#f8f2fb] sm:text-2xl">
            <span className="mr-2 text-[#e7a6c4]" aria-hidden="true">
              ✿
            </span>
            Favorite Cities
          </h4>
          <p className="mt-2 text-sm text-[#b9b0c8]">
            Keep the places you love close at hand.
          </p>
        </div>

        <span className="rounded-full border border-[#b9a8e2]/25 bg-[#b9a8e2]/10 px-3 py-1.5 text-xs font-medium text-[#ddd4ef]">
          {favorites.length} {favorites.length === 1 ? "saved city" : "saved"}
        </span>
      </div>

      <div className="relative">
        <button
          type="button"
          onClick={handleAddFavorite}
          disabled={!selectedLocation || isFavorite}
          className="inline-flex items-center gap-2 rounded-xl border border-[#e7a6c4]/30 bg-[#e7a6c4]/10 px-4 py-2.5 text-sm font-medium text-[#f4c5da] transition duration-200 hover:-translate-y-0.5 hover:border-[#e7a6c4]/55 hover:bg-[#e7a6c4]/15 hover:shadow-[0_8px_24px_rgba(202,131,166,0.12)] disabled:cursor-not-allowed disabled:opacity-45 disabled:hover:translate-y-0 disabled:hover:shadow-none"
        >
          <span aria-hidden="true">♡</span>
          {isFavorite
            ? "Already in favorites"
            : selectedLocation
              ? `Add ${selectedLocation.name} to favorites`
              : "Search for a city to add it"}
        </button>

        {message && (
          <p
            role="status"
            aria-live="polite"
            className="mt-3 text-xs text-[#d9c8e8]"
          >
            {message}
          </p>
        )}
      </div>

      {favorites.length === 0 ? (
        <div className="relative mt-5 rounded-2xl border border-dashed border-[#b9a8e2]/30 bg-[#1d1929]/25 px-5 py-8 text-center sm:py-9">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full border border-[#e7a6c4]/20 bg-[#e7a6c4]/10 text-2xl text-[#e7a6c4]">
            ✿
          </div>
          <h5 className="sakura-heading mt-4 text-base font-semibold text-[#f8f2fb]">
            Your favorite places will bloom here
          </h5>
          <p className="mx-auto mt-2 max-w-sm text-xs leading-5 text-[#b9b0c8]">
            Search for a city, then add it to your favorites for quick access to
            its weather.
          </p>
        </div>
      ) : (
        <div className="relative mt-5 grid gap-3 sm:grid-cols-2">
          {favorites.map((location) => {
            const locationKey = getLocationKey(location);
            const isSelected = selectedLocation
              ? getLocationKey(selectedLocation) === locationKey
              : false;

            return (
              <div
                key={locationKey}
                className={`group flex min-w-0 items-center gap-2 rounded-2xl border p-3 transition duration-200 hover:-translate-y-0.5 hover:shadow-[0_10px_26px_rgba(10,7,20,0.16)] ${
                  isSelected
                    ? "border-[#e7a6c4]/45 bg-[#e7a6c4]/10"
                    : "border-[#b9a8e2]/15 bg-[#1d1929]/30 hover:border-[#b9a8e2]/35 hover:bg-[#332b47]/65"
                }`}
              >
                <button
                  type="button"
                  onClick={() => onSelect(location)}
                  aria-pressed={isSelected}
                  className="flex min-w-0 flex-1 items-center gap-3 rounded-xl text-left outline-none focus-visible:ring-2 focus-visible:ring-[#b9a8e2] focus-visible:ring-offset-2 focus-visible:ring-offset-[#292338]"
                >
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#b9a8e2]/10 text-lg text-[#e7a6c4] transition group-hover:bg-[#e7a6c4]/15">
                    {isSelected ? "✿" : "✧"}
                  </span>
                  <span className="min-w-0">
                    <span className="block truncate text-sm font-semibold text-[#f8f2fb]">
                      {location.name}
                    </span>
                    <span className="mt-0.5 block truncate text-xs text-[#b9b0c8]">
                      {[location.admin1, location.country]
                        .filter(Boolean)
                        .join(", ") || "Saved location"}
                    </span>
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => handleRemoveFavorite(location)}
                  aria-label={`Remove ${location.name} from favorites`}
                  title="Remove favorite"
                  className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-[#b9b0c8] transition hover:bg-[#ca83a6]/15 hover:text-[#f1a9c8] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#b9a8e2]"
                >
                  <span aria-hidden="true">×</span>
                </button>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}

export default FavoriteLocations;
