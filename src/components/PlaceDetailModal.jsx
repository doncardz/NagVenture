/* ==========================================================================
   NagVenture — Scrollable Detail Modal (max-h-[85vh]) + Interactive Mini Gallery
   ========================================================================== */
window.NV = window.NV || {};

window.NV.PlaceDetailModal = function PlaceDetailModal({
  place,
  inPlan,
  onClose,
  onTogglePlan,
  fallbackImg,
}) {
  const { CategoryIcon } = window.NV;
  // null = show the place's main cover image; 0..2 = preview that Mini Gallery extra photo
  const [selectedGalleryIdx, setSelectedGalleryIdx] = React.useState(null);
  const [isOpen, setIsOpen] = React.useState(false);

  const gallery = React.useMemo(() => {
    if (!place || !Array.isArray(place.gallery)) return [];
    return place.gallery.slice(0, 3);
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
        {/* Main Hero Image Preview Area (Starts on Cover Photo; updates when tapping Mini Gallery photos) */}
        <div className="relative h-[250px] sm:h-[290px] bg-earth overflow-hidden shrink-0">
          <img
            key={activePhoto.url + String(selectedGalleryIdx)}
            src={activePhoto.url}
            alt={activePhoto.caption || place.name}
            style={{ objectPosition: activePhoto.pos || place.photoPos || "center center" }}
            onError={(e) => { e.currentTarget.onerror = null; e.currentTarget.src = fallbackImg; }}
            className="modal-hero-img modal-photo-fade w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-earth/80 via-earth/15 to-earth/30 pointer-events-none" />

          {/* Top Frosted Category Identity Badge + Fee Pill + Close Button */}
          <div className="absolute top-4 inset-x-4 flex items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white/90 backdrop-blur-md text-earth border border-sage text-xs font-bold shadow">
                <CategoryIcon category={place.category} />
                <span>{place.category}</span>
              </span>
              <span className="px-3.5 py-1.5 rounded-full bg-earth/82 backdrop-blur-md text-cream border border-sage/60 text-xs font-bold shadow">
                {place.fee === "TBA" ? "Entrance: TBA" : place.feeNote ? `${place.fee} · Env. Fee` : place.fee}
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
                {place.openingHours ? `${place.barangay} · ${place.openingHours}` : place.barangay}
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
          {/* Category-Specific Highlight Banner */}
          <div className="modal-stagger-1 rounded-2xl bg-moss/15 border border-moss/40 px-4 py-3.5 flex items-start gap-3">
            <span className="w-9 h-9 rounded-xl bg-moss text-white flex items-center justify-center shrink-0 mt-0.5 shadow-sm">
              <CategoryIcon category={place.category} className="w-4 h-4" />
            </span>
            <div>
              <div className="text-[10.5px] font-bold uppercase tracking-wider text-moss">
                {place.highlightLabel}
              </div>
              <div className="font-serif text-base sm:text-lg font-bold text-earth leading-snug mt-0.5">
                {place.highlightValue}
              </div>
            </div>
          </div>

          <p className="modal-stagger-1 text-sm text-earth/85 leading-relaxed">{place.description}</p>

          {/* What Visitors Can Expect */}
          <div className="modal-stagger-2 rounded-2xl bg-cream/90 border border-sage p-4">
            <div className="text-[11px] font-bold uppercase tracking-wider text-moss mb-1">
              ✦ What Visitors Can Expect Here
            </div>
            <p className="text-xs sm:text-[13px] text-earth leading-relaxed">{place.expectation}</p>
          </div>

          {/* Structured Visitor Info Tiles (Omits Opening Hours when open anytime) */}
          <div className={`modal-stagger-3 grid gap-2.5 ${place.openingHours ? "grid-cols-2 sm:grid-cols-4" : "grid-cols-1 sm:grid-cols-3"}`}>
            <div className="rounded-2xl bg-cream/75 border border-sage p-3">
              <div className="text-[10.5px] text-earth/70">Fee / Rate</div>
              <div className="text-xs font-bold text-earth mt-0.5">{place.fee}</div>
              {place.feeNote && (
                <div className="text-[10.5px] text-moss font-medium leading-snug mt-0.5">{place.feeNote}</div>
              )}
            </div>
            <div className="rounded-2xl bg-cream/75 border border-sage p-3">
              <div className="text-[10.5px] text-earth/70">Route Zone</div>
              <div className="text-xs font-bold text-earth mt-0.5">{place.routeZone}</div>
            </div>
            {place.openingHours && (
              <div className="rounded-2xl bg-cream/75 border border-sage p-3">
                <div className="text-[10.5px] text-earth/70">Opening Hours</div>
                <div className="text-xs font-bold text-earth mt-0.5">{place.openingHours}</div>
              </div>
            )}
            <div className="rounded-2xl bg-cream/75 border border-sage p-3">
              <div className="text-[10.5px] text-earth/70">Category</div>
              <div className="text-xs font-bold text-earth mt-0.5">{place.category}</div>
            </div>
          </div>

          {/* Interactive Mini Gallery Section — Strictly 3 Extra Photos of This Spot */}
          {gallery.length > 0 && (
            <div className="modal-stagger-3 pt-1">
              <div className="flex items-center justify-between mb-2.5">
                <span className="text-[11px] font-bold uppercase tracking-wider text-earth/80">
                  Mini Gallery · Tap photo to preview
                </span>
                <span className="text-[11px] font-semibold text-moss">
                  {gallery.length} extra {gallery.length === 1 ? "photo" : "photos"}
                </span>
              </div>

              <div className="grid grid-cols-3 gap-3">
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

          {/* Footer Action Bar */}
          <div className="modal-stagger-4 rounded-2xl bg-cream border border-sage p-4 flex flex-wrap items-center justify-between gap-4">
            <div>
              <div className="text-[11px] font-semibold uppercase tracking-wider text-earth/70">Entrance / Rate</div>
              <div className="font-serif text-2xl font-bold text-earth">{place.fee}</div>
              {place.feeNote && (
                <div className="text-xs font-medium text-moss mt-0.5">{place.feeNote}</div>
              )}
              <div className="text-[11px] text-earth/75 mt-0.5">{place.category} · {place.barangay}</div>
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
