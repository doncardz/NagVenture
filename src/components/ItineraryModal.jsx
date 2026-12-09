/* ==========================================================================
   NagVenture — Map-Free Custom Itinerary Modal (Fee-Free Nearest-Stop Ordering)
   ========================================================================== */
window.NV = window.NV || {};

window.NV.ItineraryModal = function ItineraryModal({
  open,
  onClose,
  origins,
  selectedIds,
  onSaveItinerary,
  generateItineraryFn,
}) {
  const { ClockIcon, CalendarIcon } = window.NV;
  const [originCode, setOriginCode] = React.useState("SAN_PABLO");
  const [days, setDays] = React.useState(1);
  const [tripName, setTripName] = React.useState("Nagcarlan Custom Trip");
  const [travelerName, setTravelerName] = React.useState("Carlo & Friends");
  const [plan, setPlan] = React.useState(null);

  React.useEffect(() => {
    if (!open) return;
    let active = true;
    generateItineraryFn(selectedIds, originCode, days).then((res) => {
      if (active) setPlan(res);
    });
    const onKey = (e) => { if (e.key === "Escape") onClose(); };
    window.addEventListener("keydown", onKey);
    return () => { active = false; window.removeEventListener("keydown", onKey); };
  }, [open, selectedIds, originCode, days, generateItineraryFn, onClose]);

  if (!open) return null;

  const handleSave = async (e) => {
    e.preventDefault();
    await onSaveItinerary({
      id: Date.now(),
      tripName: tripName.trim() || "Nagcarlan Custom Trip",
      travelerName: travelerName.trim() || "Guest Visitor",
      originCode,
      days,
      stopsCount: selectedIds.length,
    });
  };

  return (
    <div
      id="itineraryModalBackdrop"
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
      className="fixed inset-0 z-50 bg-earth/70 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-5"
    >
      <div role="dialog" aria-modal="true" className="animate-modal-pop w-full max-w-[740px] max-h-[90vh] rounded-t-[28px] sm:rounded-[28px] bg-cream border border-sage shadow-sheet flex flex-col overflow-hidden">
        <div className="bg-earth text-cream px-6 sm:px-7 py-5 flex items-center justify-between gap-4">
          <div>
            <span className="px-3 py-0.5 rounded-full bg-sage text-earth text-[10px] font-bold uppercase tracking-wider">Custom Trip Summary</span>
            <h2 className="font-serif text-2xl font-bold text-cream mt-1">Your Nagcarlan Itinerary</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close itinerary modal"
            className="w-9 h-9 rounded-full bg-cream/15 text-cream border border-sage text-sm font-bold flex items-center justify-center hover:bg-cream/25 transition"
          >
            ✕
          </button>
        </div>

        {/* Origin & Days Selector Bar */}
        <div className="bg-cream border-b border-sage px-6 sm:px-7 py-4 flex flex-col gap-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <strong className="font-serif text-base text-earth mr-1.5">Saan ka galing?</strong>
              <span className="text-xs text-earth/75">(Unahin ang pinakamalapit na madadaanan)</span>
            </div>
            <div className="inline-flex items-center gap-1 p-1 rounded-full bg-white border border-sage">
              {[1, 2, 3].map((d) => (
                <button
                  key={d}
                  type="button"
                  onClick={() => setDays(d)}
                  className={`px-3 py-1 rounded-full text-[11px] font-bold transition ${days === d ? "bg-moss text-white" : "text-earth hover:bg-cream"}`}
                >
                  {d} {d === 1 ? "Day" : "Days"}
                </button>
              ))}
            </div>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {origins.map((o) => (
              <button
                key={o.code}
                type="button"
                onClick={() => setOriginCode(o.code)}
                className={`origin-pill px-3.5 py-1.5 rounded-full border border-sage text-xs font-semibold transition ${originCode === o.code ? "active" : ""}`}
              >
                {o.label}
              </button>
            ))}
          </div>
        </div>

        {/* Scrollable Itinerary Body */}
        <div className="p-6 overflow-y-auto flex flex-col gap-5">
          {plan && (
            <div className="rounded-2xl bg-earth text-cream p-5 flex flex-col gap-2">
              <div className="text-xs font-bold text-sage">Origin: {plan.origin.label}</div>
              <div className="text-xs text-cream/85">{plan.origin.highwayHint}</div>
              <div className="grid grid-cols-3 gap-2.5 pt-2">
                <div className="rounded-xl bg-cream/10 p-2.5 text-center">
                  <span className="block text-[10px] text-sage">Total Distance</span>
                  <strong className="font-serif text-base text-cream">{plan.totalDistanceKm} km</strong>
                </div>
                <div className="rounded-xl bg-cream/10 p-2.5 text-center">
                  <span className="block text-[10px] text-sage">Est. Drive</span>
                  <strong className="font-serif text-base text-cream">~{plan.totalDriveMinutes} min</strong>
                </div>
                <div className="rounded-xl bg-cream/10 p-2.5 text-center">
                  <span className="block text-[10px] text-sage">Planned Stops</span>
                  <strong className="font-serif text-base text-cream">
                    {selectedIds.length} {selectedIds.length === 1 ? "Stop" : "Stops"}
                  </strong>
                </div>
              </div>
            </div>
          )}

          <div>
            <div className="text-[11px] font-bold uppercase tracking-wider text-earth/75 mb-2.5">
              Suggested Stop Order (Pinakamalapit Muna)
            </div>
            {!plan || plan.dayGroups.length === 0 ? (
              <div className="rounded-2xl bg-white border border-sage p-4 text-xs text-earth/75 text-center">
                Select at least one stop in your Trip Plan to view your ordered itinerary.
              </div>
            ) : (
              <div className="flex flex-col gap-4">
                {plan.dayGroups.map((group) => (
                  <div key={group.day} className="flex flex-col gap-2">
                    {days > 1 && (
                      <span className="text-[11px] font-bold uppercase tracking-wider text-moss">
                        Day {group.day}
                      </span>
                    )}
                    {group.stops.map((leg) => (
                      <div key={leg.step} className="rounded-2xl bg-white border border-sage p-3.5">
                        <div className="flex items-center justify-between gap-3">
                          <div className="flex items-center gap-2.5">
                            <span className="w-6 h-6 rounded-full bg-moss text-white text-[11px] font-extrabold flex items-center justify-center shrink-0">
                              {leg.step}
                            </span>
                            <span className="font-serif text-sm font-bold text-earth">{leg.place.name}</span>
                          </div>
                          <span className="px-2.5 py-0.5 rounded-full bg-sage/65 text-earth text-[11px] font-bold shrink-0">
                            {leg.distanceFromPreviousKm} km · ~{leg.estimatedDriveMinutes}m
                          </span>
                        </div>
                        <div className="text-[11px] text-earth/75 pl-8 mt-1">{leg.directionHint}</div>
                        {(leg.place.bestTime || leg.place.bestMonth) && (
                          <div className="flex flex-wrap items-center gap-3 pl-8 mt-1.5 text-[11px] font-semibold text-moss">
                            {leg.place.bestTime && (
                              <span className="inline-flex items-center gap-1">
                                <ClockIcon className="w-3 h-3" />
                                <span>Best time: {leg.place.bestTime}</span>
                              </span>
                            )}
                            {leg.place.bestMonth && (
                              <span className="inline-flex items-center gap-1 text-earth/75">
                                <CalendarIcon className="w-3 h-3 text-moss" />
                                <span>{leg.place.bestMonth}</span>
                              </span>
                            )}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                ))}
              </div>
            )}
          </div>

          <form onSubmit={handleSave} className="pt-4 border-t border-sage flex flex-col gap-3">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <input
                type="text"
                value={tripName}
                onChange={(e) => setTripName(e.target.value)}
                placeholder="Trip Name"
                className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-sage text-xs text-earth focus:outline-none focus:border-moss"
              />
              <input
                type="text"
                value={travelerName}
                onChange={(e) => setTravelerName(e.target.value)}
                placeholder="Traveler Name"
                className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-sage text-xs text-earth focus:outline-none focus:border-moss"
              />
            </div>
            <button type="submit" className="w-full py-3.5 rounded-full bg-moss text-white text-sm font-bold shadow hover:brightness-95 transition">
              Save Custom Itinerary →
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};
