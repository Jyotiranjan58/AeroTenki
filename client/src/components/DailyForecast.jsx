function formatDay(dateValue, currentTime) {
  if (!dateValue) return "--";

  const forecastDate = new Date(`${dateValue}T12:00:00`);

  if (Number.isNaN(forecastDate.getTime())) return "--";

  const currentDateValue = currentTime?.slice(0, 10);

  if (currentDateValue) {
    const today = new Date(`${currentDateValue}T12:00:00`);

    if (!Number.isNaN(today.getTime())) {
      if (forecastDate.toDateString() === today.toDateString()) {
        return "Today";
      }

      const tomorrow = new Date(today);
      tomorrow.setDate(tomorrow.getDate() + 1);

      if (forecastDate.toDateString() === tomorrow.toDateString()) {
        return "Tomorrow";
      }
    }
  }

  return forecastDate.toLocaleDateString("en-US", {
    weekday: "short",
  });
}

function DailyForecast({ weather, getWeatherInfo }) {
  const daily = weather?.daily;
  const dailyUnits = weather?.units?.daily;
  const currentTime = weather?.current?.time;

  let dailyRows = [];

  if (Array.isArray(daily)) {
    dailyRows = daily.map((entry) => ({
      date: entry.time,
      weatherCode: entry.weather_code ?? entry.weatherCode,
      maxTemperature: entry.temperature_2m_max ?? entry.temperatureMax,
      minTemperature: entry.temperature_2m_min ?? entry.temperatureMin,
      precipitation:
        entry.precipitation_probability_max ??
        entry.precipitationProbabilityMax,
    }));
  } else if (Array.isArray(daily?.time)) {
    dailyRows = daily.time.map((date, index) => ({
      date,
      weatherCode: daily.weather_code?.[index],
      maxTemperature: daily.temperature_2m_max?.[index],
      minTemperature: daily.temperature_2m_min?.[index],
      precipitation: daily.precipitation_probability_max?.[index],
    }));
  }

  const forecastDays = dailyRows.filter((day) => day.date).slice(0, 7);

  const temperatureUnit =
    dailyUnits?.temperature_2m_max || (dailyUnits?.temperature_2m_min ?? "°C");

  return (
    <section className="mt-8 rounded-3xl border border-slate-800 bg-slate-900/70 p-5 sm:p-6">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-sm text-sky-400">Extended forecast</p>

          <h4 className="mt-1 text-xl font-semibold text-white">
            7-Day Forecast
          </h4>
        </div>

        <span className="rounded-full border border-slate-700 px-3 py-1.5 text-xs text-slate-400">
          Next 7 days
        </span>
      </div>

      {forecastDays.length === 0 ? (
        <p className="py-6 text-center text-sm text-slate-400">
          Daily forecast data is currently unavailable.
        </p>
      ) : (
        <div className="flex gap-3 overflow-x-auto pb-3">
          {forecastDays.map((day) => {
            const weatherInfo = getWeatherInfo(day.weatherCode);

            return (
              <div
                key={day.date}
                className="flex min-w-[125px] shrink-0 flex-col items-center rounded-2xl border border-slate-800 bg-slate-950/70 p-4 transition hover:border-sky-400/40"
              >
                <p className="text-sm font-semibold text-slate-200">
                  {formatDay(day.date, currentTime)}
                </p>

                <span
                  className="my-4 text-3xl"
                  role="img"
                  aria-label={weatherInfo.label}
                >
                  {weatherInfo.icon}
                </span>

                <p className="text-center text-xs text-slate-400">
                  {weatherInfo.label}
                </p>

                <div className="mt-5 flex items-center gap-3">
                  <span className="text-lg font-semibold text-white">
                    {day.maxTemperature != null
                      ? Math.round(day.maxTemperature)
                      : "—"}
                    {day.maxTemperature != null ? temperatureUnit : ""}
                  </span>

                  <span className="text-sm text-slate-500">
                    {day.minTemperature != null
                      ? Math.round(day.minTemperature)
                      : "—"}
                    {day.minTemperature != null ? temperatureUnit : ""}
                  </span>
                </div>

                <div className="mt-4 flex items-center gap-1 text-xs text-sky-300">
                  <span>💧</span>
                  <span>
                    {day.precipitation != null ? `${day.precipitation}%` : "—"}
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

export default DailyForecast;
