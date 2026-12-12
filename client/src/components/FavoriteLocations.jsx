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
    <section className="mt-8 rounded-3xl border border-slate-800 bg-slate-900/70 p-5 sm:p-6">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-sm text-sky-400">Your saved locations</p>

          <h4 className="mt-1 text-xl font-semibold text-white">
            ⭐ Favorite Cities
          </h4>

          <p className="mt-2 text-sm text-slate-400">
            Quickly access the cities you love.
          </p>
        </div>

        <span className="rounded-full border border-slate-700 px-3 py-1.5 text-xs text-slate-400">
          {favorites.length} saved
        </span>
      </div>

      {/* Add selected city */}
      <button
        type="button"
        onClick={handleAddFavorite}
        disabled={!selectedLocation || isFavorite}
        className="mb-5 rounded-xl border border-amber-400/30 bg-amber-400/10 px-4 py-3 text-sm font-medium text-amber-300 transition hover:bg-amber-400/20 disabled:cursor-not-allowed disabled:opacity-40"
      >
        {isFavorite
          ? "★ Already in favorites"
          : "☆ Add current city to favorites"}
      </button>

      {message && (
        <p role="status" className="mb-4 text-sm text-sky-300">
          {message}
        </p>
      )}

      {/* Favorite city list */}
      {favorites.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-700 p-6 text-center">
          <div className="text-3xl">⭐</div>

          <p className="mt-3 font-medium text-slate-300">
            No favorite cities yet
          </p>

          <p className="mt-2 text-sm text-slate-500">
            Search for a city and add it to your favorites.
          </p>
        </div>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {favorites.map((location) => (
            <div
              key={getLocationKey(location)}
              className="flex items-center justify-between gap-3 rounded-2xl border border-slate-800 bg-slate-950/70 p-4 transition hover:border-amber-400/30"
            >
              <button
                type="button"
                onClick={() => {
                  onSelect(location);
                  setMessage("");
                }}
                className="flex min-w-0 flex-1 items-center gap-3 text-left"
              >
                <span className="text-2xl">📍</span>

                <span className="min-w-0">
                  <span className="block truncate font-medium text-white">
                    {location.name}
                  </span>

                  <span className="block truncate text-xs text-slate-400">
                    {[location.admin1, location.country]
                      .filter(Boolean)
                      .join(", ")}
                  </span>
                </span>
              </button>

              <button
                type="button"
                onClick={() => handleRemoveFavorite(location)}
                aria-label={`Remove ${location.name} from favorites`}
                title="Remove favorite"
                className="rounded-lg p-2 text-slate-500 transition hover:bg-red-500/10 hover:text-red-400"
              >
                ✕
              </button>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}

export default FavoriteLocations;
