function WeatherSettings({ settings, onSettingsChange }) {
  const selectClass =
    "mt-2.5 w-full rounded-xl border border-[#655773]/70 bg-[#211c30]/90 px-4 py-3 text-sm text-[#f8f2fb] shadow-inner shadow-black/10 outline-none transition duration-200 hover:border-[#a98bb8] focus:border-[#e7a6c4] focus:ring-2 focus:ring-[#e7a6c4]/15";

  const labelClass = "block text-sm font-medium text-[#ddd4ef]";

  return (
    <section className="relative mt-8 overflow-hidden rounded-[1.75rem] border border-[rgba(221,212,239,0.15)] bg-gradient-to-br from-[#30283f]/95 via-[#292338]/95 to-[#241e32]/95 p-5 shadow-[0_18px_55px_rgba(8,5,18,0.22)] backdrop-blur-xl sm:p-7">
      {/* Soft sakura glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-16 -top-20 h-48 w-48 rounded-full bg-[#d995bd]/[0.08] blur-3xl"
      />

      <div className="relative mb-6">
        <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#e7a6c4]">
          Personal preferences
        </p>

        <h4 className="sakura-heading mt-2 text-xl font-semibold text-[#f8f2fb] sm:text-2xl">
          Weather Settings
        </h4>

        <p className="mt-2 text-sm leading-relaxed text-[#b9b0c8]">
          Choose the measurement units you prefer.
        </p>
      </div>

      <div className="relative grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {/* Temperature */}
        <div>
          <label htmlFor="temperatureUnit" className={labelClass}>
            <span className="mr-2" aria-hidden="true">
              🌡️
            </span>
            Temperature
          </label>

          <select
            id="temperatureUnit"
            className={selectClass}
            value={settings.temperatureUnit}
            onChange={(event) =>
              onSettingsChange("temperatureUnit", event.target.value)
            }
          >
            <option value="celsius">Celsius (°C)</option>
            <option value="fahrenheit">Fahrenheit (°F)</option>
          </select>
        </div>

        {/* Wind speed */}
        <div>
          <label htmlFor="windSpeedUnit" className={labelClass}>
            <span className="mr-2" aria-hidden="true">
              💨
            </span>
            Wind speed
          </label>

          <select
            id="windSpeedUnit"
            className={selectClass}
            value={settings.windSpeedUnit}
            onChange={(event) =>
              onSettingsChange("windSpeedUnit", event.target.value)
            }
          >
            <option value="kmh">Kilometers/hour (km/h)</option>
            <option value="mph">Miles/hour (mph)</option>
            <option value="ms">Meters/second (m/s)</option>
          </select>
        </div>

        {/* Precipitation */}
        <div>
          <label htmlFor="precipitationUnit" className={labelClass}>
            <span className="mr-2" aria-hidden="true">
              🌧️
            </span>
            Precipitation
          </label>

          <select
            id="precipitationUnit"
            className={selectClass}
            value={settings.precipitationUnit}
            onChange={(event) =>
              onSettingsChange("precipitationUnit", event.target.value)
            }
          >
            <option value="mm">Millimeters (mm)</option>
            <option value="inch">Inches (in)</option>
          </select>
        </div>
      </div>

      <p className="relative mt-6 border-t border-[rgba(221,212,239,0.1)] pt-4 text-xs leading-relaxed text-[#a99fb8]">
        Your selected units will be used throughout the weather dashboard.
      </p>
    </section>
  );
}

export default WeatherSettings;
