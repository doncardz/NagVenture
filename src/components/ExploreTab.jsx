/* ==========================================================================
   NagVenture — Explore Tab (Top Places Rankings, Best Time & Month, Lanzones Filter, Trip Plan)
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
  const { CategoryIcon, TrophyIcon, ClockIcon, CalendarIcon, LanzonesGarlands } = window.NV;
  const filterShellRef = React.useRef(null);
  const gridRef = React.useRef(null);
  const [mobileSheetOpen, setMobileSheetOpen] = React.useState(false);

  const TOP_CATEGORY_ORDER = ["Tourist Spot", "Coffee Shop", "Restaurant", "Resort"];

  const rankLabel = (rank) => {
    if (rank === 1) return "1st";
    if (rank === 2) return "2nd";
    if (rank === 3) return "3rd";
    return `#${rank}`;
  };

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
    { key: "Top Places",   label: "Top Places" },
    { key: "Tourist Spot", label: "Tourist Spot" },
    { key: "Coffee Shop",  label: "Coffee Shop" },
    { key: "Restaurant",   label: "Restaurant" },
    { key: "Resort",       label: "Resort" },
    { key: "All",          label: "All Places" },
  ];

  const categoryCounts = React.useMemo(() => {
    const map = {
      "Top Places": places.filter((p) => p.rank && p.rank <= 3).length,
      All: places.length,
    };
    places.forEach((p) => { map[p.category] = (map[p.category] || 0) + 1; });
    return map;
  }, [places]);

  const matchesSearch = React.useCallback((p) => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return true;
    return (
      p.name.toLowerCase().includes(q) ||
      p.barangay.toLowerCase().includes(q) ||
      p.routeZone.toLowerCase().includes(q) ||
      p.expectation.toLowerCase().includes(q) ||
      p.highlightValue.toLowerCase().includes(q) ||
      (p.bestTime || "").toLowerCase().includes(q) ||
      (p.bestMonth || "").toLowerCase().includes(q)
    );
  }, [searchQuery]);

  // Top Places: grouped Top 3 per category, strictly sorted #1, #2, #3
  const topGroups = React.useMemo(() => {
    return TOP_CATEGORY_ORDER.map((cat) => ({
      category: cat,
      items: places
        .filter((p) => p.category === cat && p.rank && p.rank <= 3 && matchesSearch(p))
        .sort((a, b) => a.rank - b.rank),
    })).filter((g) => g.items.length > 0);
  }, [places, matchesSearch]);

  // Standard category / All view (ranked #1, #2, #3 places appear first cleanly)
  const filteredPlaces = React.useMemo(() => {
    return places
      .filter((p) => (categoryFilter === "All" || p.category === categoryFilter) && matchesSearch(p))
      .sort((a, b) => (a.rank || 99) - (b.rank || 99));
  }, [places, categoryFilter, matchesSearch]);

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
  }, [categoryFilter, filteredPlaces, topGroups]);

  const inPlanSet = React.useMemo(() => new Set(tripPlan.map((it) => it.destId)), [tripPlan]);
  const selectedItems = React.useMemo(() => tripPlan.filter((it) => it.selected), [tripPlan]);

  const planSummary = React.useMemo(() => {
    if (selectedItems.length === 0) return "0 stops selected";
    return `${selectedItems.length} ${selectedItems.length === 1 ? "stop" : "stops"} selected · Ready for itinerary`;
  }, [selectedItems]);

  const topTotalCount = React.useMemo(
    () => topGroups.reduce((sum, g) => sum + g.items.length, 0),
    [topGroups]
  );

  const renderPlaceCard = (p, idx) => {
    const inPlan = inPlanSet.has(p.id);
    const delayMs = Math.min((idx % 6) * 60, 300);
    const photoCount = Array.isArray(p.gallery) ? p.gallery.length : 1;
    const hasRank = p.rank === 1 || p.rank === 2 || p.rank === 3;

    return (
      <article
        key={p.id}
        onClick={() => onOpenDetail(p)}
        style={{ "--card-delay": `${delayMs}ms` }}
        className="explore-place-card group rounded-[26px] bg-white/95 backdrop-blur-sm border border-sage shadow-card overflow-hidden flex flex-col cursor-pointer"
      >
        {/* Card Hero Photo */}
        <div className="relative h-[168px] sm:h-[220px] overflow-hidden bg-earth">
          <img
            src={p.image}
            alt={p.name}
            loading="lazy"
            referrerPolicy="no-referrer"
            style={{ objectPosition: p.photoPos || "center center" }}
            onError={(e) => { e.currentTarget.onerror = null; e.currentTarget.src = fallbackImg; }}
            className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700 ease-out"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-earth/75 via-earth/10 to-earth/25 pointer-events-none" />

          {/* LEFT SIDE OF CARD: Small Trophy Ranking Indicator + Category Identity Pill */}
          <div className="absolute top-2.5 left-2.5 sm:top-3.5 sm:left-3.5 flex flex-col items-start gap-1 sm:gap-1.5">
            {hasRank && (
              <span
                title={`#${p.rank} Top ${p.category} in Nagcarlan`}
                className={`rank-badge-${p.rank} inline-flex items-center gap-1 sm:gap-1.5 px-2 sm:px-2.5 py-0.5 sm:py-1 rounded-full text-[10px] sm:text-[11px] font-extrabold tracking-wide`}
              >
                <TrophyIcon className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
                <span>#{p.rank} · {rankLabel(p.rank)}</span>
              </span>
            )}
            <span className="inline-flex items-center gap-1 sm:gap-1.5 px-2.5 sm:px-3 py-1 sm:py-1.5 rounded-full bg-white/90 backdrop-blur-md text-earth border border-sage/80 text-[10px] sm:text-[11px] font-bold shadow">
              <CategoryIcon category={p.category} />
              <span>{p.category}</span>
            </span>
          </div>

          {/* Bottom Frosted Location & Route Zone Strip */}
          <div className="absolute bottom-2.5 inset-x-2.5 sm:bottom-3 sm:inset-x-3.5 px-3 sm:px-3.5 py-1.5 sm:py-2 rounded-xl sm:rounded-2xl bg-earth/55 backdrop-blur-md border border-cream/25 flex items-center justify-between gap-2 text-[10px] sm:text-[11px] text-cream">
            <span className="font-semibold truncate">{p.barangay}</span>
            <span className="text-cream/85 shrink-0">{p.routeZone}</span>
          </div>
        </div>

        {/* Card Body: Highlight + Best Time & Best Month + Expectations (ZERO Fees) */}
        <div className="p-3.5 sm:p-5 flex flex-col justify-between gap-2.5 sm:gap-3.5 flex-1">
          <div className="flex flex-col gap-2 sm:gap-2.5">
            <h3 className="font-serif text-[18px] sm:text-[22px] font-bold text-earth leading-snug group-hover:text-moss transition-colors">
              {p.name}
            </h3>

            {/* Category-Specific Highlight */}
            <div className="card-highlight-tile px-3 sm:px-3.5 py-2 sm:py-2.5 rounded-xl sm:rounded-2xl bg-moss/10 border border-moss/30">
              <div className="text-[9.5px] sm:text-[10px] font-bold uppercase tracking-wider text-moss">
                {p.highlightLabel}
              </div>
              <div className="text-[11.5px] sm:text-xs font-bold text-earth mt-0.5 line-clamp-1">
                {p.highlightValue}
              </div>
            </div>

            {/* Best Time & Best Month Grid */}
            <div className="grid grid-cols-2 gap-1.5 sm:gap-2">
              <div className="card-time-tile px-2.5 sm:px-3 py-1.5 sm:py-2 rounded-xl sm:rounded-2xl bg-cream/90 border border-sage">
                <div className="inline-flex items-center gap-1 text-[9px] sm:text-[9.5px] font-bold uppercase tracking-wider text-moss">
                  <ClockIcon className="w-3 h-3" />
                  <span>Best Time</span>
                </div>
                <div className="text-[10.5px] sm:text-[11.5px] font-bold text-earth mt-0.5 leading-snug line-clamp-2">
                  {p.bestTimeShort || p.bestTime || "8:00 AM – 4:00 PM"}
                </div>
              </div>
              <div className="card-time-tile px-2.5 sm:px-3 py-1.5 sm:py-2 rounded-xl sm:rounded-2xl bg-cream/90 border border-sage">
                <div className="inline-flex items-center gap-1 text-[9px] sm:text-[9.5px] font-bold uppercase tracking-wider text-moss">
                  <CalendarIcon className="w-3 h-3" />
                  <span>Best Month</span>
                </div>
                <div className="text-[10.5px] sm:text-[11.5px] font-bold text-earth mt-0.5 leading-snug line-clamp-2">
                  {p.bestMonthShort || p.bestMonth || "Nov – May"}
                </div>
              </div>
            </div>

            {/* Visitor Expectations Callout */}
            <div className="card-expect-tile p-2.5 sm:p-3 rounded-xl sm:rounded-2xl bg-cream/75 border border-sage/85">
              <div className="text-[9.5px] sm:text-[10px] font-bold uppercase tracking-wider text-earth/75 mb-0.5">What to expect:</div>
              <p className="text-[11.5px] sm:text-xs text-earth/90 leading-relaxed line-clamp-2">{p.expectation}</p>
            </div>
          </div>

          <div className="flex items-center justify-between gap-2.5 sm:gap-3 pt-2 border-t border-sage/60">
            <span className="inline-flex items-center gap-1 sm:gap-1.5 text-[11px] font-semibold text-earth/70 group-hover:text-earth transition">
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
                  ? "px-3.5 sm:px-4 py-1.5 sm:py-2 rounded-full bg-sage text-earth text-[11px] sm:text-xs font-bold hover:brightness-95 active:scale-95 transition"
                  : "px-3.5 sm:px-4 py-1.5 sm:py-2 rounded-full bg-moss text-white text-[11px] sm:text-xs font-bold shadow hover:brightness-95 active:scale-95 transition"
              }
            >
              {inPlan ? "✓ In Plan" : "+ Add to Plan"}
            </button>
          </div>
        </div>
      </article>
    );
  };

  return (
    <React.Fragment>
      <section id="tab-explore" className="tab-panel active px-3.5 sm:px-5 md:px-8 lg:px-12 py-4 sm:py-8 flex-col gap-4 sm:gap-7">
        {/* Explore Header */}
        <div className="explore-stagger-1 flex flex-col md:flex-row md:items-end justify-between gap-2.5 sm:gap-4">
          <div>
            <span className="inline-flex items-center gap-1.5 px-3 py-0.5 sm:py-1 rounded-full bg-sage/85 text-earth text-[10px] sm:text-[11px] font-bold">
              <CategoryIcon category={categoryFilter === "Top Places" ? "Top Places" : "Tourist Spot"} />
              Discover Nagcarlan · 52 Barangays
            </span>
            <h1 className="font-serif text-2xl sm:text-3xl lg:text-4xl font-bold text-earth mt-1.5 sm:mt-2 leading-tight">
              Explore Places to Visit
            </h1>
            <p className="text-xs sm:text-sm text-earth/80 mt-0.5 sm:mt-1">
              Browse Nagcarlan's top-ranked destinations, see the best time and month to visit, and tap any card to view its Mini Gallery.
            </p>
          </div>

          <div className="inline-flex items-center gap-2 self-start md:self-auto px-3 sm:px-4 py-1.5 sm:py-2 rounded-full bg-white/85 backdrop-blur-md border border-sage text-[11px] sm:text-xs font-semibold text-earth shadow-card">
            <span className="w-2 h-2 rounded-full bg-moss" />
            <span>
              {categoryFilter === "Top Places"
                ? `Top 3 per Category (${topTotalCount} Ranked)`
                : `Showing ${filteredPlaces.length} ${categoryFilter === "All" ? "Places" : `${categoryFilter}${filteredPlaces.length === 1 ? "" : "s"}`}`}
            </span>
          </div>
        </div>

        {/* Sticky Frosted Filter Bar Wrapped with Small Nagcarlan Lanzones */}
        <div ref={filterShellRef} id="exploreFilterShell" className="lanzones-filter-shell sticky top-[58px] sm:top-[76px] z-30">
          <LanzonesGarlands />

          <div className="lanzones-filter-inner relative z-[2] rounded-[20px] sm:rounded-[26px] bg-white/95 backdrop-blur-xl border border-sage/90 shadow-[0_12px_32px_rgba(101,77,62,0.09)] px-3 sm:px-6 py-2.5 sm:py-4 flex flex-col xl:flex-row xl:items-center justify-between gap-2.5 sm:gap-4 transition-colors duration-500">
            <div id="categoryFilterBar" className="flex items-center flex-nowrap overflow-x-auto no-scrollbar md:flex-wrap md:overflow-visible gap-1.5 sm:gap-2 pb-0.5 md:pb-0 -mx-1 px-1">
              {categories.map((cat) => {
                const active = categoryFilter === cat.key;
                return (
                  <button
                    key={cat.key}
                    type="button"
                    onClick={() => setCategoryFilter(cat.key)}
                    className={`filter-pill shrink-0 inline-flex items-center gap-1.5 sm:gap-2 px-3 sm:px-4 py-1.5 sm:py-2 rounded-full text-[11px] sm:text-xs font-bold border border-sage transition-all duration-200 ${active ? "active" : ""}`}
                  >
                    <CategoryIcon category={cat.key} />
                    <span>{cat.label}</span>
                    <span className={`text-[9.5px] sm:text-[10px] px-1.5 py-0.5 rounded-full ${active ? "bg-white/25 text-white" : "bg-earth/10 text-earth/75"}`}>
                      {categoryCounts[cat.key] || 0}
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="flex items-center gap-2 bg-cream/90 border border-sage rounded-full px-3 sm:px-4 py-1.5 sm:py-2.5 w-full xl:w-[290px] focus-within:border-moss focus-within:bg-white transition">
              <svg className="w-4 h-4 text-earth/70 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
                <circle cx="11" cy="11" r="7" />
                <path d="M20 20L16.5 16.5" strokeLinecap="round" />
              </svg>
              <input
                type="text"
                id="searchInput"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search place, month, or drink..."
                className="w-full bg-transparent text-xs text-earth placeholder:text-earth/55 focus:outline-none"
              />
            </div>
          </div>
        </div>

        {/* Split Workspace: Destination Cards / Top Places Shelves + Sticky My Trip Plan */}
        <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_360px] gap-7 items-start pb-24 lg:pb-0">
          <div ref={gridRef} id="placesGrid" className="flex flex-col gap-9">
            {categoryFilter === "Top Places" ? (
              topGroups.length === 0 ? (
                <div className="rounded-3xl bg-white/85 backdrop-blur-md border border-sage p-10 text-center shadow-card">
                  <h3 className="font-serif text-xl font-bold text-earth">No matching top places</h3>
                  <p className="text-sm text-earth/75 mt-1.5">Try clearing your search to view Nagcarlan's Top 3 picks.</p>
                </div>
              ) : (
                topGroups.map((group) => (
                  <div key={group.category} className="flex flex-col gap-4">
                    <div className="flex flex-wrap items-center justify-between gap-3 pb-2.5 border-b border-sage/85">
                      <div className="flex items-center gap-3">
                        <span className="w-9 h-9 rounded-2xl bg-moss text-white flex items-center justify-center shadow-sm">
                          <CategoryIcon category={group.category} className="w-4 h-4" />
                        </span>
                        <div>
                          <h2 className="font-serif text-2xl font-bold text-earth leading-tight">
                            Top 3 {group.category}s
                          </h2>
                          <p className="text-xs text-earth/75">
                            Most recommended {group.category.toLowerCase()} picks in Nagcarlan
                          </p>
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() => setCategoryFilter(group.category)}
                        className="px-3.5 py-1.5 rounded-full bg-white border border-sage text-earth text-xs font-bold hover:border-moss transition"
                      >
                        View All {group.category}s →
                      </button>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 2xl:grid-cols-3 gap-6 sm:gap-7">
                      {group.items.map((p, idx) => renderPlaceCard(p, idx))}
                    </div>
                  </div>
                ))
              )
            ) : filteredPlaces.length === 0 ? (
              <div className="rounded-3xl bg-white/85 backdrop-blur-md border border-sage p-10 text-center shadow-card">
                <h3 className="font-serif text-xl font-bold text-earth">No matching Nagcarlan places</h3>
                <p className="text-sm text-earth/75 mt-1.5">Try another category filter or clear your search.</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 2xl:grid-cols-3 gap-6 sm:gap-7">
                {filteredPlaces.map((p, idx) => renderPlaceCard(p, idx))}
              </div>
            )}
          </div>

          {/* Mobile Backdrop for Trip Plan Sheet */}
          {mobileSheetOpen && (
            <div
              onClick={() => setMobileSheetOpen(false)}
              className="fixed inset-0 z-40 bg-earth/60 backdrop-blur-sm lg:hidden"
            />
          )}

          {/* Sticky "My Trip Plan" Sidebar (Desktop) / Slide-Up Bottom Sheet (Mobile) — Fee-Free */}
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
                <div className="text-xs text-cream/90 text-center px-5 py-7 rounded-2xl bg-cream/10 border border-dashed border-sage/55 flex flex-col items-center gap-2">
                  <span className="w-10 h-10 rounded-full bg-cream/15 border border-sage/45 flex items-center justify-center text-sage" aria-hidden="true">
                    <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M9 5H7a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-2" />
                      <rect x="9" y="3" width="6" height="4" rx="1" />
                      <path d="M12 11v6M9 14h6" />
                    </svg>
                  </span>
                  <div className="font-serif text-sm font-bold text-cream">Your itinerary is empty</div>
                  <p className="text-[11.5px] text-cream/80 leading-relaxed">
                    Tap <strong>+ Add to Plan</strong> on any Nagcarlan spot to start building your custom route.
                  </p>
                </div>
              ) : (
                tripPlan.map((it) => {
                  const dest = places.find((p) => p.id === it.destId);
                  if (!dest) return null;
                  const hasRank = dest.rank === 1 || dest.rank === 2 || dest.rank === 3;
                  return (
                    <div
                      key={dest.id}
                      className={`rounded-2xl bg-cream/15 backdrop-blur-sm border border-sage/45 p-3.5 flex flex-col gap-2 transition ${it.selected ? "" : "opacity-50"}`}
                    >
                      <div className="flex items-start justify-between gap-2.5">
                        <div className="flex items-start gap-2.5 min-w-0">
                          <input
                            type="checkbox"
                            checked={it.selected}
                            onChange={(e) => onToggleCheck(dest.id, e.target.checked)}
                            className="mt-1 accent-moss cursor-pointer shrink-0"
                          />
                          <div className="min-w-0">
                            <div className="text-[13px] font-bold text-cream leading-snug truncate">{dest.name}</div>
                            <div className="inline-flex items-center gap-1.5 text-[11px] text-sage mt-0.5">
                              <CategoryIcon category={dest.category} />
                              <span className="truncate">{dest.barangay}</span>
                            </div>
                          </div>
                        </div>
                        {hasRank && (
                          <span className={`rank-badge-${dest.rank} inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-extrabold shrink-0`}>
                            <TrophyIcon className="w-3 h-3" />
                            <span>#{dest.rank}</span>
                          </span>
                        )}
                      </div>
                      <div className="flex items-center justify-between gap-2 pl-6 text-[11px]">
                        <span className="inline-flex items-center gap-1 text-cream/80 truncate">
                          <ClockIcon className="w-3 h-3 text-sage" />
                          <span className="truncate">{dest.bestTimeShort || dest.bestTime}</span>
                        </span>
                        <button
                          type="button"
                          onClick={() => onTogglePlan(dest.id)}
                          className="text-sage hover:text-cream hover:underline font-semibold shrink-0"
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

      {/* Viewport-Fixed Floating Mobile Bottom Trip Bar (Compact & Never Trapped) */}
      <div
        id="mobileTripBar"
        className="lg:hidden fixed bottom-2.5 inset-x-3 z-30 rounded-full bg-earth/95 backdrop-blur-xl border border-sage shadow-sheet px-3 py-2 flex items-center justify-between gap-2.5"
      >
        <button
          type="button"
          id="openMobileTripSheet"
          onClick={() => setMobileSheetOpen(true)}
          className="flex items-center gap-2 text-left min-w-0"
        >
          <span className="w-7 h-7 rounded-full bg-moss text-white text-[11px] font-extrabold flex items-center justify-center shrink-0">
            {selectedItems.length}
          </span>
          <div className="min-w-0">
            <div className="text-[11.5px] font-bold text-cream truncate leading-tight">My Trip Plan</div>
            <div className="text-[9.5px] text-sage truncate">{planSummary}</div>
          </div>
        </button>
        <button
          type="button"
          onClick={onOpenItinerary}
          className="px-3.5 py-1.5 rounded-full bg-moss text-white text-[11px] font-bold shadow shrink-0 active:scale-95 transition"
        >
          Itinerary →
        </button>
      </div>
    </React.Fragment>
  );
};
