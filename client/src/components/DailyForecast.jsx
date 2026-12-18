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

  // Support both an array of daily objects and Open-Meteo's
  // original format containing separate arrays.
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
    dailyUnits?.temperature_2m_max || dailyUnits?.temperature_2m_min || "°C";

  return (
    <section className="sakura-fade-in mt-8 overflow-hidden rounded-3xl border border-[#b9a8e2]/15 bg-gradient-to-br from-[#302741]/95 via-[#292338]/95 to-[#241e32]/95 p-5 shadow-[0_18px_55px_rgba(12,8,24,0.22)] backdrop-blur-xl sm:p-6">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-sm font-medium tracking-wide text-[#e7a6c4]">
            A little further ahead
          </p>
          <h4 className="sakura-heading mt-1 text-xl font-semibold text-[#f8f2fb]">
            7-Day Forecast
          </h4>
          <p className="mt-1 text-sm text-[#b9b0c8]">
            A week of weather, at a glance.
          </p>
        </div>

        <span className="rounded-full border border-[#b9a8e2]/20 bg-[#b9a8e2]/[0.08] px-3 py-1.5 text-xs font-medium text-[#ddd4ef]">
          Next 7 days
        </span>
      </div>

      {forecastDays.length === 0 ? (
        <p className="rounded-2xl border border-[#b9a8e2]/10 bg-[#1d1929]/35 py-8 text-center text-sm text-[#b9b0c8]">
          Daily forecast data is currently unavailable.
        </p>
      ) : (
        <div
          className="-mx-1 flex gap-3 overflow-x-auto px-1 pb-3 [scrollbar-color:#806b91_transparent] [scrollbar-width:thin]"
          aria-label="Seven-day weather forecast"
        >
          {forecastDays.map((day, index) => {
            const weatherInfo = getWeatherInfo(day.weatherCode);
            const isToday = formatDay(day.date, currentTime) === "Today";

            return (
              <article
                key={day.date}
                className={`group relative flex min-w-[132px] shrink-0 flex-col items-center overflow-hidden rounded-2xl border p-4 text-center transition duration-300 hover:-translate-y-1 hover:shadow-[0_12px_28px_rgba(12,8,24,0.25)] ${
                  isToday
                    ? "border-[#e7a6c4]/45 bg-gradient-to-b from-[#69465f]/45 to-[#332b47]/90 shadow-[0_0_24px_rgba(231,166,196,0.08)]"
                    : "border-[#b9a8e2]/12 bg-[#1d1929]/45 hover:border-[#e7a6c4]/30 hover:bg-[#332b47]/75"
                }`}
                style={{ animationDelay: `${index * 55}ms` }}
              >
                {isToday && (
                  <span className="absolute right-2 top-2 h-1.5 w-1.5 rounded-full bg-[#e7a6c4] shadow-[0_0_10px_rgba(231,166,196,0.8)]" />
                )}

                <p
                  className={`text-sm font-semibold ${
                    isToday ? "text-[#f4c5da]" : "text-[#e6def0]"
                  }`}
                >
                  {formatDay(day.date, currentTime)}
                </p>

                <span
                  className="my-4 inline-flex h-12 items-center justify-center text-3xl transition duration-300 group-hover:scale-110"
                  role="img"
                  aria-label={weatherInfo.label}
                >
                  {weatherInfo.icon}
                </span>

                <p className="min-h-8 text-center text-xs leading-4 text-[#b9b0c8]">
                  {weatherInfo.label}
                </p>

                <div className="mt-4 flex items-center gap-3">
                  <span className="text-lg font-semibold text-[#f8f2fb]">
                    {day.maxTemperature != null
                      ? Math.round(day.maxTemperature)
                      : "—"}
                    {day.maxTemperature != null ? temperatureUnit : ""}
                  </span>

                  <span className="text-sm text-[#a69bb8]">
                    {day.minTemperature != null
                      ? Math.round(day.minTemperature)
                      : "—"}
                    {day.minTemperature != null ? temperatureUnit : ""}
                  </span>
                </div>

                <div className="mt-4 flex items-center gap-1.5 text-xs text-[#e7a6c4]">
                  <span aria-hidden="true">💧</span>
                  <span>
                    {day.precipitation != null ? `${day.precipitation}%` : "—"}
                  </span>
                </div>
                <p className="mt-1 text-[10px] tracking-wide text-[#8f849f]">
                  Rain chance
                </p>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}

export default DailyForecast;
