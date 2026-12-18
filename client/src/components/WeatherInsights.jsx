function toNumber(value) {
  if (value === null || value === undefined || value === "") {
    return null;
  }

  const number = Number(value);
  return Number.isFinite(number) ? number : null;
}

function formatTime(dateTime) {
  const hourText = dateTime?.split("T")[1]?.slice(0, 2);

  if (hourText == null) return "later";

  const hour = Number(hourText);

  if (Number.isNaN(hour)) return "later";

  return `${hour % 12 || 12} ${hour >= 12 ? "PM" : "AM"}`;
}

function isRainyCode(code) {
  const value = Number(code);

  return (
    (value >= 51 && value <= 67) ||
    (value >= 80 && value <= 82) ||
    (value >= 95 && value <= 99)
  );
}

function getUVGuidance(uv) {
  if (uv === null) {
    return {
      title: "UV information unavailable",
      description: "UV forecast data is not available for this location.",
    };
  }

  if (uv >= 11) {
    return {
      title: "Extreme UV levels",
      description:
        "Avoid prolonged direct sun exposure and use strong sun protection.",
    };
  }

  if (uv >= 8) {
    return {
      title: "Very high UV levels",
      description: "Seek shade and use sun protection when outdoors.",
    };
  }

  if (uv >= 6) {
    return {
      title: "High UV levels",
      description: "Sun protection is recommended during outdoor activities.",
    };
  }

  if (uv >= 3) {
    return {
      title: "Moderate UV levels",
      description: "Consider sun protection, especially around midday.",
    };
  }

  return {
    title: "Low UV levels",
    description: "UV exposure is relatively low.",
  };
}

function normalizeHourly(hourly) {
  if (Array.isArray(hourly)) {
    return hourly.map((entry) => ({
      time: entry.time,
      temperature: toNumber(entry.temperature_2m ?? entry.temperature),
      precipitationProbability: toNumber(
        entry.precipitation_probability ?? entry.precipitationProbability,
      ),
      precipitation: toNumber(entry.precipitation),
      uvIndex: toNumber(entry.uv_index ?? entry.uvIndex),
      weatherCode: entry.weather_code ?? entry.weatherCode,
    }));
  }

  if (Array.isArray(hourly?.time)) {
    return hourly.time.map((time, index) => ({
      time,
      temperature: toNumber(hourly.temperature_2m?.[index]),
      precipitationProbability: toNumber(
        hourly.precipitation_probability?.[index],
      ),
      precipitation: toNumber(hourly.precipitation?.[index]),
      uvIndex: toNumber(hourly.uv_index?.[index]),
      weatherCode: hourly.weather_code?.[index],
    }));
  }

  return [];
}

function normalizeDaily(daily) {
  if (Array.isArray(daily)) {
    return daily.map((entry) => ({
      date: entry.time,
      uvIndexMax: toNumber(entry.uv_index_max ?? entry.uvIndexMax),
      precipitationProbability: toNumber(
        entry.precipitation_probability_max ??
          entry.precipitationProbabilityMax,
      ),
    }));
  }

  if (Array.isArray(daily?.time)) {
    return daily.time.map((date, index) => ({
      date,
      uvIndexMax: toNumber(daily.uv_index_max?.[index]),
      precipitationProbability: toNumber(
        daily.precipitation_probability_max?.[index],
      ),
    }));
  }

  return [];
}

