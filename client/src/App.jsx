import ApiStatus from "./components/ApiStatus";

function App() {
  return (
    <div className="min-h-screen bg-slate-950 text-white">
      <nav className="flex items-center justify-between px-8 py-6">
        <h1 className="text-3xl font-bold text-sky-400">AeroTenki</h1>

        <span className="text-slate-400">Weather Around The World</span>
      </nav>

      <main className="flex flex-col items-center justify-center px-4 py-32">
        <h2 className="text-5xl font-bold text-center">
          Discover Weather,
          <span className="block text-sky-400 mt-3">Wherever You Are.</span>
        </h2>

        <p className="mt-6 text-slate-400 text-center">
          Explore current weather and forecasts from anywhere in the world.
        </p>

        <input
          type="text"
          placeholder="Search a city..."
          className="mt-10 w-full max-w-lg rounded-xl
          bg-slate-800 border border-slate-700
          px-6 py-4 outline-none
          focus:border-sky-400"
        />
      </main>
      <ApiStatus />
    </div>
  );
}

export default App;
