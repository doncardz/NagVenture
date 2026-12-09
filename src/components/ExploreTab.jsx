/* ==========================================================================
   NagVenture — Explore Tab (Lanzones Filter Bar, Category Highlights, Trip Plan + Mobile Sheet)
   ========================================================================== */
window.NV = window.NV || {};

window.NV.ExploreTab = function ExploreTab({
  places,
  categoryFilter,
  setCategoryFilter,
  searchQuery,
  setSearchQuery,
  tripPlan,
  onTogglePlan,
  onToggleCheck,
  onClearPlan,
  onOpenDetail,
  onOpenItinerary,
  fallbackImg,
}) {
  const { CategoryIcon, LanzonesGarlands } = window.NV;
  const filterShellRef = React.useRef(null);
  const gridRef = React.useRef(null);
  const [mobileSheetOpen, setMobileSheetOpen] = React.useState(false);

  // Trigger Lanzones "Balot / Wrap" animation on mount + gentle scroll sway
  React.useEffect(() => {
    const shell = filterShellRef.current;
    if (shell) {
      shell.classList.remove("is-wrapping");
      void shell.offsetWidth;
      shell.classList.add("is-wrapping");
    }

    const onScroll = () => {
      if (!shell) return;
      const y = window.scrollY;
      shell.classList.toggle("is-scrolled", y > 40);
      shell.style.setProperty("--lanzones-sway", `${(Math.sin(y / 95) * 3.8).toFixed(2)}deg`);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const categories = [
    { key: "Tourist Spot", label: "Tourist Spot" },
    { key: "Coffee Shop",  label: "Coffee Shop" },
    { key: "Restaurant",   label: "Restaurant" },
    { key: "Resort",       label: "Resort" },
    { key: "All",          label: "All Places" },
  ];

  const categoryCounts = React.useMemo(() => {
    const map = { All: places.length };
    places.forEach((p) => { map[p.category] = (map[p.category] || 0) + 1; });
    return map;
  }, [places]);

  const filteredPlaces = React.useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return places.filter((p) => {
      const matchCat = categoryFilter === "All" || p.category === categoryFilter;
      const matchQ =
        !q ||
        p.name.toLowerCase().includes(q) ||
        p.barangay.toLowerCase().includes(q) ||
        p.routeZone.toLowerCase().includes(q) ||
        p.expectation.toLowerCase().includes(q) ||
        p.highlightValue.toLowerCase().includes(q);
      return matchCat && matchQ;
    });
  }, [places, categoryFilter, searchQuery]);

  // Smooth scroll reveal animation for cards
  React.useEffect(() => {
    const grid = gridRef.current;
    if (!grid) return;
    const cards = grid.querySelectorAll(".explore-place-card");
    const obs = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) entry.target.classList.add("is-revealed");
        });
      },
      { threshold: 0.06, rootMargin: "0px 0px -24px 0px" }
    );
    cards.forEach((c) => obs.observe(c));
    return () => obs.disconnect();
  }, [filteredPlaces]);

  const inPlanSet = React.useMemo(() => new Set(tripPlan.map((it) => it.destId)), [tripPlan]);
  const selectedItems = React.useMemo(() => tripPlan.filter((it) => it.selected), [tripPlan]);

  const planSummary = React.useMemo(() => {
    let hasTBA = false;
    let total = 0;
    selectedItems.forEach((it) => {
      const p = places.find((x) => x.id === it.destId);
      if (!p) return;
      if (p.fee === "TBA") hasTBA = true;
      else total += p.unitPrice || 0;
    });
    if (selectedItems.length === 0) return "0 stops selected";
    if (total === 0 && hasTBA) return `${selectedItems.length} ${selectedItems.length === 1 ? "stop" : "stops"} selected · Entrance TBA`;
    if (hasTBA) return `${selectedItems.length} ${selectedItems.length === 1 ? "stop" : "stops"} selected · Est. ₱${total} + TBA`;
    return `${selectedItems.length} ${selectedItems.length === 1 ? "stop" : "stops"} selected · Est. ₱${total}`;
  }, [selectedItems, places]);

  return (
    <React.Fragment>
      <section id="tab-explore" className="tab-panel active px-5 md:px-8 lg:px-12 py-8 flex-col gap-7">
        {/* Explore Header */}
        <div className="explore-stagger-1 flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <span className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-sage/85 text-earth text-[11px] font-bold">
              <CategoryIcon category="Tourist Spot" />
              Discover Nagcarlan · 52 Barangays
            </span>
            <h1 className="font-serif text-3xl lg:text-4xl font-bold text-earth mt-2 leading-tight">
              Explore Places to Visit
            </h1>
            <p className="text-sm text-earth/80 mt-1">
              Browse Nagcarlan tourist spots, 9 local coffee shops, 3 restaurants, and 9 resorts—tap any card to explore its highlight &amp; Mini Gallery.
            </p>
          </div>

          <div className="inline-flex items-center gap-2 self-start md:self-auto px-4 py-2 rounded-full bg-white/75 backdrop-blur-md border border-sage text-xs font-semibold text-earth shadow-card">
            <span className="w-2 h-2 rounded-full bg-moss" />
            <span>
              Showing {filteredPlaces.length}{" "}
              {categoryFilter === "All" ? "Places" : `${categoryFilter}${filteredPlaces.length === 1 ? "" : "s"}`}
            </span>
          </div>
        </div>

        {/* Sticky Frosted Filter Bar Wrapped with Small Nagcarlan Lanzones */}
        <div ref={filterShellRef} id="exploreFilterShell" className="lanzones-filter-shell sticky top-[76px] z-30">
          <LanzonesGarlands />

          <div className="lanzones-filter-inner relative z-[2] rounded-[24px] sm:rounded-[26px] bg-white/82 backdrop-blur-xl border border-sage/95 shadow-[0_12px_32px_rgba(101,77,62,0.11)] px-4 sm:px-6 py-3.5 sm:py-4 flex flex-col md:flex-row md:flex-wrap md:items-center justify-between gap-3 sm:gap-4 transition-colors duration-500">
            <div id="categoryFilterBar" className="flex items-center flex-nowrap overflow-x-auto no-scrollbar md:flex-wrap md:overflow-visible gap-2 pb-0.5 md:pb-0 -mx-1 px-1">
              {categories.map((cat) => {
                const active = categoryFilter === cat.key;
                return (
                  <button
                    key={cat.key}
                    type="button"
                    onClick={() => setCategoryFilter(cat.key)}
                    className={`filter-pill shrink-0 inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs font-bold border border-sage transition-all duration-200 ${active ? "active" : ""}`}
                  >
                    <CategoryIcon category={cat.key} />
                    <span>{cat.label}</span>
                    <span className={`text-[10px] px-1.5 py-0.5 rounded-full ${active ? "bg-white/25 text-white" : "bg-earth/10 text-earth/75"}`}>
                      {categoryCounts[cat.key] || 0}
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="flex items-center gap-2.5 bg-cream/90 border border-sage rounded-full px-4 py-2.5 w-full sm:w-[300px] focus-within:border-moss focus-within:bg-white transition">
              <svg className="w-4 h-4 text-earth/70 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
                <circle cx="11" cy="11" r="7" />
                <path d="M20 20L16.5 16.5" strokeLinecap="round" />
              </svg>
              <input
                type="text"
                id="searchInput"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search place, drink, dish, or barangay..."
                className="w-full bg-transparent text-xs text-earth placeholder:text-earth/55 focus:outline-none"
              />
            </div>
          </div>
        </div>

        {/* Split Workspace: Destination Cards Grid + Sticky My Trip Plan */}
        <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_360px] gap-7 items-start pb-24 lg:pb-0">
          <div ref={gridRef} id="placesGrid" className="grid grid-cols-1 md:grid-cols-2 2xl:grid-cols-3 gap-6 sm:gap-7">
            {filteredPlaces.length === 0 ? (
              <div className="col-span-full rounded-3xl bg-white/85 backdrop-blur-md border border-sage p-10 text-center shadow-card">
                <h3 className="font-serif text-xl font-bold text-earth">No matching Nagcarlan places</h3>
                <p className="text-sm text-earth/75 mt-1.5">Try another category filter or clear your search.</p>
              </div>
            ) : (
              filteredPlaces.map((p, idx) => {
                const inPlan = inPlanSet.has(p.id);
                const delayMs = Math.min((idx % 6) * 65, 325);
                const photoCount = Array.isArray(p.gallery) ? p.gallery.length : 1;
                return (
                  <article
                    key={p.id}
                    onClick={() => onOpenDetail(p)}
                    style={{ "--card-delay": `${delayMs}ms` }}
                    className="explore-place-card group rounded-[26px] bg-white/95 backdrop-blur-sm border border-sage shadow-card overflow-hidden flex flex-col cursor-pointer"
                  >
                    {/* Card Hero Photo */}
                    <div className="relative h-[220px] overflow-hidden bg-earth">
                      <img
                        src={p.image}
                        alt={p.name}
                        loading="lazy"
                        style={{ objectPosition: p.photoPos || "center center" }}
                        onError={(e) => { e.currentTarget.onerror = null; e.currentTarget.src = fallbackImg; }}
                        className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700 ease-out"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-earth/75 via-earth/10 to-earth/25 pointer-events-none" />

                      {/* Frosted Category Identity Pill + Fee Pill (NO Ratings!) */}
                      <span className="absolute top-3.5 left-3.5 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/88 backdrop-blur-md text-earth border border-sage/80 text-[11px] font-bold shadow">
                        <CategoryIcon category={p.category} />
                        <span>{p.category}</span>
                      </span>
                      <span className="absolute top-3.5 right-3.5 px-3 py-1.5 rounded-full bg-earth/78 backdrop-blur-md text-cream border border-sage/55 text-[11px] font-bold shadow">
                        {p.fee === "TBA" ? "Entrance: TBA" : p.feeNote ? `${p.fee} · Env. Fee` : p.fee}
                      </span>

                      {/* Bottom Frosted Location & Route Zone Strip */}
                      <div className="absolute bottom-3 inset-x-3.5 px-3.5 py-2 rounded-2xl bg-earth/55 backdrop-blur-md border border-cream/25 flex items-center justify-between gap-2 text-[11px] text-cream">
                        <span className="font-semibold truncate">{p.barangay}</span>
                        <span className="text-cream/85 shrink-0">{p.routeZone}</span>
                      </div>
                    </div>

                    {/* Card Body with Category-Specific Highlight & Expectations */}
                    <div className="p-5 flex flex-col justify-between gap-3.5 flex-1">
                      <div className="flex flex-col gap-2.5">
                        <h3 className="font-serif text-[22px] font-bold text-earth leading-snug group-hover:text-moss transition-colors">
                          {p.name}
                        </h3>

                        {/* Category-Specific Highlight */}
                        <div className="px-3.5 py-2.5 rounded-2xl bg-moss/10 border border-moss/35">
                          <div className="text-[10px] font-bold uppercase tracking-wider text-moss">
                            {p.highlightLabel}
                          </div>
                          <div className="text-xs font-bold text-earth mt-0.5 line-clamp-1">
                            {p.highlightValue}
                          </div>
                        </div>

                        {/* Visitor Expectations Callout */}
                        <div className="p-3 rounded-2xl bg-cream/85 border border-sage/90">
                          <div className="text-[10px] font-bold uppercase tracking-wider text-earth/75 mb-0.5">What to expect:</div>
                          <p className="text-xs text-earth/90 leading-relaxed line-clamp-2">{p.expectation}</p>
                        </div>
                      </div>

                      <div className="flex items-center justify-between gap-3 pt-2 border-t border-sage/60">
                        <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-earth/70 group-hover:text-earth transition">
                          <span>Gallery ({photoCount})</span>
                          <span className="group-hover:translate-x-1 transition-transform">→</span>
                        </span>

                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            onTogglePlan(p.id);
                          }}
                          className={
                            inPlan
                              ? "px-4 py-2 rounded-full bg-sage text-earth text-xs font-bold hover:brightness-95 active:scale-95 transition"
                              : "px-4 py-2 rounded-full bg-moss text-white text-xs font-bold shadow hover:brightness-95 active:scale-95 transition"
                          }
                        >
                          {inPlan ? "✓ In Plan" : "+ Add to Plan"}
                        </button>
                      </div>
                    </div>
                  </article>
                );
              })
            )}
          </div>

          {/* Mobile Backdrop for Trip Plan Sheet */}
          {mobileSheetOpen && (
            <div
              onClick={() => setMobileSheetOpen(false)}
              className="fixed inset-0 z-40 bg-earth/60 backdrop-blur-sm lg:hidden"
            />
          )}

          {/* Sticky "My Trip Plan" Sidebar (Desktop) / Slide-Up Bottom Sheet (Mobile) — NO Visitor Count */}
          <aside
            id="tripPlanAside"
            className={`trip-plan-aside explore-stagger-2 lg:sticky lg:top-[176px] rounded-t-[30px] lg:rounded-[28px] bg-earth/95 backdrop-blur-xl text-cream border border-sage/90 p-6 shadow-sheet flex flex-col gap-5 ${mobileSheetOpen ? "is-sheet-open" : ""}`}
          >
            <div className="lg:hidden flex justify-center -mt-2 mb-1" aria-hidden="true">
              <span className="w-10 h-1 rounded-full bg-sage/60" />
            </div>

            <div className="flex items-start justify-between gap-3">
              <div>
                <span className="text-[10px] font-bold uppercase tracking-widest text-sage">Custom Itinerary Bag</span>
                <h2 className="font-serif text-2xl font-bold text-cream mt-0.5">My Trip Plan</h2>
                <p className="text-xs text-sage mt-1">{planSummary}</p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={onClearPlan}
                  disabled={tripPlan.length === 0}
                  className="px-3.5 py-1.5 rounded-full bg-sage text-earth text-xs font-bold hover:bg-cream disabled:opacity-45 disabled:cursor-not-allowed transition"
                >
                  Clear Plan
                </button>
                <button
                  type="button"
                  onClick={() => setMobileSheetOpen(false)}
                  aria-label="Close Trip Plan sheet"
                  className="lg:hidden w-8 h-8 rounded-full bg-cream/15 border border-sage/60 text-cream text-xs font-bold flex items-center justify-center"
                >
                  ✕
                </button>
              </div>
            </div>

            <div className="flex flex-col gap-2.5 max-h-[45vh] lg:max-h-[420px] overflow-y-auto pr-1">
              {tripPlan.length === 0 ? (
                <div className="text-xs text-cream/85 text-center px-4 py-6 rounded-2xl bg-cream/10 border border-sage/40">
                  Tap "+ Add to Plan" on any place to start building your Nagcarlan trip!
                </div>
              ) : (
                tripPlan.map((it) => {
                  const dest = places.find((p) => p.id === it.destId);
                  if (!dest) return null;
                  return (
                    <div
                      key={dest.id}
                      className={`rounded-2xl bg-cream/12 backdrop-blur-sm border border-sage/45 p-3.5 flex flex-col gap-2 transition ${it.selected ? "" : "opacity-50"}`}
                    >
                      <div className="flex items-start justify-between gap-2.5">
                        <div className="flex items-start gap-2.5">
                          <input
                            type="checkbox"
                            checked={it.selected}
                            onChange={(e) => onToggleCheck(dest.id, e.target.checked)}
                            className="mt-1 accent-moss cursor-pointer"
                          />
                          <div>
                            <div className="text-[13px] font-bold text-cream leading-snug">{dest.name}</div>
                            <div className="inline-flex items-center gap-1.5 text-[11px] text-sage mt-0.5">
                              <CategoryIcon category={dest.category} />
                              <span>{dest.barangay}</span>
                            </div>
                          </div>
                        </div>
                        <span className="px-2.5 py-0.5 rounded-full bg-cream/15 border border-sage/40 text-[11px] font-bold text-cream whitespace-nowrap">
                          {dest.fee}
                        </span>
                      </div>
                      <div className="flex items-center justify-between pl-6 text-[11px]">
                        <span className="text-cream/70">{dest.category}</span>
                        <button
                          type="button"
                          onClick={() => onTogglePlan(dest.id)}
                          className="text-sage hover:text-cream hover:underline font-semibold"
                        >
                          Remove
                        </button>
                      </div>
                    </div>
                  );
                })
              )}
            </div>

            <button
              type="button"
              onClick={() => {
                setMobileSheetOpen(false);
                onOpenItinerary();
              }}
              className="w-full py-3.5 px-5 rounded-full bg-moss text-white text-sm font-bold shadow-md hover:brightness-95 active:scale-[0.98] transition"
            >
              Create Itinerary →
            </button>
          </aside>
        </div>
      </section>

      {/* Viewport-Fixed Floating Mobile Bottom Trip Bar (Rendered outside <section> so never trapped!) */}
      <div
        id="mobileTripBar"
        className="lg:hidden fixed bottom-3 inset-x-3.5 z-30 rounded-full bg-earth/95 backdrop-blur-xl border border-sage shadow-sheet px-4 py-2.5 flex items-center justify-between gap-3"
      >
        <button
          type="button"
          id="openMobileTripSheet"
          onClick={() => setMobileSheetOpen(true)}
          className="flex items-center gap-2.5 text-left min-w-0"
        >
          <span className="w-8 h-8 rounded-full bg-moss text-white text-xs font-extrabold flex items-center justify-center shrink-0">
            {selectedItems.length}
          </span>
          <div className="min-w-0">
            <div className="text-xs font-bold text-cream truncate">My Trip Plan</div>
            <div className="text-[10px] text-sage truncate">{planSummary}</div>
          </div>
        </button>
        <button
          type="button"
          onClick={onOpenItinerary}
          className="px-4 py-2 rounded-full bg-moss text-white text-xs font-bold shadow shrink-0 active:scale-95 transition"
        >
          Itinerary →
        </button>
      </div>
    </React.Fragment>
  );
};