function buildInsights(weather, settings) {
  const current = weather?.current;

  if (!current) return [];

  const currentTime = current.time;
  const currentDate = currentTime?.slice(0, 10);

  const temperatureUnit = settings?.temperatureUnit ?? "celsius";
  const windSpeedUnit = settings?.windSpeedUnit ?? "kmh";

  const hourlyRows = normalizeHourly(weather.hourly);
  const dailyRows = normalizeDaily(weather.daily);

  const upcomingHours = hourlyRows
    .filter((hour) => hour.time)
    .filter((hour) => !currentTime || hour.time >= currentTime)
    .slice(0, 12);

  const today = dailyRows.find((day) => day.date?.slice(0, 10) === currentDate);

  const insights = [];

  // 1. Rain outlook
  const rainHour = upcomingHours.find(
    (hour) =>
      isRainyCode(hour.weatherCode) ||
      (hour.precipitationProbability !== null &&
        hour.precipitationProbability >= 40) ||
      (hour.precipitation !== null && hour.precipitation > 0),
  );

  const maximumRainChance = upcomingHours.reduce(
    (maximum, hour) =>
      hour.precipitationProbability === null
        ? maximum
        : Math.max(maximum, hour.precipitationProbability),
    -1,
  );

  if (isRainyCode(current.weather_code)) {
    insights.push({
      icon: "🌧️",
      category: "Rain outlook",
      title: "Rainy conditions right now",
      description: "Current weather conditions indicate rain or showers.",
      tone: "blue",
    });
  } else if (rainHour) {
    const chance = rainHour.precipitationProbability;

    insights.push({
      icon: "🌦️",
      category: "Rain outlook",
      title:
        chance !== null && chance >= 60
          ? "Higher chance of rain ahead"
          : "Rain is possible later",
      description: `Rain is possible around ${formatTime(rainHour.time)}${
        chance !== null ? `, with a ${Math.round(chance)}% probability` : ""
      }.`,
      tone: "blue",
    });
  } else if (maximumRainChance >= 0) {
    insights.push({
      icon: "☀️",
      category: "Rain outlook",
      title: "No strong rain signal",
      description: `The highest rain probability in the next 12 hours is ${Math.round(
        maximumRainChance,
      )}%.`,
      tone: "green",
    });
  } else {
    insights.push({
      icon: "🌦️",
      category: "Rain outlook",
      title: "Rain forecast unavailable",
      description:
        "There is not enough precipitation data to assess upcoming rain.",
      tone: "neutral",
    });
  }

  // 2. Temperature outlook
  const apparentTemperature = toNumber(
    current.apparent_temperature ?? current.temperature_2m,
  );

  // Convert to Celsius for consistent comparison thresholds.
  const apparentTemperatureCelsius =
    apparentTemperature === null
      ? null
      : temperatureUnit === "fahrenheit"
        ? ((apparentTemperature - 32) * 5) / 9
        : apparentTemperature;

  const temperatureSymbol =
    weather?.units?.current?.apparent_temperature ||
    (temperatureUnit === "fahrenheit" ? "°F" : "°C");

  if (apparentTemperature !== null) {
    let title;
    let description;

    if (apparentTemperatureCelsius >= 36) {
      title = "Very hot conditions";
      description = `It feels like ${Math.round(
        apparentTemperature,
      )}${temperatureSymbol}. Stay hydrated and limit strenuous outdoor activity during the hottest hours.`;
    } else if (apparentTemperatureCelsius >= 30) {
      title = "A warm day ahead";
      description = `It feels like ${Math.round(
        apparentTemperature,
      )}${temperatureSymbol}. Keep cool and drink enough water.`;
    } else if (apparentTemperatureCelsius <= 10) {
      title = "Cold conditions";
      description = `It feels like ${Math.round(
        apparentTemperature,
      )}${temperatureSymbol}. Consider wearing warm clothing outdoors.`;
    } else if (apparentTemperatureCelsius <= 18) {
      title = "A cool day";
      description = `It feels like ${Math.round(
        apparentTemperature,
      )}${temperatureSymbol}. A light layer may be useful outdoors.`;
    } else {
      title = "Comfortable temperatures";
      description = `It currently feels like ${Math.round(
        apparentTemperature,
      )}${temperatureSymbol}, with relatively mild conditions.`;
    }

    insights.push({
      icon: "🌡️",
      category: "Temperature",
      title,
      description,
      tone: "orange",
    });
  }

  // 3. UV guidance
  const nextUV = upcomingHours.find((hour) => hour.uvIndex !== null)?.uvIndex;

  const uvIndex = nextUV ?? today?.uvIndexMax ?? null;
  const uvGuidance = getUVGuidance(uvIndex);

  insights.push({
    icon: "☀️",
    category: "UV guidance",
    title: uvGuidance.title,
    description: uvGuidance.description,
    tone: uvIndex === null ? "neutral" : uvIndex >= 6 ? "orange" : "green",
  });

  // 4. Outdoor activity guidance
  const windSpeed = toNumber(current.wind_speed_10m);

  // Convert wind speed to km/h for consistent comparisons.
  const windSpeedKmh =
    windSpeed === null
      ? null
      : windSpeedUnit === "mph"
        ? windSpeed * 1.609344
        : windSpeedUnit === "ms"
          ? windSpeed * 3.6
          : windSpeed;

  const isCurrentlyRainy = isRainyCode(current.weather_code);
  const isRainLikely = maximumRainChance >= 50;

  const concerns = [];

  if (isCurrentlyRainy || isRainLikely) {
    concerns.push("rain may affect outdoor plans");
  }

  if (uvIndex !== null && uvIndex >= 6) {
    concerns.push("UV levels are high");
  }

  if (apparentTemperatureCelsius !== null && apparentTemperatureCelsius >= 36) {
    concerns.push("temperatures feel very hot");
  }

  if (windSpeedKmh !== null && windSpeedKmh >= 30) {
    concerns.push("winds are quite strong");
  }

  insights.push({
    icon: "🧭",
    category: "Outdoor plans",
    title:
      concerns.length === 0
        ? "Conditions look favorable"
        : "Plan outdoor activities carefully",
    description:
      concerns.length === 0
        ? "No major weather concerns are indicated by the available current conditions and forecast."
        : concerns.join(", ") + ". Check conditions again before heading out.",
    tone: concerns.length === 0 ? "green" : "orange",
  });

  return insights;
}

