function WeatherSettings({ settings, onSettingsChange }) {
  const selectClass =
    "mt-2 w-full rounded-xl border border-slate-700 bg-slate-950 px-4 py-3 text-sm text-white outline-none transition focus:border-sky-400";

  return (
    <section className="mt-8 rounded-3xl border border-slate-800 bg-slate-900/70 p-5 sm:p-6">
      <div className="mb-6">
        <p className="text-sm text-sky-400">Personal preferences</p>

        <h4 className="mt-1 text-xl font-semibold text-white">
          Weather Settings
        </h4>

        <p className="mt-2 text-sm text-slate-400">
          Choose the measurement units you prefer.
        </p>
      </div>

      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {/* Temperature */}
        <div>
          <label
            htmlFor="temperatureUnit"
            className="text-sm font-medium text-slate-300"
          >
            🌡️ Temperature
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
          <label
            htmlFor="windSpeedUnit"
            className="text-sm font-medium text-slate-300"
          >
            💨 Wind speed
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
          <label
            htmlFor="precipitationUnit"
            className="text-sm font-medium text-slate-300"
          >
            🌧️ Precipitation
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

      <p className="mt-5 text-xs text-slate-500">
        Your selected units will be used throughout the weather dashboard.
      </p>
    </section>
  );
}

export default WeatherSettings;
