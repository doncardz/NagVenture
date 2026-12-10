/* ==========================================================================
   NagVenture — "Saan Tayo?" Roulette (Home Bottom Mini Feature for Locals)
   --------------------------------------------------------------------------
   - Per-category wheel picker using strictly NagVenture's given places
   - Users pick which & how many places go onto the wheel (no custom entries)
   - Smooth spin physics -> automatically opens the winning place's detail card
   ========================================================================== */
window.NV = window.NV || {};

window.NV.RouletteSection = function RouletteSection({
  places,
  onOpenDetail,
  onBackToTop,
}) {
  const { CategoryIcon } = window.NV;
  const CATEGORIES = ["Tourist Spot", "Coffee Shop", "Restaurant", "Resort"];

  const [activeCategory, setActiveCategory] = React.useState("Coffee Shop");
  const [selectedByCat, setSelectedByCat] = React.useState({});
  const [rotation, setRotation] = React.useState(0);
  const [isSpinning, setIsSpinning] = React.useState(false);
  const [lastWinner, setLastWinner] = React.useState(null);
  const [justLanded, setJustLanded] = React.useState(false);

  const spinTimerRef = React.useRef(null);
  const modalTimerRef = React.useRef(null);

  // Clean up timers on unmount
  React.useEffect(() => {
    return () => {
      clearTimeout(spinTimerRef.current);
      clearTimeout(modalTimerRef.current);
    };
  }, []);

  // Pre-populate each category with its given places when places load
  React.useEffect(() => {
    if (!Array.isArray(places) || places.length === 0) return;
    setSelectedByCat((prev) => {
      const next = { ...prev };
      let changed = false;
      CATEGORIES.forEach((cat) => {
        if (!Array.isArray(next[cat])) {
          const catIds = places.filter((p) => p.category === cat).map((p) => p.id);
          next[cat] = catIds;
          changed = true;
        }
      });
      return changed ? next : prev;
    });
  }, [places]);

  const categoryPlaces = React.useMemo(
    () => places.filter((p) => p.category === activeCategory),
    [places, activeCategory]
  );

  const selectedIds = React.useMemo(() => {
    const stored = selectedByCat[activeCategory];
    if (Array.isArray(stored)) {
      const validSet = new Set(categoryPlaces.map((p) => p.id));
      return stored.filter((id) => validSet.has(id));
    }
    return categoryPlaces.map((p) => p.id);
  }, [selectedByCat, activeCategory, categoryPlaces]);

  const wheelPlaces = React.useMemo(
    () => categoryPlaces.filter((p) => selectedIds.includes(p.id)),
    [categoryPlaces, selectedIds]
  );

  const handleCategoryChange = (cat) => {
    if (isSpinning) return;
    setActiveCategory(cat);
    setLastWinner(null);
    setJustLanded(false);
  };

  const togglePlace = (id) => {
    if (isSpinning) return;
    setJustLanded(false);
    setSelectedByCat((prev) => {
      const current = Array.isArray(prev[activeCategory])
        ? prev[activeCategory]
        : categoryPlaces.map((p) => p.id);
      const exists = current.includes(id);
      return {
        ...prev,
        [activeCategory]: exists ? current.filter((x) => x !== id) : [...current, id],
      };
    });
  };

  const handleSelectAll = () => {
    if (isSpinning) return;
    setJustLanded(false);
    setSelectedByCat((prev) => ({
      ...prev,
      [activeCategory]: categoryPlaces.map((p) => p.id),
    }));
  };

  const handleClearAll = () => {
    if (isSpinning) return;
    setJustLanded(false);
    setLastWinner(null);
    setSelectedByCat((prev) => ({
      ...prev,
      [activeCategory]: [],
    }));
  };

  const handleSpin = () => {
    if (isSpinning || wheelPlaces.length < 2) return;

    const count = wheelPlaces.length;
    const winIdx = Math.floor(Math.random() * count);
    const winner = wheelPlaces[winIdx];

    const sliceAngle = 360 / count;
    const winMid = (winIdx + 0.5) * sliceAngle;
    // Slight natural offset inside the winning wedge (safely away from borders)
    const jitter = (Math.random() - 0.5) * sliceAngle * 0.56;

    const desiredMod = (360 - ((winMid + jitter) % 360) + 360) % 360;
    const currentMod = ((rotation % 360) + 360) % 360;
    const deltaToTarget = (desiredMod - currentMod + 360) % 360;
    const extraSpins = (5 + Math.floor(Math.random() * 3)) * 360;
    const nextRotation = rotation + extraSpins + deltaToTarget;

    setIsSpinning(true);
    setJustLanded(false);
    setLastWinner(null);
    setRotation(nextRotation);

    clearTimeout(spinTimerRef.current);
    clearTimeout(modalTimerRef.current);

    spinTimerRef.current = setTimeout(() => {
      setIsSpinning(false);
      setLastWinner(winner);
      setJustLanded(true);

      // Brief beat so the user clearly sees where the pointer stopped, then open its card
      modalTimerRef.current = setTimeout(() => {
        if (typeof onOpenDetail === "function") {
          onOpenDetail(winner);
        }
      }, 420);
    }, 4250);
  };

  // Earth & Heritage wedge palette (guaranteed contrast per wedge)
  const WEDGE_PALETTE = [
    { bg: "#654D3E", text: "#F5EECD" }, // Deep Earth Brown
    { bg: "#8D9059", text: "#FFFFFF" }, // Moss Olive Green
    { bg: "#F5EECD", text: "#654D3E" }, // Sunlit Cream
    { bg: "#C5C598", text: "#654D3E" }, // Warm Sage
    { bg: "#7E6250", text: "#F5EECD" }, // Warm Espresso
    { bg: "#A4A773", text: "#3A2C23" }, // Soft Meadow Olive
  ];

  const getWedgeColors = (index, total) => {
    let colorIdx = index % WEDGE_PALETTE.length;
    if (index === total - 1 && total > 1 && colorIdx === 0) {
      colorIdx = 2; // Prevent last slice from matching slice 0
    }
    return WEDGE_PALETTE[colorIdx];
  };

  const shortenLabel = (name, total) => {
    const clean = name
      .replace("Nagcarlan Underground Cemetery", "Underground Cem.")
      .replace("Nagcarlan Forest Resort (NFR)", "Nagcarlan Forest")
      .replace("Landing Point (Mount Cristobal)", "Landing Point")
      .replace("Earthians 8823 Cafe", "Earthians 8823");
    const maxLen = total >= 9 ? 13 : total >= 6 ? 15 : 18;
    return clean.length > maxLen ? clean.slice(0, maxLen - 1).trimEnd() + "…" : clean;
  };

  // Build SVG slices
  const cx = 200;
  const cy = 200;
  const radius = 184;

  const slices = React.useMemo(() => {
    const n = wheelPlaces.length;
    if (n < 2) return [];
    const sliceAngle = 360 / n;
    return wheelPlaces.map((place, i) => {
      const startDeg = i * sliceAngle;
      const endDeg = (i + 1) * sliceAngle;
      const midDeg = (i + 0.5) * sliceAngle;

      const startRad = ((startDeg - 90) * Math.PI) / 180;
      const endRad = ((endDeg - 90) * Math.PI) / 180;

      const x1 = cx + radius * Math.cos(startRad);
      const y1 = cy + radius * Math.sin(startRad);
      const x2 = cx + radius * Math.cos(endRad);
      const y2 = cy + radius * Math.sin(endRad);
      const largeArc = sliceAngle > 180 ? 1 : 0;

      const d = `M ${cx} ${cy} L ${x1.toFixed(2)} ${y1.toFixed(2)} A ${radius} ${radius} 0 ${largeArc} 1 ${x2.toFixed(2)} ${y2.toFixed(2)} Z`;
      const colors = getWedgeColors(i, n);
      const label = shortenLabel(place.name, n);
      const fontSize = n >= 9 ? 11.5 : n >= 6 ? 12.5 : 14;

      return { place, d, midDeg, colors, label, fontSize };
    });
  }, [wheelPlaces]);

  const canSpin = wheelPlaces.length >= 2 && !isSpinning;

  return (
    <div className="min-h-[calc(100vh-134px)] rounded-[22px] sm:rounded-[30px] bg-white border border-sage shadow-card p-4 sm:p-6 md:p-8 lg:p-10 flex flex-col justify-between gap-5 sm:gap-7 transition-colors duration-500">
      {/* Section Header */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-3.5 sm:gap-4">
        <div className="max-w-[660px] flex flex-col items-start gap-1.5 sm:gap-2">
          <span className="px-3 py-1 rounded-full bg-sage text-earth text-[10px] sm:text-[11px] font-bold">
            Locals&apos; Mini Feature · Indecisive Mode
          </span>
          <h2 className="font-serif text-2xl sm:text-3xl lg:text-4xl font-bold text-earth leading-tight">
            &ldquo;Saan Tayo?&rdquo; Roulette
          </h2>
          <p className="text-xs sm:text-sm lg:text-[15px] text-earth/80 leading-relaxed">
            Can&apos;t decide where to hang out in Nagcarlan today? Pick a category, choose which places go on the wheel, and spin—the winning place card opens automatically.
          </p>
        </div>

        {/* Per-Category Segmented Pills */}
        <div className="grid grid-cols-2 sm:flex sm:flex-wrap items-center gap-1.5 sm:gap-2 p-1.5 rounded-2xl bg-cream border border-sage w-full sm:w-auto self-start lg:self-end">
          {CATEGORIES.map((cat) => {
            const isActive = activeCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                disabled={isSpinning}
                onClick={() => handleCategoryChange(cat)}
                className={`inline-flex items-center justify-center sm:justify-start gap-1.5 px-2.5 sm:px-3.5 py-1.5 sm:py-2 rounded-xl text-[11px] sm:text-xs font-bold transition ${
                  isActive
                    ? "bg-moss text-white shadow-sm"
                    : "text-earth/80 hover:text-earth hover:bg-white/70"
                } ${isSpinning ? "opacity-60 cursor-not-allowed" : ""}`}
              >
                <CategoryIcon category={cat} />
                <span className="truncate">{cat === "Tourist Spot" ? "Tourist Spots" : `${cat}s`}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Main 2-Column Interactive Stage: Left = Wheel, Right = Selectable Given Places */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-7 items-center flex-1">
        {/* Left: Roulette Wheel */}
        <div className="lg:col-span-6 flex flex-col items-center justify-center gap-3.5 sm:gap-4">
          <div className="roulette-wheel-wrap relative w-[250px] h-[250px] sm:w-[360px] sm:h-[360px] flex items-center justify-center select-none">
            {/* Fixed Top Pointer Triangle */}
            <div
              className={`absolute -top-2.5 left-1/2 -translate-x-1/2 z-20 drop-shadow-md ${
                justLanded ? "roulette-pointer-pulse" : ""
              }`}
              aria-hidden="true"
            >
              <svg width="34" height="36" viewBox="0 0 34 36" fill="none">
                <path
                  d="M17 34L4 8C2.8 5.6 4.5 2.5 7.2 2.5H26.8C29.5 2.5 31.2 5.6 30 8L17 34Z"
                  fill="#654D3E"
                  stroke="#F5EECD"
                  strokeWidth="2.5"
                />
                <circle cx="17" cy="11" r="3" fill="#F5EECD" />
              </svg>
            </div>

            {/* Outer Decorative Heritage Ring */}
            <div className="w-full h-full rounded-full p-2.5 bg-earth border-2 border-sage shadow-sheet flex items-center justify-center">
              <div className="relative w-full h-full rounded-full overflow-hidden bg-cream">
                {/* Rotating SVG Wheel */}
                <svg
                  viewBox="0 0 400 400"
                  className="w-full h-full roulette-wheel-spin"
                  style={{ transform: `rotate(${rotation}deg)` }}
                  role="img"
                  aria-label={`Nagcarlan ${activeCategory} roulette wheel with ${wheelPlaces.length} places`}
                >
                  {wheelPlaces.length >= 2 ? (
                    slices.map((s) => (
                      <g key={s.place.id}>
                        <path
                          d={s.d}
                          fill={s.colors.bg}
                          stroke="#FFFFFF"
                          strokeWidth="2"
                        />
                        <text
                          x={cx + radius * 0.62}
                          y={cy}
                          fill={s.colors.text}
                          fontSize={s.fontSize}
                          fontWeight="700"
                          fontFamily="'Inter', system-ui, sans-serif"
                          textAnchor="middle"
                          dominantBaseline="central"
                          transform={`rotate(${s.midDeg - 90}, ${cx}, ${cy})`}
                        >
                          {s.label}
                        </text>
                      </g>
                    ))
                  ) : (
                    <g>
                      <circle cx={cx} cy={cy} r={radius} fill="#F5EECD" stroke="#C5C598" strokeWidth="3" />
                      <text
                        x={cx}
                        y={cy - 10}
                        fill="#654D3E"
                        fontSize="15"
                        fontWeight="700"
                        fontFamily="'Fraunces', Georgia, serif"
                        textAnchor="middle"
                      >
                        {wheelPlaces.length === 1 ? wheelPlaces[0].name : "No places picked"}
                      </text>
                      <text
                        x={cx}
                        y={cy + 16}
                        fill="#8D9059"
                        fontSize="12"
                        fontWeight="600"
                        fontFamily="'Inter', system-ui, sans-serif"
                        textAnchor="middle"
                      >
                        Pick at least 2 places to spin
                      </text>
                    </g>
                  )}
                </svg>

                {/* Center Spin Hub Button */}
                <button
                  type="button"
                  onClick={handleSpin}
                  disabled={!canSpin}
                  aria-label="Spin the roulette wheel"
                  className={`roulette-hub-btn absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-10 w-[64px] h-[64px] sm:w-[82px] sm:h-[82px] rounded-full border-[3.5px] border-cream shadow-lg flex flex-col items-center justify-center transition-transform ${
                    canSpin
                      ? "bg-moss text-white hover:scale-105 active:scale-95 cursor-pointer"
                      : "bg-earth/75 text-cream/80 cursor-not-allowed"
                  }`}
                >
                  <span className="font-serif text-sm sm:text-base font-bold leading-none tracking-wide">
                    {isSpinning ? "•••" : "SPIN"}
                  </span>
                  {!isSpinning && (
                    <span className="text-[9px] font-bold uppercase tracking-widest opacity-90 mt-1">
                      {wheelPlaces.length} {wheelPlaces.length === 1 ? "spot" : "spots"}
                    </span>
                  )}
                </button>
              </div>
            </div>
          </div>

          {/* Primary Spin CTA + Simple Last Result Re-open Pill */}
          <div className="flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={handleSpin}
              disabled={!canSpin}
              className={`px-7 py-3 rounded-full text-xs sm:text-sm font-bold shadow-md transition ${
                canSpin
                  ? "bg-moss text-white hover:brightness-95 active:scale-[0.98]"
                  : "bg-sage/65 text-earth/60 cursor-not-allowed shadow-none"
              }`}
            >
              {isSpinning
                ? "Spinning the wheel..."
                : wheelPlaces.length < 2
                ? "Pick at least 2 places"
                : `Spin ${activeCategory} Wheel`}
            </button>

            {lastWinner && !isSpinning && (
              <button
                type="button"
                onClick={() => onOpenDetail && onOpenDetail(lastWinner)}
                className="px-4 py-2.5 rounded-full bg-cream border border-moss text-earth text-xs font-bold hover:bg-moss hover:text-white transition"
              >
                Landed on {lastWinner.name} · Open Card →
              </button>
            )}
          </div>
        </div>

        {/* Right: Given Places Picker (Strictly No Custom Input) */}
        <div className="lg:col-span-6 rounded-[24px] bg-cream border border-sage p-5 sm:p-6 flex flex-col gap-4 transition-colors duration-500">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="font-serif text-lg sm:text-xl font-bold text-earth">
                Choose {activeCategory === "Tourist Spot" ? "Tourist Spots" : `${activeCategory}s`}
              </h3>
              <p className="text-xs text-earth/75 mt-0.5">
                Tap places below to add or remove them from the wheel ({wheelPlaces.length} of {categoryPlaces.length} selected).
              </p>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={isSpinning}
                onClick={handleSelectAll}
                className="px-3 py-1.5 rounded-full bg-white border border-sage text-[11px] font-bold text-earth hover:border-moss transition disabled:opacity-50"
              >
                Select All
              </button>
              <button
                type="button"
                disabled={isSpinning}
                onClick={handleClearAll}
                className="px-3 py-1.5 rounded-full bg-white border border-sage text-[11px] font-bold text-earth/75 hover:text-earth hover:border-moss transition disabled:opacity-50"
              >
                Clear
              </button>
            </div>
          </div>

          {/* Selectable Given Places Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 max-h-[300px] overflow-y-auto pr-1">
            {categoryPlaces.map((place) => {
              const isSelected = selectedIds.includes(place.id);
              const isWinner = lastWinner && lastWinner.id === place.id && !isSpinning;
              return (
                <button
                  key={place.id}
                  type="button"
                  disabled={isSpinning}
                  onClick={() => togglePlace(place.id)}
                  className={`w-full text-left px-3.5 py-2.5 rounded-2xl border transition flex items-center justify-between gap-2.5 ${
                    isSelected
                      ? "bg-moss text-white border-moss shadow-sm"
                      : "bg-white text-earth border-sage hover:border-moss"
                  } ${isWinner ? "ring-2 ring-earth ring-offset-2 ring-offset-cream" : ""} ${
                    isSpinning ? "opacity-75 cursor-not-allowed" : "cursor-pointer"
                  }`}
                >
                  <div className="min-w-0">
                    <div className="text-xs font-bold truncate leading-snug">
                      {place.name}
                    </div>
                    <div
                      className={`text-[10.5px] truncate mt-0.5 ${
                        isSelected ? "text-white/85" : "text-earth/65"
                      }`}
                    >
                      {place.barangay}
                    </div>
                  </div>
                  <span
                    className={`w-5 h-5 rounded-full text-[11px] font-extrabold flex items-center justify-center shrink-0 border ${
                      isSelected
                        ? "roulette-check-on"
                        : "bg-cream text-transparent border-sage"
                    }`}
                    aria-hidden="true"
                  >
                    ✓
                  </span>
                </button>
              );
            })}
          </div>

          <div className="pt-3 border-t border-sage/60 flex flex-wrap items-center justify-between gap-3 text-[11.5px] text-earth/75">
            <span>Only curated NagVenture places can be added to the wheel.</span>
            {onBackToTop && (
              <button
                type="button"
                onClick={onBackToTop}
                className="font-bold text-moss hover:underline"
              >
                ↑ Back to Welcome
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
