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

  if (status.loading) {
    return <p>Checking AeroTenki backend...</p>;
  }

  return (
    <div className="mt-6 rounded-xl border p-4">
      <h2 className="text-lg font-semibold">Backend Connection</h2>

      <p className={status.success ? "text-green-600" : "text-red-600"}>
        {status.success ? "Connected" : "Connection failed"}
      </p>

      <p className="text-sm text-gray-600">{status.message}</p>

      {status.success && (
        <p className="text-sm text-green-600">Database: {status.database}</p>
      )}
    </div>
  );
}

export default ApiStatus;
