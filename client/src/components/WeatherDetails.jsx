function formatTime(dateTime) {
  if (!dateTime) return "—";

  const time = dateTime.split("T")[1];
  if (!time) return "—";

  const [hours, minutes] = time.split(":");
  const hour = Number(hours);

  if (Number.isNaN(hour) || !minutes) return "—";

  return `${hour % 12 || 12}:${minutes} ${hour >= 12 ? "PM" : "AM"}`;
}

function getWindDirection(degrees) {
  if (degrees == null || Number.isNaN(Number(degrees))) {
    return "—";
  }

  const directions = [
    "N",
    "NNE",
    "NE",
    "ENE",
    "E",
    "ESE",
    "SE",
    "SSE",
    "S",
    "SSW",
    "SW",
    "WSW",
    "W",
    "WNW",
    "NW",
    "NNW",
  ];

  const normalized = ((Number(degrees) % 360) + 360) % 360;
  const index = Math.round(normalized / 22.5) % 16;

  return `${directions[index]} (${Math.round(normalized)}°)`;
}

function WeatherDetails({ weather }) {
  const current = weather?.current;
  const hourly = weather?.hourly;
  const daily = weather?.daily;

  if (!current) return null;

  const currentTime = current.time;
  const currentDate = currentTime?.slice(0, 10);

  // Find today's sunrise and sunset.
  let today = null;

  if (Array.isArray(daily)) {
    today =
      daily.find((day) => day.time?.slice(0, 10) === currentDate) || daily[0];
  } else if (Array.isArray(daily?.time)) {
    const index = daily.time.findIndex(
      (date) => date.slice(0, 10) === currentDate,
    );
    const safeIndex = index >= 0 ? index : 0;

    today = {
      sunrise: daily.sunrise?.[safeIndex],
      sunset: daily.sunset?.[safeIndex],
      uv_index_max: daily.uv_index_max?.[safeIndex],
    };
  }

  // Find the nearest upcoming hourly UV index.
  let uvIndex = null;

  if (Array.isArray(hourly)) {
    const nextHour =
      hourly.find((hour) => hour.time >= currentTime) || hourly[0];
    uvIndex = nextHour?.uv_index ?? nextHour?.uvIndex ?? null;
  } else if (Array.isArray(hourly?.time)) {
    const index = hourly.time.findIndex((time) => time >= currentTime);
    const safeIndex = index >= 0 ? index : 0;
    uvIndex = hourly.uv_index?.[safeIndex] ?? null;
  }

  const windDirection = getWindDirection(current.wind_direction_10m);

  const details = [
    {
      label: "UV Index",
      value:
        uvIndex != null
          ? Number(uvIndex).toFixed(1)
          : today?.uv_index_max != null
            ? `${Number(today.uv_index_max).toFixed(1)} max`
            : "—",
      icon: "☀️",
      description:
        uvIndex != null ? "Current forecast hour" : "Today's maximum",
      accent: "bg-amber-300/10",
    },
    {
      label: "Sunrise",
      value: formatTime(today?.sunrise),
      icon: "🌅",
      description: "Local time",
      accent: "bg-orange-300/10",
    },
    {
      label: "Sunset",
      value: formatTime(today?.sunset),
      icon: "🌇",
      description: "Local time",
      accent: "bg-fuchsia-300/10",
    },
    {
      label: "Wind Direction",
      value: windDirection,
      icon: "🧭",
      description: "Current wind",
      accent: "bg-violet-300/10",
    },
    {
      label: "Wind Gusts",
      value:
        current.wind_gusts_10m != null
          ? `${current.wind_gusts_10m} ${weather?.units?.current?.wind_gusts_10m || ""}`.trim()
          : "—",
      icon: "💨",
      description: "Maximum gust speed",
      accent: "bg-sky-300/10",
    },
  ];

  return (
    <section className="mt-8 sakura-fade-in">
      <div className="mb-5">
        <p className="text-sm font-medium tracking-wide text-sakura-pink">
          A closer look at the sky
        </p>
        <h4 className="sakura-heading mt-1 text-xl font-semibold text-sakura-text sm:text-2xl">
          Detailed Weather Information
        </h4>
        <p className="mt-2 text-sm text-sakura-muted">
          Little details that complete today's forecast.
        </p>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
        {details.map((detail, index) => (
          <article
            key={detail.label}
            className="group relative overflow-hidden rounded-2xl border border-sakura-border bg-sakura-panel-soft p-4 shadow-[0_12px_32px_rgba(13,10,24,0.14)] transition duration-300 hover:-translate-y-1 hover:border-sakura-pink/40 hover:shadow-[0_16px_36px_rgba(13,10,24,0.24)] sm:p-5"
            style={{ animationDelay: `${index * 70}ms` }}
          >
            <div
              className={`pointer-events-none absolute -right-5 -top-6 h-20 w-20 rounded-full ${detail.accent} blur-2xl transition duration-300 group-hover:bg-sakura-pink/10`}
            />

            <div className="relative flex items-center gap-2 text-sm text-sakura-muted">
              <span
                className="flex h-8 w-8 items-center justify-center rounded-xl border border-white/10 bg-white/5 text-base"
                aria-hidden="true"
              >
                {detail.icon}
              </span>
              <span className="leading-tight">{detail.label}</span>
            </div>

            <p className="relative mt-5 break-words text-xl font-semibold tracking-tight text-sakura-text sm:text-2xl">
              {detail.value}
            </p>

            <p className="relative mt-2 text-xs leading-relaxed text-sakura-muted/80">
              {detail.description}
            </p>
            <div className="relative mt-4 h-px w-10 bg-gradient-to-r from-sakura-pink/70 to-transparent transition-all duration-300 group-hover:w-16" />
          </article>
        ))}
      </div>
    </section>
  );
}

export default WeatherDetails;
