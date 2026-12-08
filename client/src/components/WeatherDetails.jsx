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
    },
    {
      label: "Sunrise",
      value: formatTime(today?.sunrise),
      icon: "🌅",
      description: "Local time",
    },
    {
      label: "Sunset",
      value: formatTime(today?.sunset),
      icon: "🌇",
      description: "Local time",
    },
    {
      label: "Wind Direction",
      value: windDirection,
      icon: "🧭",
      description: "Current wind",
    },
    {
      label: "Wind Gusts",
      value:
        current.wind_gusts_10m != null
          ? `${current.wind_gusts_10m} ${weather?.units?.current?.wind_gusts_10m || ""}`
          : "—",
      icon: "💨",
      description: "Maximum gust speed",
    },
  ];

  return (
    <section className="mt-8">
      <div className="mb-5">
        <p className="text-sm text-sky-400">Weather insights</p>

        <h4 className="mt-1 text-xl font-semibold text-white">
          Detailed Weather Information
        </h4>
      </div>

      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
        {details.map((detail) => (
          <div
            key={detail.label}
            className="rounded-2xl border border-slate-800 bg-slate-900 p-5 transition hover:border-sky-400/40"
          >
            <div className="flex items-center gap-2 text-sm text-slate-400">
              <span>{detail.icon}</span>
              <span>{detail.label}</span>
            </div>

            <p className="mt-5 text-xl font-semibold text-white">
              {detail.value}
            </p>

            <p className="mt-2 text-xs text-slate-500">{detail.description}</p>
          </div>
        ))}
      </div>
    </section>
  );
}

export default WeatherDetails;
