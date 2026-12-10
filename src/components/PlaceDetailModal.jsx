/* ==========================================================================
   NagVenture — Scrollable Detail Modal (max-h-[85vh]) + Best Time/Month + Mini Gallery
   ========================================================================== */
window.NV = window.NV || {};

window.NV.PlaceDetailModal = function PlaceDetailModal({
  place,
  inPlan,
  onClose,
  onTogglePlan,
  fallbackImg,
}) {
  const { CategoryIcon, TrophyIcon, ClockIcon, CalendarIcon } = window.NV;
  // null = show the place's main cover image; 0..2 = preview that Mini Gallery extra photo
  const [selectedGalleryIdx, setSelectedGalleryIdx] = React.useState(null);
  const [isOpen, setIsOpen] = React.useState(false);

  const gallery = React.useMemo(() => {
    if (!place || !Array.isArray(place.gallery)) return [];
    return place.gallery;
  }, [place]);

  React.useEffect(() => {
    if (!place) return;
    setSelectedGalleryIdx(null);
    const raf = requestAnimationFrame(() => setIsOpen(true));
    const onKey = (e) => {
      if (e.key === "Escape") handleClose();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("keydown", onKey);
    };
  }, [place]);

  if (!place) return null;

  const isViewingExtra = selectedGalleryIdx !== null && Boolean(gallery[selectedGalleryIdx]);
  const activePhoto = isViewingExtra
    ? gallery[selectedGalleryIdx]
    : { url: place.image, caption: "Cover Photo", pos: place.photoPos || "center center" };
  const hasRank = place.rank === 1 || place.rank === 2 || place.rank === 3;

  const handleClose = () => {
    setIsOpen(false);
    setTimeout(onClose, 240);
  };

  return (
    <div
      id="detailModalBackdrop"
      onClick={(e) => { if (e.target === e.currentTarget) handleClose(); }}
      className={`modal-backdrop-shell fixed inset-0 z-50 bg-earth/65 backdrop-blur-md flex items-end sm:items-center justify-center p-0 sm:p-5 ${isOpen ? "is-open" : ""}`}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="detailModalTitle"
        className="modal-card-spring w-full max-w-[740px] max-h-[85vh] overflow-y-auto rounded-t-[30px] sm:rounded-[30px] bg-white/95 backdrop-blur-xl border border-sage shadow-sheet transition-colors duration-500"
      >
        {/* Main Hero Image Preview Area */}
        <div className="relative h-[196px] sm:h-[290px] bg-earth overflow-hidden shrink-0">
          <img
            key={activePhoto.url + String(selectedGalleryIdx)}
            src={activePhoto.url}
            alt={activePhoto.caption || place.name}
            referrerPolicy="no-referrer"
            style={{ objectPosition: activePhoto.pos || place.photoPos || "center center" }}
            onError={(e) => { e.currentTarget.onerror = null; e.currentTarget.src = fallbackImg; }}
            className="modal-hero-img modal-photo-fade w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-earth/80 via-earth/15 to-earth/30 pointer-events-none" />

          {/* Top Left: Small Trophy Rank Badge + Category Identity Pill | Top Right: Close */}
          <div className="absolute top-4 inset-x-4 flex items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              {hasRank && (
                <span className={`rank-badge-${place.rank} inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-extrabold`}>
                  <TrophyIcon className="w-3.5 h-3.5" />
                  <span>#{place.rank} Top {place.category}</span>
                </span>
              )}
              <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white/90 backdrop-blur-md text-earth border border-sage text-xs font-bold shadow">
                <CategoryIcon category={place.category} />
                <span>{place.category}</span>
              </span>
            </div>

            <button
              type="button"
              id="closeDetailModal"
              onClick={handleClose}
              aria-label="Close place details"
              className="w-9 h-9 rounded-full bg-earth/85 backdrop-blur-md text-cream border border-sage text-sm font-bold flex items-center justify-center hover:bg-earth active:scale-95 transition"
            >
              ✕
            </button>
          </div>

          {/* Bottom Title + Active Photo Caption / Back to Cover Pill */}
          <div className="absolute bottom-4 inset-x-6 flex flex-wrap items-end justify-between gap-3">
            <div>
              <h2 id="detailModalTitle" className="font-serif text-2xl sm:text-3xl font-bold text-white drop-shadow leading-tight">
                {place.name}
              </h2>
              <p className="text-xs font-medium text-cream/90 mt-0.5 drop-shadow-sm">
                {place.barangay} · {place.routeZone}
              </p>
            </div>

            <div className="flex items-center gap-2">
              {isViewingExtra ? (
                <React.Fragment>
                  <span className="px-3 py-1 rounded-full bg-earth/70 backdrop-blur-md border border-cream/30 text-[11px] font-semibold text-cream">
                    {activePhoto.caption} ({selectedGalleryIdx + 1}/{gallery.length})
                  </span>
                  <button
                    type="button"
                    onClick={() => setSelectedGalleryIdx(null)}
                    className="px-3 py-1 rounded-full bg-white/90 text-earth border border-sage text-[11px] font-bold hover:bg-cream active:scale-95 transition shadow"
                  >
                    ← Cover
                  </button>
                </React.Fragment>
              ) : (
                <span className="px-3 py-1 rounded-full bg-earth/65 backdrop-blur-md border border-cream/30 text-[11px] font-semibold text-cream">
                  Cover Photo
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Smoothly Scrollable Body Content */}
        <div className="p-6 sm:p-7 flex flex-col gap-5">
          {/* 1. Description */}
          <p className="modal-stagger-1 text-sm text-earth/90 leading-relaxed">{place.description}</p>

          {/* 2. Scenic Highlight / Category-Specific Highlight Banner */}
          <div className="modal-stagger-1 rounded-2xl bg-moss/15 border border-moss/40 px-4 py-3.5 flex items-start gap-3">
            <span className="w-9 h-9 rounded-xl bg-moss text-white flex items-center justify-center shrink-0 mt-0.5 shadow-sm">
              <CategoryIcon category={place.category} className="w-4 h-4" />
            </span>
            <div className="min-w-0">
              <div className="text-[10.5px] font-bold uppercase tracking-wider text-moss">
                {place.highlightLabel}
              </div>
              <div className="text-xs sm:text-[13.5px] font-semibold text-earth leading-relaxed mt-1">
                {place.highlightValue}
              </div>
            </div>
          </div>

          {/* 3 & 4. Best Time to Visit + Best Month to Visit (Generous 2-Column Layout) */}
          <div className="modal-stagger-2 grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="rounded-2xl bg-cream/75 border border-sage p-4">
              <div className="inline-flex items-center gap-1.5 text-[10.5px] font-bold uppercase tracking-wider text-moss">
                <ClockIcon className="w-3.5 h-3.5" />
                <span>Best Time to Visit</span>
              </div>
              <p className="text-xs sm:text-[13px] font-medium text-earth leading-relaxed mt-1.5">
                {place.bestTime || "8:00 AM – 4:00 PM"}
              </p>
            </div>
            <div className="rounded-2xl bg-cream/75 border border-sage p-4">
              <div className="inline-flex items-center gap-1.5 text-[10.5px] font-bold uppercase tracking-wider text-moss">
                <CalendarIcon className="w-3.5 h-3.5" />
                <span>Best Month to Visit</span>
              </div>
              <p className="text-xs sm:text-[13px] font-medium text-earth leading-relaxed mt-1.5">
                {place.bestMonth || "Nov – May"}
              </p>
            </div>
          </div>

          {/* 5. What to Expect (Numbered List when provided, clean paragraph fallback otherwise) */}
          <div className="modal-stagger-2 rounded-2xl bg-cream/90 border border-sage p-4 sm:p-5">
            <div className="text-[11px] font-bold uppercase tracking-wider text-moss mb-2">
              ✦ What to Expect
            </div>
            {Array.isArray(place.expectationList) && place.expectationList.length > 0 ? (
              <ol className="flex flex-col gap-2.5">
                {place.expectationList.map((item, idx) => (
                  <li key={idx} className="flex items-start gap-2.5 text-xs sm:text-[13px] text-earth leading-relaxed">
                    <span className="w-5 h-5 rounded-full bg-moss text-white text-[10.5px] font-bold flex items-center justify-center shrink-0 mt-0.5">
                      {idx + 1}
                    </span>
                    <span>{item}</span>
                  </li>
                ))}
              </ol>
            ) : (
              <p className="text-xs sm:text-[13px] text-earth leading-relaxed">{place.expectation}</p>
            )}
          </div>

          {/* Interactive Mini Gallery Section — Strictly Extra Photos of This Spot */}
          {gallery.length > 0 && (
            <div className="modal-stagger-3 pt-1">
              <div className="flex items-center justify-between mb-2.5">
                <span className="text-[11px] font-bold uppercase tracking-wider text-earth/80">
                  Mini Gallery · Tap photo to preview
                </span>
                <span className="text-[11px] font-semibold text-moss">
                  {gallery.length} {gallery.length === 1 ? "photo" : "photos"}
                </span>
              </div>

              <div className={`grid gap-3 ${
                gallery.length === 1
                  ? "grid-cols-1"
                  : gallery.length === 2
                  ? "grid-cols-2"
                  : gallery.length >= 4
                  ? "grid-cols-2 sm:grid-cols-4"
                  : "grid-cols-3"
              }`}>
                {gallery.map((item, idx) => {
                  const isSelected = idx === selectedGalleryIdx;
                  return (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => setSelectedGalleryIdx(isSelected ? null : idx)}
                      className={`group relative rounded-2xl overflow-hidden border text-left transition-all duration-200 focus:outline-none ${
                        isSelected
                          ? "border-moss ring-2 ring-moss/75 scale-[0.98] shadow-md"
                          : "border-sage opacity-85 hover:opacity-100 hover:border-moss"
                      }`}
                    >
                      <div className="relative h-[86px] sm:h-[98px] w-full bg-earth overflow-hidden">
                        <img
                          src={item.url}
                          alt={item.caption || `${place.name} photo ${idx + 1}`}
                          referrerPolicy="no-referrer"
                          style={{ objectPosition: item.pos || "center center" }}
                          onError={(e) => { e.currentTarget.onerror = null; e.currentTarget.src = fallbackImg; }}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                        />
                        {isSelected && (
                          <span className="absolute top-1.5 right-1.5 px-2 py-0.5 rounded-full bg-moss text-white text-[9.5px] font-bold shadow">
                            Viewing
                          </span>
                        )}
                      </div>
                      <div className="px-2.5 py-1.5 bg-cream text-[10.5px] font-semibold text-earth truncate">
                        {item.caption || `View ${idx + 1}`}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Footer Action Bar (Recommended Visit Window — ZERO Fees) */}
          <div className="modal-stagger-4 rounded-2xl bg-cream border border-sage p-4 flex flex-wrap items-center justify-between gap-4">
            <div className="min-w-0 flex-1">
              <div className="text-[11px] font-semibold uppercase tracking-wider text-earth/70">Recommended Visit Window</div>
              <div className="font-serif text-base sm:text-lg font-bold text-earth mt-0.5">
                {place.bestTimeShort || place.bestTime || "8:00 AM – 4:00 PM"}
              </div>
              <div className="text-xs font-medium text-moss truncate">
                {place.bestMonthShort || place.bestMonth || "Nov – May"} · {place.barangay}
              </div>
            </div>

            <button
              type="button"
              onClick={() => {
                onTogglePlan(place.id);
                handleClose();
              }}
              className={
                inPlan
                  ? "px-6 py-3 rounded-full bg-sage text-earth text-xs font-bold hover:brightness-95 active:scale-95 transition"
                  : "px-6 py-3 rounded-full bg-moss text-white text-xs font-bold shadow hover:brightness-95 active:scale-95 transition"
              }
            >
              {inPlan ? "Remove from Plan" : "+ Add to Plan"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