function WeatherInsights({ weather, settings }) {
  const insights = buildInsights(weather, settings);

  if (!weather?.current) return null;

  const toneClasses = {
    blue: {
      card: "border-sky-300/15 bg-gradient-to-br from-[#34304b] to-[#292338]",
      icon: "border-sky-200/15 bg-sky-200/10 text-sky-100",
      dot: "bg-sky-200",
    },
    green: {
      card: "border-emerald-200/15 bg-gradient-to-br from-[#303b3b] to-[#292f39]",
      icon: "border-emerald-200/15 bg-emerald-200/10 text-emerald-100",
      dot: "bg-emerald-200",
    },
    orange: {
      card: "border-amber-200/15 bg-gradient-to-br from-[#443344] to-[#30293b]",
      icon: "border-amber-200/15 bg-amber-200/10 text-amber-100",
      dot: "bg-amber-200",
    },
    neutral: {
      card: "border-[#b9a8e2]/15 bg-gradient-to-br from-[#342d46] to-[#292338]",
      icon: "border-[#d9c9ef]/15 bg-[#b9a8e2]/10 text-[#e7dcf6]",
      dot: "bg-[#c9b9eb]",
    },
  };

  return (
    <section className="mt-8 sakura-fade-in">
      <div className="mb-5">
        <p className="text-sm font-medium tracking-wide text-[#e7a6c4]">
          A little guidance for your day
        </p>

        <h4 className="sakura-heading mt-1 text-xl font-semibold text-[#f8f2fb] sm:text-2xl">
          Weather Insights
        </h4>

        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[#b9b0c8]">
          Helpful summaries based on current conditions and the forecast.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        {insights.map((insight, index) => {
          const tone = toneClasses[insight.tone] || toneClasses.neutral;

          return (
            <article
              key={insight.category}
              style={{ animationDelay: `${index * 90}ms` }}
              className={`group rounded-2xl border p-5 shadow-[0_12px_35px_rgba(10,7,20,0.12)] transition duration-300 hover:-translate-y-1 hover:border-[#e7a6c4]/35 hover:shadow-[0_16px_40px_rgba(10,7,20,0.22)] ${tone.card} sakura-fade-in`}
            >
              <div className="flex items-start gap-4">
                <span
                  className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border text-2xl transition duration-300 group-hover:scale-105 ${tone.icon}`}
                  role="img"
                  aria-label={insight.category}
                >
                  {insight.icon}
                </span>

                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className={`h-1.5 w-1.5 rounded-full ${tone.dot}`} />
                    <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#c9bfd6]">
                      {insight.category}
                    </p>
                  </div>

                  <h5 className="mt-2 font-semibold leading-snug text-[#fff8fd]">
                    {insight.title}
                  </h5>

                  <p className="mt-2 text-sm leading-relaxed text-[#c8bfd2]">
                    {insight.description}
                  </p>
                </div>
              </div>
            </article>
          );
        })}
      </div>

      <p className="mt-4 text-xs leading-relaxed text-[#93899f]">
        Insights are generated from available weather data and simple forecast
        rules.
      </p>
    </section>
  );
}

export default WeatherInsights;
