/* ==========================================================================
   NagVenture — About Tab & Backend-Ready Place Management
   ========================================================================== */
window.NV = window.NV || {};

window.NV.AboutTab = function AboutTab({
  places,
  savedItineraries,
  onAddPlace,
  onDeletePlace,
}) {
  const { CategoryIcon } = window.NV;
  const [category, setCategory] = React.useState("Tourist Spot");
  const [name, setName] = React.useState("");
  const [barangay, setBarangay] = React.useState("Brgy. Bunga");
  const [highlightValue, setHighlightValue] = React.useState("");
  const [expectation, setExpectation] = React.useState("");
  const [bestTime, setBestTime] = React.useState("");
  const [bestMonth, setBestMonth] = React.useState("");

  const highlightLabelMap = {
    "Tourist Spot": "Historical / Scenic Highlight",
    "Coffee Shop":  "Signature Drink",
    "Restaurant":   "Must-Try Dish",
    "Resort":       "Main Feature",
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!name.trim()) return;
    const defaultTime = category === "Coffee Shop" ? "3:00 PM – 10:00 PM" : "8:00 AM – 4:00 PM";
    await onAddPlace({
      category,
      name: name.trim(),
      barangay: barangay.trim() || "Poblacion",
      highlightLabel: highlightLabelMap[category] || "Highlight",
      highlightValue: highlightValue.trim() || "Local Nagcarlan Favorite",
      expectation: expectation.trim() || "Expect warm Nagcarlan hospitality and scenic views.",
      bestTime: bestTime.trim() || defaultTime,
      bestMonth: bestMonth.trim() || "Nov – May",
    });
    setName("");
    setHighlightValue("");
    setExpectation("");
    setBestTime("");
    setBestMonth("");
  };

  return (
    <section id="tab-about" className="tab-panel active px-5 md:px-8 lg:px-12 py-8 flex-col gap-7">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 rounded-[28px] bg-white border border-sage shadow-card p-6 sm:p-8 flex flex-col items-start gap-4 transition-colors duration-500">
          <span className="px-3.5 py-1 rounded-full bg-sage text-earth text-[11px] font-bold">About NagVenture</span>
          <h1 className="font-serif text-3xl lg:text-4xl font-bold text-earth leading-tight">
            Built to Help Tourists Explore Nagcarlan Without Hassle.
          </h1>
          <p className="text-sm lg:text-[15px] text-earth/85 leading-relaxed">
            Because Nagcarlan's waterfalls, historic Spanish-era landmarks, local coffee shops, restaurants, and natural spring resorts are spread across 52 barangays, first-time visitors often struggle to figure out where to go first.
          </p>
          <p className="text-sm lg:text-[15px] text-earth/85 leading-relaxed">
            <strong>NagVenture</strong> solves this by letting tourists browse by category, preview photo galleries and curated highlights, add stops to their custom trip plan, and generate a structured <strong>custom itinerary</strong> ordered from the nearest stop along the way (<em>"pinakamalapit na madadaanan"</em>).
          </p>
        </div>

        <div className="lg:col-span-5 rounded-[28px] bg-earth text-cream border border-sage shadow-sheet p-6 sm:p-8 flex flex-col items-start gap-3.5">
          <span className="px-3.5 py-1 rounded-full bg-sage text-earth text-[11px] font-bold">Nagcarlan Travel Companion</span>
          <h2 className="font-serif text-3xl font-bold text-cream">Who Built This</h2>
          <p className="text-sm text-sage leading-relaxed">
            Created by <strong className="text-cream">Carlo Ventocilla</strong> to showcase the natural beauty, rich heritage, and local hangouts of Nagcarlan, Laguna—making every trip simpler to plan and easier to enjoy.
          </p>
          <ul className="mt-1 space-y-2 text-xs text-cream/90">
            <li>• <strong>Curated Local Directory:</strong> Tourist landmarks, 10 local coffee shops, 3 restaurants, and 9 natural spring resorts.</li>
            <li>• <strong>Best Time &amp; Season Guides:</strong> Clear recommended visit hours, best months to go, photo galleries, and what awaits at every stop.</li>
            <li>• <strong>Smart Nearest-Stop Order:</strong> Arranges your chosen stops starting with the closest destination along your route.</li>
            <li>• <strong>Made for Every Traveler:</strong> Ideal for sunset rides, afternoon-to-night café hopping, or family heritage tours in Nagcarlan.</li>
          </ul>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <form onSubmit={handleSubmit} className="lg:col-span-5 rounded-[28px] bg-white border border-sage shadow-card p-6 sm:p-7 flex flex-col gap-3.5 transition-colors duration-500">
          <h3 className="font-serif text-xl font-bold text-earth">Add New Place</h3>
          <div className="grid grid-cols-2 gap-3">
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-cream border border-sage text-xs text-earth focus:outline-none focus:border-moss"
            >
              <option value="Tourist Spot">Tourist Spot</option>
              <option value="Coffee Shop">Coffee Shop</option>
              <option value="Restaurant">Restaurant</option>
              <option value="Resort">Resort</option>
            </select>
            <input
              type="text"
              value={barangay}
              onChange={(e) => setBarangay(e.target.value)}
              placeholder="Barangay"
              required
              className="w-full px-3.5 py-2.5 rounded-xl bg-cream border border-sage text-xs text-earth focus:outline-none focus:border-moss"
            />
          </div>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Place Name (e.g. Mt. Nagcarlan View Deck)"
            required
            className="w-full px-3.5 py-2.5 rounded-xl bg-cream border border-sage text-xs text-earth focus:outline-none focus:border-moss"
          />
          <input
            type="text"
            value={highlightValue}
            onChange={(e) => setHighlightValue(e.target.value)}
            placeholder={`${highlightLabelMap[category]} (e.g. Signature item or view)`}
            className="w-full px-3.5 py-2.5 rounded-xl bg-cream border border-sage text-xs text-earth focus:outline-none focus:border-moss"
          />
          <input
            type="text"
            value={expectation}
            onChange={(e) => setExpectation(e.target.value)}
            placeholder="What visitors can expect here..."
            className="w-full px-3.5 py-2.5 rounded-xl bg-cream border border-sage text-xs text-earth focus:outline-none focus:border-moss"
          />
          <div className="grid grid-cols-2 gap-3">
            <input
              type="text"
              value={bestTime}
              onChange={(e) => setBestTime(e.target.value)}
              placeholder={category === "Coffee Shop" ? "Best Time (e.g. 4:00 PM – 10:00 PM)" : "Best Time (e.g. 8:00 AM – 4:00 PM)"}
              className="w-full px-3.5 py-2.5 rounded-xl bg-cream border border-sage text-xs text-earth focus:outline-none focus:border-moss"
            />
            <input
              type="text"
              value={bestMonth}
              onChange={(e) => setBestMonth(e.target.value)}
              placeholder="Best Month (e.g. Dec – May)"
              className="w-full px-3.5 py-2.5 rounded-xl bg-cream border border-sage text-xs text-earth focus:outline-none focus:border-moss"
            />
          </div>
          <button type="submit" className="w-full py-3 rounded-full bg-moss text-white text-sm font-bold shadow hover:brightness-95 transition">
            + Save Place
          </button>
        </form>

        <div className="lg:col-span-7 rounded-[28px] bg-white border border-sage shadow-card p-6 sm:p-7 flex flex-col gap-5 transition-colors duration-500">
          <h3 className="font-serif text-xl font-bold text-earth">
            Saved Itineraries ({savedItineraries.length}) &amp; Places ({places.length})
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {savedItineraries.length === 0 ? (
              <p className="text-xs text-earth/70 col-span-full">
                No saved itineraries yet—click "Create Itinerary" to save your custom trip.
              </p>
            ) : (
              savedItineraries.map((t) => (
                <div key={t.id} className="rounded-2xl bg-cream border border-sage p-3.5 text-xs">
                  <div className="font-bold text-earth">{t.tripName}</div>
                  <div className="text-earth/75 mt-1">
                    {t.travelerName} · {t.days || 1} {(t.days || 1) === 1 ? "Day" : "Days"} · {t.stopsCount} stops
                  </div>
                </div>
              ))
            )}
          </div>

          <div className="divide-y divide-sage/80 max-h-[300px] overflow-y-auto pr-1">
            {places.map((d) => (
              <div key={d.id} className="py-2.5 flex items-center justify-between gap-3 text-xs">
                <span className="inline-flex items-center gap-2 min-w-0">
                  <span className="text-moss shrink-0"><CategoryIcon category={d.category} /></span>
                  <span className="truncate">
                    <strong className="text-earth">{d.name}</strong>{" "}
                    <span className="text-earth/70">({d.category} · {d.barangay})</span>
                  </span>
                </span>
                <button
                  type="button"
                  onClick={() => onDeletePlace(d.id)}
                  className="text-earth/75 hover:text-earth font-bold hover:underline shrink-0"
                >
                  Delete
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};
