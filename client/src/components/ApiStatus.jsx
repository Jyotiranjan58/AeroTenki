import { useEffect, useState } from "react";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

function ApiStatus() {
  const [status, setStatus] = useState({
    loading: true,
    success: false,
    message: "Checking backend connection...",
  });

  useEffect(() => {
    const controller = new AbortController();

    const checkBackend = async () => {
      try {
        const response = await fetch(`${API_BASE_URL}/health`, {
          signal: controller.signal,
        });

        const result = await response.json();

        if (!response.ok || !result.success) {
          throw new Error(result.message || "Backend request failed");
        }

        setStatus({
          loading: false,
          success: true,
          message: result.message,
          database: result.data.database,
        });
      } catch (error) {
        if (error.name === "AbortError") return;

        setStatus({
          loading: false,
          success: false,
          message: error.message || "Unable to connect to backend",
        });
      }
    };

    checkBackend();

    return () => controller.abort();
  }, []);

  const indicatorClass = status.loading
    ? "bg-sakura-lavender shadow-[0_0_12px_rgba(185,168,226,0.65)]"
    : status.success
      ? "bg-emerald-300 shadow-[0_0_12px_rgba(110,231,183,0.5)]"
      : "bg-rose-300 shadow-[0_0_12px_rgba(251,113,133,0.45)]";

  return (
    <section
      className="rounded-2xl border border-white/10 bg-gradient-to-br from-[#30283f]/95 to-[#241e32]/95 p-5 shadow-[0_16px_45px_rgba(12,8,22,0.2)] backdrop-blur-sm"
      aria-live="polite"
      aria-busy={status.loading}
    >
      <div className="flex items-center justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-sakura-pink">
            System connection
          </p>
          <h2 className="mt-1 font-display text-lg font-semibold text-sakura-text">
            AeroTenki services
          </h2>
        </div>

        <span
          className={`h-3 w-3 shrink-0 rounded-full ${indicatorClass} ${
            status.loading ? "animate-pulse" : ""
          }`}
          aria-hidden="true"
        />
      </div>

      <div className="mt-5 flex flex-wrap items-center gap-2">
        <span
          className={`rounded-full border px-3 py-1 text-xs font-semibold ${
            status.loading
              ? "border-sakura-lavender/30 bg-sakura-lavender/10 text-sakura-mist"
              : status.success
                ? "border-emerald-300/20 bg-emerald-300/10 text-emerald-200"
                : "border-rose-300/20 bg-rose-300/10 text-rose-200"
          }`}
        >
          {status.loading
            ? "Checking connection"
            : status.success
              ? "Backend connected"
              : "Connection unavailable"}
        </span>

        {status.success && (
          <span className="rounded-full border border-sakura-pink/20 bg-sakura-pink/10 px-3 py-1 text-xs font-medium text-sakura-mist">
            Database: {status.database || "Connected"}
          </span>
        )}
      </div>

      <p
        className={`mt-3 text-sm leading-relaxed ${
          status.success
            ? "text-sakura-muted"
            : status.loading
              ? "text-sakura-muted"
              : "text-rose-200"
        }`}
      >
        {status.message}
      </p>

      <div className="mt-5 h-px bg-gradient-to-r from-transparent via-sakura-lavender/25 to-transparent" />
      <p className="mt-3 text-center text-[11px] tracking-wide text-sakura-muted/70">
        Weather data connection status
      </p>
    </section>
  );
}

export default ApiStatus;
