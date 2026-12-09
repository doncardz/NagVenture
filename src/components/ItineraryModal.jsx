/* ==========================================================================
   NagVenture — Simple 3-Step Custom Tourist Itinerary Modal
   (1. Trip Setup -> 2. Your Schedule + Share/Print/Checklist -> 3. Saved Trips)
   ========================================================================== */
window.NV = window.NV || {};

window.NV.ItineraryModal = function ItineraryModal({
  open,
  onClose,
  places,
  selectedIds,
  savedItineraries,
  onSaveItinerary,
  onDeleteItinerary,
  onJumpExplore,
  onNotify,
  api,
}) {
  const { ClockIcon, CategoryIcon } = window.NV;

  const START_TIMES = [
    { label: "7:00 AM",  mins: 7 * 60 },
    { label: "8:00 AM",  mins: 8 * 60 },
    { label: "10:00 AM", mins: 10 * 60 },
    { label: "1:00 PM",  mins: 13 * 60 },
    { label: "3:00 PM",  mins: 15 * 60 },
  ];

  const [step, setStep] = React.useState("setup"); // setup | schedule | saved
  const [originInput, setOriginInput] = React.useState("San Pablo City");
  const [mode, setMode] = React.useState("SMART_TIME");
  const [days, setDays] = React.useState(1);
  const [startTimeMins, setStartTimeMins] = React.useState(8 * 60);
  const [tripName, setTripName] = React.useState("Nagcarlan Weekend Trip");
  const [activeIds, setActiveIds] = React.useState(selectedIds);
  const [generated, setGenerated] = React.useState(null);
  const [visitedIds, setVisitedIds] = React.useState([]);
  const [showShareBox, setShowShareBox] = React.useState(false);

  const wasOpenRef = React.useRef(false);

  // Sync selected stops & start on Step 1 ONLY when modal freshly opens (never on toast re-renders!)
  React.useEffect(() => {
    if (open && !wasOpenRef.current) {
      setActiveIds(selectedIds);
      setStep("setup");
      setShowShareBox(false);
    }
    wasOpenRef.current = open;
  }, [open, selectedIds]);

  React.useEffect(() => {
    if (!open) return;
    const onKey = (e) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  const resolvedOrigin = React.useMemo(
    () => (api?.resolveOrigin ? api.resolveOrigin(originInput) : { userLocation: originInput, entryLabel: "" }),
    [api, originInput]
  );

  const quickOrigins = api?.QUICK_ORIGINS || ["San Pablo City", "Manila", "Liliw", "Santa Cruz", "Los Baños"];

  const selectedPlacesPreview = React.useMemo(
    () => activeIds.map((id) => places.find((p) => p.id === id)).filter(Boolean),
    [activeIds, places]
  );

  if (!open) return null;

  const formatShareText = (title, result) => {
    const modeLabel = result.mode === "SMART_TIME" ? "Smart Time Schedule" : "Nearest Route First";
    const lines = [
      `🌿 ${(title || "Nagcarlan Trip").toUpperCase()} — NAGCARLAN, LAGUNA`,
      `📍 Starting from: ${result.origin.userLocation} (${result.origin.entryLabel})`,
      `🧭 Mode: ${modeLabel}`,
      `🚗 Local Route: ${result.totalDistanceKm} km (~${result.totalDriveMinutes} mins drive)`,
      ``,
    ];
    result.dayGroups.forEach((g) => {
      lines.push(`📅 DAY ${g.day} (${g.rangeLabel})`);
      g.stops.forEach((s) => {
        lines.push(`  ${s.step}. ${s.place.name} (${s.place.barangay})`);
        lines.push(`     ⏰ ${s.timeSlot} · 🚗 ${s.distanceKm} km (~${s.driveMins}m)`);
      });
      lines.push(``);
    });
    lines.push(`✨ Planned with NagVenture — Visit Nagcarlan, Laguna!`);
    return lines.join("\n");
  };

  const handleGenerate = async () => {
    if (activeIds.length === 0) {
      onNotify("Add at least 1 place in Explore first.");
      return;
    }
    const result = await api.generateItinerary({
      selectedIds: activeIds,
      originText: originInput,
      days,
      mode,
      startTimeMins,
    });
    setGenerated(result);
    setVisitedIds([]);
    setShowShareBox(false);
    setStep("schedule");
  };

  const handleSwitchModeLive = async (nextMode) => {
    setMode(nextMode);
    if (!generated) return;
    const result = await api.generateItinerary({
      selectedIds: activeIds,
      originText: originInput,
      days,
      mode: nextMode,
      startTimeMins,
    });
    setGenerated(result);
  };

  const toggleVisited = (placeId) => {
    setVisitedIds((prev) =>
      prev.includes(placeId) ? prev.filter((x) => x !== placeId) : [...prev, placeId]
    );
  };

  const handleCopyShare = async () => {
    if (!generated) return;
    const text = formatShareText(tripName, generated);
    try {
      await navigator.clipboard.writeText(text);
      onNotify("Copied! Ready to paste into Messenger or Chat.");
    } catch {
      setShowShareBox(true);
      onNotify("Opened shareable text preview.");
    }
  };

  const handleSaveTrip = async () => {
    if (!generated) return;
    await onSaveItinerary({
      id: Date.now(),
      tripName: tripName.trim() || "Nagcarlan Custom Trip",
      originInput: originInput.trim() || "San Pablo City",
      mode,
      days,
      startTimeMins,
      selectedIds: [...activeIds],
      visitedIds: [...visitedIds],
      stopsCount: activeIds.length,
      totalDistanceKm: generated.totalDistanceKm,
      totalDriveMinutes: generated.totalDriveMinutes,
    });
  };

  const handleOpenSaved = async (rec) => {
    const ids = Array.isArray(rec.selectedIds) && rec.selectedIds.length > 0 ? rec.selectedIds : selectedIds;
    const recOrigin = rec.originInput || "San Pablo City";
    const recMode = rec.mode || "SMART_TIME";
    const recDays = rec.days || 1;
    const recStart = rec.startTimeMins || 8 * 60;

    setTripName(rec.tripName || "Nagcarlan Trip");
    setOriginInput(recOrigin);
    setMode(recMode);
    setDays(recDays);
    setStartTimeMins(recStart);
    setActiveIds(ids);
    setVisitedIds(rec.visitedIds || []);
    setShowShareBox(false);

    const result = await api.generateItinerary({
      selectedIds: ids,
      originText: recOrigin,
      days: recDays,
      mode: recMode,
      startTimeMins: recStart,
    });
    setGenerated(result);
    setStep("schedule");
    onNotify(`Opened "${rec.tripName}"`);
  };

  const totalStops = generated ? generated.dayGroups.reduce((s, g) => s + g.stops.length, 0) : 0;

  return (
    <div
      id="itineraryModalBackdrop"
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
      className="fixed inset-0 z-50 bg-earth/70 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-5"
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="itineraryModalHeading"
        className="itinerary-modal-card animate-modal-pop w-full max-w-[820px] max-h-[90vh] rounded-t-[28px] sm:rounded-[28px] bg-cream border border-sage shadow-sheet flex flex-col overflow-hidden transition-colors duration-500"
      >
        {/* Top Modal Header */}
        <div className="no-print bg-earth text-cream px-5 sm:px-7 py-4 flex items-center justify-between gap-4 shrink-0">
          <div>
            <span className="px-2.5 py-0.5 rounded-full bg-sage text-earth text-[10px] font-bold uppercase tracking-wider">
              Custom Trip Planner
            </span>
            <h2 id="itineraryModalHeading" className="font-serif text-xl sm:text-2xl font-bold text-cream mt-0.5">
              Plan Your Nagcarlan Itinerary
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close itinerary planner"
            className="w-9 h-9 rounded-full bg-cream/15 text-cream border border-sage text-sm font-bold flex items-center justify-center hover:bg-cream/25 active:scale-95 transition shrink-0"
          >
            ✕
          </button>
        </div>

        {/* Clear 1 -> 2 -> Saved Stepper Bar */}
        <div className="no-print bg-white border-b border-sage px-4 sm:px-6 py-2.5 shrink-0">
          <div className="grid grid-cols-3 gap-2 p-1 rounded-2xl bg-cream border border-sage text-xs font-bold">
            <button
              type="button"
              onClick={() => setStep("setup")}
              className={`py-2 px-2 sm:px-3 rounded-xl transition flex items-center justify-center gap-1.5 ${
                step === "setup" ? "bg-earth text-cream shadow-sm" : "text-earth/75 hover:text-earth"
              }`}
            >
              <span className="w-5 h-5 rounded-full bg-moss text-white text-[10.5px] flex items-center justify-center shrink-0">1</span>
              <span className="truncate">Trip Setup</span>
            </button>

            <button
              type="button"
              disabled={!generated}
              onClick={() => generated && setStep("schedule")}
              className={`py-2 px-2 sm:px-3 rounded-xl transition flex items-center justify-center gap-1.5 disabled:opacity-40 ${
                step === "schedule" ? "bg-moss text-white shadow-sm" : "text-earth/75 hover:text-earth"
              }`}
            >
              <span className={`w-5 h-5 rounded-full text-[10.5px] flex items-center justify-center shrink-0 ${step === "schedule" ? "bg-white/25 text-white" : "bg-sage text-earth"}`}>2</span>
              <span className="truncate">Your Schedule</span>
            </button>

            <button
              type="button"
              onClick={() => setStep("saved")}
              className={`py-2 px-2 sm:px-3 rounded-xl transition flex items-center justify-center gap-1.5 ${
                step === "saved" ? "bg-earth text-cream shadow-sm" : "text-earth/75 hover:text-earth"
              }`}
            >
              <span className="truncate">Saved Trips</span>
              <span className={`px-1.5 py-0.5 rounded-full text-[10px] ${step === "saved" ? "bg-cream/20 text-cream" : "bg-white text-earth"}`}>
                {savedItineraries.length}
              </span>
            </button>
          </div>
        </div>

        {/* Scrollable Modal Body */}
        <div className="p-5 sm:p-6 overflow-y-auto flex-1 flex flex-col gap-5">
          {/* ==================== STEP 1: SIMPLE 3-CHOICE SETUP ==================== */}
          {step === "setup" && (
            <div className="flex flex-col gap-5">
              {/* Selected Stops Compact Preview */}
              <div className="rounded-2xl bg-white border border-sage p-4 flex flex-col gap-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-bold text-earth">
                    Selected Stops ({selectedPlacesPreview.length})
                  </span>
                  <button
                    type="button"
                    onClick={() => { onClose(); onJumpExplore(); }}
                    className="text-xs font-bold text-moss hover:underline"
                  >
                    + Pick More Places in Explore →
                  </button>
                </div>

                {selectedPlacesPreview.length === 0 ? (
                  <div className="rounded-xl bg-cream/90 border border-dashed border-sage px-4 py-3 flex flex-wrap items-center justify-between gap-2.5">
                    <p className="text-xs text-earth/80">
                      Your Trip Plan starts fresh and empty. Pick places in Explore to build your route.
                    </p>
                    <button
                      type="button"
                      onClick={() => { onClose(); onJumpExplore(); }}
                      className="px-3.5 py-1.5 rounded-full bg-moss text-white text-[11px] font-bold hover:brightness-95 transition shrink-0"
                    >
                      Browse Explore →
                    </button>
                  </div>
                ) : (
                  <div className="flex flex-wrap gap-1.5">
                    {selectedPlacesPreview.map((p) => (
                      <span
                        key={p.id}
                        className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-cream border border-sage text-[11px] font-semibold text-earth"
                      >
                        <CategoryIcon category={p.category} className="w-3 h-3 text-moss" />
                        <span>{p.name}</span>
                      </span>
                    ))}
                  </div>
                )}
              </div>

              {/* Choice 1: Starting Location */}
              <div className="rounded-2xl bg-white border border-sage p-4 sm:p-5 flex flex-col gap-2.5">
                <div className="flex items-center gap-2">
                  <span className="w-6 h-6 rounded-full bg-moss/15 text-moss text-xs font-extrabold flex items-center justify-center shrink-0">1</span>
                  <label htmlFor="itineraryOriginInput" className="text-sm font-bold text-earth">
                    Where are you coming from?
                  </label>
                </div>

                <input
                  id="itineraryOriginInput"
                  type="text"
                  value={originInput}
                  onChange={(e) => setOriginInput(e.target.value)}
                  placeholder="Type your city or town (e.g. San Pablo, Manila, Liliw...)"
                  className="w-full px-4 py-2.5 rounded-xl bg-cream border border-sage text-sm font-semibold text-earth placeholder:text-earth/45 focus:outline-none focus:border-moss focus:bg-white transition"
                />

                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap gap-1.5">
                    {quickOrigins.map((city) => (
                      <button
                        key={city}
                        type="button"
                        onClick={() => setOriginInput(city)}
                        className={`origin-pill px-3 py-1 rounded-full border border-sage text-[11px] font-semibold transition ${
                          originInput.trim().toLowerCase() === city.toLowerCase() ? "active" : ""
                        }`}
                      >
                        {city}
                      </button>
                    ))}
                  </div>
                  <span className="text-[11px] font-semibold text-moss">{resolvedOrigin.entryLabel}</span>
                </div>
              </div>

              {/* Choice 2: Schedule Style */}
              <div className="rounded-2xl bg-white border border-sage p-4 sm:p-5 flex flex-col gap-2.5">
                <div className="flex items-center gap-2">
                  <span className="w-6 h-6 rounded-full bg-moss/15 text-moss text-xs font-extrabold flex items-center justify-center shrink-0">2</span>
                  <span className="text-sm font-bold text-earth">Choose your schedule style</span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => setMode("SMART_TIME")}
                    className={`p-3.5 rounded-2xl border text-left transition ${
                      mode === "SMART_TIME"
                        ? "bg-moss/15 border-moss ring-2 ring-moss/45"
                        : "bg-cream/75 border-sage hover:border-moss"
                    }`}
                  >
                    <div className="font-serif text-base font-bold text-earth">⏰ Smart Time Schedule</div>
                    <p className="text-xs text-earth/75 mt-1">
                      Morning spots → Lunch → Sunset → 3 PM–12 AM Cafés.
                    </p>
                  </button>

                  <button
                    type="button"
                    onClick={() => setMode("NEAREST")}
                    className={`p-3.5 rounded-2xl border text-left transition ${
                      mode === "NEAREST"
                        ? "bg-moss/15 border-moss ring-2 ring-moss/45"
                        : "bg-cream/75 border-sage hover:border-moss"
                    }`}
                  >
                    <div className="font-serif text-base font-bold text-earth">📍 Nearest Route First</div>
                    <p className="text-xs text-earth/75 mt-1">
                      Starts with the closest stop along your road into Nagcarlan.
                    </p>
                  </button>
                </div>
              </div>

              {/* Choice 3: Trip Details */}
              <div className="rounded-2xl bg-white border border-sage p-4 sm:p-5 flex flex-col gap-2.5">
                <div className="flex items-center gap-2">
                  <span className="w-6 h-6 rounded-full bg-moss/15 text-moss text-xs font-extrabold flex items-center justify-center shrink-0">3</span>
                  <span className="text-sm font-bold text-earth">Trip details</span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <select
                    value={startTimeMins}
                    onChange={(e) => setStartTimeMins(Number(e.target.value))}
                    aria-label="Trip start time"
                    className="px-3.5 py-2.5 rounded-xl bg-cream border border-sage text-xs font-semibold text-earth focus:outline-none focus:border-moss"
                  >
                    {START_TIMES.map((st) => (
                      <option key={st.mins} value={st.mins}>Start: {st.label}</option>
                    ))}
                  </select>

                  <div className="grid grid-cols-3 gap-1 p-1 rounded-xl bg-cream border border-sage">
                    {[1, 2, 3].map((d) => (
                      <button
                        key={d}
                        type="button"
                        onClick={() => setDays(d)}
                        className={`py-1.5 rounded-lg text-xs font-bold transition ${days === d ? "bg-moss text-white" : "text-earth"}`}
                      >
                        {d}d
                      </button>
                    ))}
                  </div>

                  <input
                    type="text"
                    value={tripName}
                    onChange={(e) => setTripName(e.target.value)}
                    placeholder="Trip name"
                    className="px-3.5 py-2.5 rounded-xl bg-cream border border-sage text-xs font-semibold text-earth focus:outline-none focus:border-moss"
                  />
                </div>
              </div>

              {/* Primary Next-Step CTA */}
              <button
                type="button"
                onClick={handleGenerate}
                disabled={activeIds.length === 0}
                className="w-full py-3.5 px-6 rounded-full bg-moss text-white text-sm font-bold shadow-md hover:brightness-95 active:scale-[0.99] disabled:opacity-45 disabled:cursor-not-allowed transition"
              >
                Next: View My Schedule ({activeIds.length} {activeIds.length === 1 ? "Stop" : "Stops"}) →
              </button>
            </div>
          )}

          {/* ==================== STEP 2: GENERATED SCHEDULE + SHARE / PRINT / CHECKLIST ==================== */}
          {step === "schedule" && generated && (
            <div className="itinerary-print-area flex flex-col gap-4">
              {/* Action Bar */}
              <div className="no-print rounded-2xl bg-white border border-sage p-3.5 flex flex-wrap items-center justify-between gap-2.5">
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setStep("setup")}
                    className="px-3.5 py-1.5 rounded-full bg-cream border border-sage text-earth text-xs font-bold hover:bg-sage/45 transition"
                  >
                    ← Back
                  </button>
                  <div className="inline-flex p-0.5 rounded-full bg-cream border border-sage text-[11px] font-bold">
                    <button
                      type="button"
                      onClick={() => handleSwitchModeLive("SMART_TIME")}
                      className={`px-3 py-1 rounded-full transition ${mode === "SMART_TIME" ? "bg-moss text-white" : "text-earth"}`}
                    >
                      ⏰ Smart Time
                    </button>
                    <button
                      type="button"
                      onClick={() => handleSwitchModeLive("NEAREST")}
                      className={`px-3 py-1 rounded-full transition ${mode === "NEAREST" ? "bg-moss text-white" : "text-earth"}`}
                    >
                      📍 Nearest First
                    </button>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-1.5">
                  <button
                    type="button"
                    onClick={handleCopyShare}
                    className="px-3.5 py-1.5 rounded-full bg-moss text-white text-xs font-bold shadow-sm hover:brightness-95 transition"
                  >
                    📋 Copy for Chat
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowShareBox((v) => !v)}
                    className="px-3 py-1.5 rounded-full bg-cream border border-sage text-earth text-xs font-bold hover:bg-sage/45 transition"
                  >
                    {showShareBox ? "Hide Text" : "Preview"}
                  </button>
                  <button
                    type="button"
                    onClick={() => window.print()}
                    className="px-3.5 py-1.5 rounded-full bg-cream border border-sage text-earth text-xs font-bold hover:bg-sage/45 transition"
                  >
                    🖨️ Print / PDF
                  </button>
                  <button
                    type="button"
                    onClick={handleSaveTrip}
                    className="px-3.5 py-1.5 rounded-full bg-earth text-cream text-xs font-bold hover:brightness-110 transition"
                  >
                    💾 Save Trip
                  </button>
                </div>
              </div>

              {showShareBox && (
                <pre className="no-print whitespace-pre-wrap text-xs font-sans bg-white border border-moss/60 rounded-2xl p-4 text-earth leading-relaxed">
                  {formatShareText(tripName, generated)}
                </pre>
              )}

              {/* Compact Summary Banner */}
              <div className="print-card rounded-2xl bg-earth text-cream border border-sage p-5 flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h3 className="font-serif text-2xl font-bold text-cream leading-snug">{tripName}</h3>
                  <p className="text-xs text-sage mt-0.5">
                    From <strong className="text-cream">{generated.origin.userLocation}</strong> · {generated.origin.entryLabel}
                  </p>
                </div>

                <div className="flex items-center gap-2.5 text-center">
                  <div className="px-3.5 py-2 rounded-xl bg-cream/15 border border-sage/35">
                    <span className="block text-[9.5px] text-sage uppercase">Distance</span>
                    <strong className="font-serif text-sm text-cream">{generated.totalDistanceKm} km</strong>
                  </div>
                  <div className="px-3.5 py-2 rounded-xl bg-cream/15 border border-sage/35">
                    <span className="block text-[9.5px] text-sage uppercase">Drive</span>
                    <strong className="font-serif text-sm text-cream">~{generated.totalDriveMinutes}m</strong>
                  </div>
                  <div className="no-print px-3.5 py-2 rounded-xl bg-moss text-white">
                    <span className="block text-[9.5px] uppercase opacity-90">Visited</span>
                    <strong className="font-serif text-sm">{visitedIds.length}/{totalStops}</strong>
                  </div>
                </div>
              </div>

              {/* Day-by-Day Scannable Stops */}
              {generated.dayGroups.map((group) => (
                <div key={group.day} className="flex flex-col gap-2.5">
                  <div className="flex items-center justify-between pb-1 border-b border-sage">
                    <span className="font-serif text-lg font-bold text-earth">Day {group.day}</span>
                    <span className="inline-flex items-center gap-1 text-xs font-bold text-moss">
                      <ClockIcon className="w-3.5 h-3.5" />
                      <span>{group.rangeLabel}</span>
                    </span>
                  </div>

                  {group.stops.map((leg) => {
                    const done = visitedIds.includes(leg.place.id);
                    return (
                      <div
                        key={leg.step}
                        className={`print-card rounded-2xl bg-white border p-3.5 sm:p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 transition ${
                          done ? "border-moss/60 opacity-70" : "border-sage"
                        }`}
                      >
                        <div className="flex items-center gap-3">
                          <button
                            type="button"
                            onClick={() => toggleVisited(leg.place.id)}
                            title="Check off as visited"
                            aria-label={`Mark ${leg.place.name} as visited`}
                            className={`no-print w-8 h-8 rounded-full border-2 flex items-center justify-center text-xs font-extrabold shrink-0 transition ${
                              done
                                ? "bg-moss border-moss text-white"
                                : "bg-cream border-sage text-earth hover:border-moss"
                            }`}
                          >
                            {done ? "✓" : leg.step}
                          </button>

                          <div>
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="px-2.5 py-0.5 rounded-full bg-moss text-white text-[11px] font-bold">
                                {leg.timeSlot}
                              </span>
                              <span className="text-[11px] font-semibold text-earth/70">{leg.place.category}</span>
                            </div>
                            <div className={`font-serif text-base sm:text-lg font-bold text-earth mt-0.5 ${done ? "line-through" : ""}`}>
                              {leg.place.name}
                            </div>
                            <div className="text-xs text-earth/75">
                              {leg.place.barangay} · From {leg.fromLabel}
                            </div>
                          </div>
                        </div>

                        <div className="flex sm:flex-col items-center sm:items-end justify-between gap-1 shrink-0">
                          <span className="px-3 py-1 rounded-full bg-sage/65 text-earth text-[11px] font-bold">
                            🚗 {leg.distanceKm} km · ~{leg.driveMins}m
                          </span>
                          <span className="text-[11px] font-semibold text-moss">
                            {leg.isMatch ? "✓ Matches Best Time" : `Best: ${leg.place.bestTimeShort || leg.place.bestTime}`}
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              ))}
            </div>
          )}

          {/* ==================== STEP 3: SAVED TRIPS MANAGER ==================== */}
          {step === "saved" && (
            <div className="flex flex-col gap-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h3 className="font-serif text-xl font-bold text-earth">
                    Your Saved Itineraries ({savedItineraries.length})
                  </h3>
                  <p className="text-xs text-earth/75">
                    Re-open any saved trip to view its schedule, copy for chat, print, or check off stops.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setStep("setup")}
                  className="px-4 py-2 rounded-full bg-moss text-white text-xs font-bold shadow-sm hover:brightness-95 transition"
                >
                  + Plan New Trip
                </button>
              </div>

              {savedItineraries.length === 0 ? (
                <div className="rounded-2xl bg-white border border-sage p-8 text-center">
                  <div className="font-serif text-lg font-bold text-earth">No saved trips yet</div>
                  <p className="text-xs text-earth/70 mt-1">
                    Generate a schedule in Step 1 and click "Save Trip" to store it here.
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  {savedItineraries.map((t) => (
                    <div
                      key={t.id}
                      className="rounded-2xl bg-white border border-sage p-4 flex flex-col justify-between gap-3 shadow-card"
                    >
                      <div>
                        <span className="text-[10.5px] font-bold text-moss">
                          {t.mode === "NEAREST" ? "📍 Nearest First" : "⏰ Smart Time"} · {t.days || 1}{" "}
                          {(t.days || 1) === 1 ? "Day" : "Days"}
                        </span>
                        <div className="font-serif text-lg font-bold text-earth mt-0.5">{t.tripName}</div>
                        <div className="text-xs text-earth/75 mt-0.5">
                          From {t.originInput || "San Pablo City"} · {t.stopsCount || (t.selectedIds?.length || 0)} stops
                          {t.totalDistanceKm ? ` · ${t.totalDistanceKm} km` : ""}
                        </div>
                      </div>

                      <div className="flex items-center justify-between pt-2.5 border-t border-sage/75 text-xs">
                        <button
                          type="button"
                          onClick={() => handleOpenSaved(t)}
                          className="px-4 py-1.5 rounded-full bg-moss text-white font-bold hover:brightness-95 transition"
                        >
                          Open →
                        </button>
                        <button
                          type="button"
                          onClick={() => onDeleteItinerary(t.id)}
                          className="text-earth/70 hover:text-earth font-bold hover:underline"
                        >
                          Delete
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
