function formatHour(dateTime) {
  const hourText = dateTime?.split("T")[1]?.slice(0, 2);

  if (hourText == null) return "--";

  const hour = Number(hourText);

  if (Number.isNaN(hour)) return "--";

  return `${hour % 12 || 12} ${hour >= 12 ? "PM" : "AM"}`;
}

function HourlyForecast({ weather, getWeatherInfo }) {
  const hourly = weather?.hourly;
  const hourlyUnits = weather?.units?.hourly;
  const currentTime = weather?.current?.time;

  // Support both an array of hourly objects and Open-Meteo's
  // original format containing separate arrays.
  let hourlyRows = [];

  if (Array.isArray(hourly)) {
    hourlyRows = hourly.map((entry) => ({
      time: entry.time,
      temperature: entry.temperature_2m ?? entry.temperature,
      weatherCode: entry.weather_code ?? entry.weatherCode,
      precipitation:
        entry.precipitation_probability ?? entry.precipitationProbability,
    }));
  } else if (Array.isArray(hourly?.time)) {
    hourlyRows = hourly.time.map((time, index) => ({
      time,
      temperature: hourly.temperature_2m?.[index],
      weatherCode: hourly.weather_code?.[index],
      precipitation: hourly.precipitation_probability?.[index],
    }));
  }

  // Start with the current forecast hour.
  const foundIndex = currentTime
    ? hourlyRows.findIndex((entry) => entry.time >= currentTime)
    : 0;

  const startIndex = foundIndex >= 0 ? foundIndex : 0;

  const forecastHours = hourlyRows
    .filter((entry) => entry.time)
    .slice(startIndex, startIndex + 24);

  return (
    <section className="sakura-fade-in mt-8 overflow-hidden rounded-[28px] border border-[var(--sakura-border)] bg-[linear-gradient(135deg,rgba(53,43,72,0.88),rgba(37,31,52,0.9))] p-5 shadow-[0_18px_55px_rgba(10,7,20,0.18)] backdrop-blur-xl sm:p-7">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[var(--sakura-pink)]">
            Weather forecast · 花びら
          </p>
          <h4 className="sakura-heading mt-2 text-xl font-semibold text-[var(--sakura-text)] sm:text-2xl">
            Hourly Forecast
          </h4>
          <p className="mt-1 text-sm text-[var(--sakura-muted)]">
            A gentle look at the next part of your day.
          </p>
        </div>

        <span className="rounded-full border border-[rgba(185,168,226,0.24)] bg-[rgba(185,168,226,0.09)] px-4 py-2 text-xs font-medium tracking-wide text-[var(--sakura-mist)]">
          Next 24 hours
        </span>
      </div>

      {forecastHours.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[var(--sakura-border)] bg-[rgba(255,255,255,0.025)] px-5 py-10 text-center">
          <span className="text-3xl" role="img" aria-label="Cherry blossom">
            🌸
          </span>
          <p className="mt-3 text-sm text-[var(--sakura-muted)]">
            Hourly forecast data is currently unavailable.
          </p>
        </div>
      ) : (
        <div className="sakura-hourly-scroll flex gap-3 overflow-x-auto pb-3">
          {forecastHours.map((hour, index) => {
            const weatherInfo = getWeatherInfo(hour.weatherCode);
            const isCurrentHour =
              currentTime &&
              hour.time.slice(0, 13) === currentTime.slice(0, 13);
            const precipitation =
              hour.precipitation == null
                ? null
                : Math.min(100, Math.max(0, Number(hour.precipitation)));

            return (
              <article
                key={hour.time}
                className={`group relative flex min-w-[124px] shrink-0 flex-col items-center overflow-hidden rounded-[22px] border px-4 py-5 text-center transition duration-300 hover:-translate-y-1 hover:shadow-[0_12px_30px_rgba(12,8,22,0.22)] ${
                  isCurrentHour
                    ? "border-[rgba(231,166,196,0.58)] bg-[linear-gradient(160deg,rgba(202,131,166,0.2),rgba(185,168,226,0.11))] shadow-[0_0_28px_rgba(202,131,166,0.09)]"
                    : "border-[var(--sakura-border)] bg-[rgba(22,18,34,0.38)] hover:border-[rgba(231,166,196,0.38)] hover:bg-[rgba(202,131,166,0.09)]"
                }`}
                style={{ animationDelay: `${Math.min(index * 35, 500)}ms` }}
              >
                {isCurrentHour && (
                  <span className="absolute right-3 top-3 h-1.5 w-1.5 rounded-full bg-[var(--sakura-pink)] shadow-[0_0_10px_var(--sakura-pink)]" />
                )}

                <p
                  className={`text-sm font-semibold ${
                    isCurrentHour
                      ? "text-[var(--sakura-pink)]"
                      : "text-[var(--sakura-mist)]"
                  }`}
                >
                  {isCurrentHour ? "Now" : formatHour(hour.time)}
                </p>

                <span
                  className="my-4 inline-flex h-12 items-center justify-center text-3xl drop-shadow-[0_4px_10px_rgba(231,166,196,0.15)] transition duration-300 group-hover:scale-110"
                  role="img"
                  aria-label={weatherInfo.label}
                >
                  {weatherInfo.icon}
                </span>

                <p className="text-2xl font-semibold tracking-tight text-[var(--sakura-text)]">
                  {hour.temperature != null
                    ? Math.round(hour.temperature)
                    : "—"}
                  <span className="ml-0.5 text-sm font-medium text-[var(--sakura-lavender)]">
                    {hour.temperature != null
                      ? hourlyUnits?.temperature_2m || "°"
                      : ""}
                  </span>
                </p>

                <p className="mt-2 min-h-[2rem] text-xs leading-4 text-[var(--sakura-muted)]">
                  {weatherInfo.label}
                </p>

                <div className="mt-4 w-full border-t border-[var(--sakura-border)] pt-3">
                  <div className="flex items-center justify-center gap-1.5 text-xs font-medium text-[var(--sakura-mist)]">
                    <span role="img" aria-label="Rain chance">
                      💧
                    </span>
                    <span>
                      {precipitation == null ? "—" : `${precipitation}%`}
                    </span>
                  </div>
                  <p className="mt-1 text-[10px] uppercase tracking-wider text-[var(--sakura-muted)]">
                    Rain chance
                  </p>
                  {precipitation != null && (
                    <div
                      className="mt-2 h-1 overflow-hidden rounded-full bg-[rgba(221,212,239,0.12)]"
                      role="progressbar"
                      aria-label={`Rain chance ${precipitation}%`}
                      aria-valuemin={0}
                      aria-valuemax={100}
                      aria-valuenow={precipitation}
                    >
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-[var(--sakura-lavender)] to-[var(--sakura-pink)] transition-all duration-500"
                        style={{ width: `${precipitation}%` }}
                      />
                    </div>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}

export default HourlyForecast;
