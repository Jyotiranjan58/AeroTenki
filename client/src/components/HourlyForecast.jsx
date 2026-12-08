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
    <section className="mt-8 rounded-3xl border border-slate-800 bg-slate-900/70 p-5 sm:p-6">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-sm text-sky-400">Weather forecast</p>

          <h4 className="mt-1 text-xl font-semibold text-white">
            Hourly Forecast
          </h4>
        </div>

        <span className="rounded-full border border-slate-700 px-3 py-1.5 text-xs text-slate-400">
          Next 24 hours
        </span>
      </div>

      {forecastHours.length === 0 ? (
        <p className="py-6 text-center text-sm text-slate-400">
          Hourly forecast data is currently unavailable.
        </p>
      ) : (
        <div className="flex gap-3 overflow-x-auto pb-3">
          {forecastHours.map((hour) => {
            const weatherInfo = getWeatherInfo(hour.weatherCode);

            const isCurrentHour =
              currentTime &&
              hour.time.slice(0, 13) === currentTime.slice(0, 13);

            return (
              <div
                key={hour.time}
                className={`flex min-w-[110px] shrink-0 flex-col items-center rounded-2xl border p-4 transition ${
                  isCurrentHour
                    ? "border-sky-400/50 bg-sky-400/10"
                    : "border-slate-800 bg-slate-950/70 hover:border-sky-400/30"
                }`}
              >
                <p className="text-sm font-medium text-slate-300">
                  {isCurrentHour ? "Now" : formatHour(hour.time)}
                </p>

                <span
                  className="my-4 text-3xl"
                  role="img"
                  aria-label={weatherInfo.label}
                >
                  {weatherInfo.icon}
                </span>

                <p className="text-2xl font-semibold text-white">
                  {hour.temperature != null
                    ? Math.round(hour.temperature)
                    : "—"}

                  <span className="ml-0.5 text-sm font-normal text-slate-400">
                    {hour.temperature != null
                      ? hourlyUnits?.temperature_2m || "°"
                      : ""}
                  </span>
                </p>

                <p className="mt-2 text-center text-xs text-slate-400">
                  {weatherInfo.label}
                </p>

                <div className="mt-4 flex items-center gap-1 text-xs text-sky-300">
                  <span>💧</span>
                  <span>
                    {hour.precipitation != null
                      ? `${hour.precipitation}%`
                      : "—"}
                  </span>
                </div>

                <p className="mt-1 text-[10px] text-slate-500">Rain chance</p>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}

export default HourlyForecast;
