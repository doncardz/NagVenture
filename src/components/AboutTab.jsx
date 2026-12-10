/* ==========================================================================
   NagVenture — About Tab (Story, Development Team & Saved Itineraries)
   ========================================================================== */
window.NV = window.NV || {};

window.NV.AboutTab = function AboutTab({
  places,
  savedItineraries,
  onDeleteItinerary,
  onOpenItinerary,
  onJumpExplore,
}) {
  const coDevelopers = [
    { name: "Jhanelle Bisco", role: "Co-Developer" },
    { name: "Sharen Kim Coronado", role: "Co-Developer" },
    { name: "Charl Vincent Valdez", role: "Co-Developer" },
    { name: "Mark Ahron Arbhizo", role: "Co-Developer" },
  ];

  // Quick category totals for the About overview strip
  const categoryStats = React.useMemo(() => {
    const count = (cat) => places.filter((p) => p.category === cat).length;
    return [
      { label: "Tourist Spots", value: count("Tourist Spot") },
      { label: "Coffee Shops", value: count("Coffee Shop") },
      { label: "Restaurants", value: count("Restaurant") },
      { label: "Resorts", value: count("Resort") },
    ];
  }, [places]);

  const resolveStopNames = (ids) => {
    if (!Array.isArray(ids) || ids.length === 0) return [];
    return ids
      .map((id) => places.find((p) => p.id === id)?.name)
      .filter(Boolean);
  };

  return (
    <section id="tab-about" className="tab-panel active px-3.5 sm:px-5 md:px-8 lg:px-12 py-5 sm:py-8 flex-col gap-5 sm:gap-7">
      {/* Top Row: Expanded About NagVenture + Who Built This */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-6 items-stretch">
        {/* Left: Expanded About Card */}
        <div className="lg:col-span-7 rounded-[22px] sm:rounded-[28px] bg-white border border-sage shadow-card p-4 sm:p-8 flex flex-col justify-between gap-4 sm:gap-5 transition-colors duration-500">
          <div className="flex flex-col items-start gap-3 sm:gap-4">
            <span className="px-3 py-0.5 sm:py-1 rounded-full bg-sage text-earth text-[10px] sm:text-[11px] font-bold">
              About NagVenture
            </span>
            <h1 className="font-serif text-2xl sm:text-3xl lg:text-4xl font-bold text-earth leading-tight">
              An Easy, Simple Way to Explore &amp; Plan Your Nagcarlan Trip.
            </h1>

            <p className="text-sm lg:text-[15px] text-earth/85 leading-relaxed">
              Tucked between the cool slopes of Mount Banahaw and Mount Cristobal, Nagcarlan's 52 barangays are home to Spanish-era heritage landmarks, spring-fed waterfalls, tranquil crater lakes, cozy upland coffee shops, homegrown eateries, and cold natural resorts. Because these destinations are spread across lowland and upland routes, first-time visitors and weekend travelers often struggle to decide where to go first or what each place actually offers.
            </p>

            <p className="text-sm lg:text-[15px] text-earth/85 leading-relaxed">
              <strong>NagVenture</strong> was built to offer an <strong>easy and simple planning system</strong> paired directly with the places themselves—so you can browse real photo galleries, read honest <em>What to Expect</em> traveler tips, check the best time and best month to visit, and discover curated <strong>Top 3 local recommendations</strong> per category before you even leave home.
            </p>

            <p className="text-sm lg:text-[15px] text-earth/85 leading-relaxed">
              Whether you're heading out for an early sunrise ride to Landing Point, a heritage walk at the 1845 Underground Cemetery, a refreshing family swim in our cold mountain springs, or an afternoon-to-night café hop, simply pick your stops, enter where you're coming from, and NagVenture automatically arranges your schedule starting from the nearest stop along your way (<em>"pinakamalapit na madadaanan"</em>).
            </p>

            {/* 3 Simple Pillars */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 w-full pt-1">
              <div className="rounded-2xl bg-cream border border-sage p-4 flex flex-col gap-1.5">
                <span className="text-[11px] font-extrabold uppercase tracking-wider text-moss">01 · View Places</span>
                <h3 className="font-serif text-sm font-bold text-earth">Honest Previews</h3>
                <p className="text-xs text-earth/75 leading-relaxed">
                  Real photos, mini galleries, scenic highlights, and best hours for every spot.
                </p>
              </div>
              <div className="rounded-2xl bg-cream border border-sage p-4 flex flex-col gap-1.5">
                <span className="text-[11px] font-extrabold uppercase tracking-wider text-moss">02 · Local Recos</span>
                <h3 className="font-serif text-sm font-bold text-earth">Curated Top Picks</h3>
                <p className="text-xs text-earth/75 leading-relaxed">
                  Handpicked Top 3 rankings across Tourist Spots, Coffee Shops, Restos, and Resorts.
                </p>
              </div>
              <div className="rounded-2xl bg-cream border border-sage p-4 flex flex-col gap-1.5">
                <span className="text-[11px] font-extrabold uppercase tracking-wider text-moss">03 · Easy Planning</span>
                <h3 className="font-serif text-sm font-bold text-earth">Simple Itinerary</h3>
                <p className="text-xs text-earth/75 leading-relaxed">
                  Origin-based nearest-stop schedules you can save, share, or print in seconds.
                </p>
              </div>
            </div>
          </div>

          {/* Bottom Directory Summary & Quick Actions */}
          <div className="pt-4 border-t border-sage/60 flex flex-wrap items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-2">
              {categoryStats.map((stat) => (
                <span
                  key={stat.label}
                  className="px-3 py-1 rounded-full bg-cream border border-sage text-[11px] font-semibold text-earth"
                >
                  <strong className="text-moss">{stat.value}</strong> {stat.label}
                </span>
              ))}
            </div>

            <div className="flex items-center gap-2.5">
              {onJumpExplore && (
                <button
                  type="button"
                  onClick={onJumpExplore}
                  className="px-4 py-2 rounded-full bg-cream border border-sage text-earth text-xs font-bold hover:border-moss transition"
                >
                  Browse Explore
                </button>
              )}
              <button
                type="button"
                onClick={onOpenItinerary}
                className="px-4 py-2 rounded-full bg-moss text-white text-xs font-bold shadow hover:brightness-95 transition"
              >
                Create Itinerary →
              </button>
            </div>
          </div>
        </div>

        {/* Right: Who Built This (Team Card) */}
        <div className="lg:col-span-5 rounded-[28px] bg-earth text-cream border border-sage shadow-sheet p-6 sm:p-8 flex flex-col justify-between gap-5">
          <div className="flex flex-col items-start gap-4">
            <span className="px-3.5 py-1 rounded-full bg-sage text-earth text-[11px] font-bold">
              2nd Year BSIT · STI College San Pablo
            </span>
            <h2 className="font-serif text-3xl font-bold text-cream leading-tight">
              Who Built This
            </h2>

            <p className="text-sm text-cream/90 leading-relaxed">
              NagVenture is proudly crafted by <strong className="text-cream">2nd-year BSIT students from STI College San Pablo</strong>—a team of <strong className="text-cream">pure Nagcarlangins together with one teammate from Dolores</strong>.
            </p>
            <p className="text-xs sm:text-[13px] text-sage leading-relaxed">
              Rooted in our love for our hometown, we built an easy and simple planning system where tourists and locals alike can explore each destination up close, check real details and recommendations, and build a hassle-free Nagcarlan trip.
            </p>

            {/* Lead Developer Highlight */}
            <div className="w-full pt-1 flex flex-col gap-3">
              <div className="rounded-2xl bg-cream/10 border border-sage/60 p-4 flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <div className="text-[10.5px] font-bold uppercase tracking-wider text-sage">
                    Lead Developer
                  </div>
                  <div className="font-serif text-lg font-bold text-cream truncate mt-0.5">
                    John Carlo Ventocilla
                  </div>
                </div>
                <span className="px-3 py-1 rounded-full bg-moss text-white text-[10.5px] font-bold shrink-0">
                  Lead Dev
                </span>
              </div>

              {/* Co-Developers Grid */}
              <div>
                <div className="text-[10.5px] font-bold uppercase tracking-wider text-sage mb-2 px-1">
                  Co-Developers
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {coDevelopers.map((member) => (
                    <div
                      key={member.name}
                      className="rounded-2xl bg-cream/5 border border-sage/60 px-3.5 py-2.5 flex flex-col"
                    >
                      <span className="text-xs font-bold text-cream leading-snug">
                        {member.name}
                      </span>
                      <span className="text-[10.5px] text-sage mt-0.5">
                        {member.role}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          <div className="pt-3.5 border-t border-sage/60 flex items-center justify-between gap-3 text-[11.5px] text-sage">
            <span>Nagcarlan &amp; Dolores Pride</span>
            <span className="font-serif italic text-cream font-semibold">Parine Na!</span>
          </div>
        </div>
      </div>

      {/* Bottom Row: Saved Itineraries */}
      <div className="rounded-[28px] bg-white border border-sage shadow-card p-6 sm:p-8 flex flex-col gap-5 transition-colors duration-500">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2.5">
              <h2 className="font-serif text-2xl font-bold text-earth">
                Saved Itineraries
              </h2>
              <span className="px-2.5 py-0.5 rounded-full bg-sage text-earth text-xs font-bold">
                {savedItineraries.length}
              </span>
            </div>
            <p className="text-xs sm:text-sm text-earth/75 mt-1">
              Your saved custom Nagcarlan trip schedules—reopen them anytime inside the planner.
            </p>
          </div>

          <button
            type="button"
            onClick={onOpenItinerary}
            className="px-5 py-2.5 rounded-full bg-moss text-white text-xs font-bold shadow hover:brightness-95 active:scale-95 transition"
          >
            + Create New Itinerary
          </button>
        </div>

        {savedItineraries.length === 0 ? (
          <div className="rounded-2xl bg-cream border border-sage p-7 sm:p-9 text-center flex flex-col items-center gap-3">
            <div className="font-serif text-lg font-bold text-earth">
              No saved itineraries yet
            </div>
            <p className="text-xs sm:text-sm text-earth/75 max-w-md leading-relaxed">
              Add your favorite spots from Explore, click <strong>Create Itinerary</strong> to build your route, and save it so you can return to it here anytime.
            </p>
            <button
              type="button"
              onClick={onOpenItinerary}
              className="mt-1 px-5 py-2.5 rounded-full bg-earth text-cream text-xs font-bold hover:brightness-110 transition"
            >
              Open Trip Planner →
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {savedItineraries.map((t) => {
              const stopNames = resolveStopNames(t.selectedIds);
              const stopCount = t.stopsCount || (t.selectedIds ? t.selectedIds.length : 0);
              const dayCount = t.days || 1;
              return (
                <div
                  key={t.id}
                  className="rounded-2xl bg-cream border border-sage p-4 sm:p-5 text-xs flex flex-col justify-between gap-3.5 transition-colors duration-300"
                >
                  <div className="flex flex-col gap-2">
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="font-serif text-base font-bold text-earth leading-snug">
                        {t.tripName}
                      </h3>
                      <span className="px-2.5 py-0.5 rounded-full bg-sage text-earth text-[10.5px] font-bold shrink-0">
                        {dayCount} {dayCount === 1 ? "Day" : "Days"}
                      </span>
                    </div>

                    <div className="text-earth/80 font-medium">
                      From <strong>{t.originInput || "San Pablo City"}</strong> · {stopCount} {stopCount === 1 ? "stop" : "stops"}
                      {t.totalDistanceKm ? ` · ${t.totalDistanceKm} km` : ""}
                    </div>

                    {stopNames.length > 0 && (
                      <div className="flex flex-wrap gap-1.5 pt-1">
                        {stopNames.slice(0, 3).map((sname) => (
                          <span
                            key={sname}
                            className="px-2.5 py-0.5 rounded-full bg-white border border-sage text-[10.5px] font-semibold text-earth/85 truncate max-w-[175px]"
                          >
                            {sname}
                          </span>
                        ))}
                        {stopNames.length > 3 && (
                          <span className="px-2.5 py-0.5 rounded-full bg-sage/65 text-[10.5px] font-bold text-earth">
                            +{stopNames.length - 3} more
                          </span>
                        )}
                      </div>
                    )}
                  </div>

                  <div className="flex items-center justify-between pt-3 border-t border-sage/60">
                    <button
                      type="button"
                      onClick={onOpenItinerary}
                      className="text-moss font-bold hover:underline"
                    >
                      View in Planner →
                    </button>
                    {onDeleteItinerary && (
                      <button
                        type="button"
                        onClick={() => onDeleteItinerary(t.id)}
                        className="text-earth/70 hover:text-earth font-bold hover:underline"
                      >
                        Delete
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
};
