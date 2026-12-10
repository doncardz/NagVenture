/* ==========================================================================
   NagVenture — Home Tab (5-Slide Hero, Hover Flip+Confetti, Town History Spin, Traveler Preview)
   ========================================================================== */
window.NV = window.NV || {};

window.NV.HomeTab = function HomeTab({
  places,
  placesCount,
  selectedPlanCount,
  onSwitchTab,
  onJumpExploreCategory,
  onOpenDetail,
  onOpenItinerary,
  musicState,
  onToggleMusicMute,
  onChangeVolume,
  onSetAutoplay,
  onTryStartMusic,
  heroSlides,
  historyChapters,
  fallbackImg,
}) {
  const { BanderitasSvg, SpeakerIcon, RouletteSection } = window.NV;

  // --- 5-Slide Hero Slideshow (Auto-advances every 5 seconds with Ken Burns zoom) ---
  const [slideIdx, setSlideIdx] = React.useState(0);
  const slideTimerRef = React.useRef(null);

  const resetSlideTimer = React.useCallback(() => {
    clearInterval(slideTimerRef.current);
    slideTimerRef.current = setInterval(() => {
      setSlideIdx((prev) => (prev + 1) % heroSlides.length);
    }, 5000);
  }, [heroSlides.length]);

  React.useEffect(() => {
    resetSlideTimer();
    return () => clearInterval(slideTimerRef.current);
  }, [resetSlideTimer]);

  const handleSelectSlide = (idx) => {
    setSlideIdx(idx);
    resetSlideTimer();
  };

  // --- Speaker Widget Local Open/Close State ---
  const [controlsOpen, setControlsOpen] = React.useState(false);
  const [settingsOpen, setSettingsOpen] = React.useState(false);
  const musicWidgetRef = React.useRef(null);

  React.useEffect(() => {
    const onDocClick = (e) => {
      if (musicWidgetRef.current && !musicWidgetRef.current.contains(e.target)) {
        setSettingsOpen(false);
      }
    };
    document.addEventListener("click", onDocClick);
    return () => document.removeEventListener("click", onDocClick);
  }, []);

  // --- Festive Hover/Tap Confetti Burst & Touch Flip ---
  const [heroFlipped, setHeroFlipped] = React.useState(false);
  const confettiLayerRef = React.useRef(null);
  const lastBurstRef = React.useRef(0);

  const launchConfetti = React.useCallback((count = 22) => {
    const layer = confettiLayerRef.current;
    if (!layer) return;
    const now = performance.now();
    if (now - lastBurstRef.current < 350) return;
    lastBurstRef.current = now;

    const COLORS = ["#F5EECD", "#FFFFFF", "#C5C598", "#8D9059", "#E9DFAF"];
    for (let i = 0; i < count; i++) {
      const el = document.createElement("span");
      el.className = "confetti-piece";
      const isDot = i % 4 === 0;
      const w = isDot ? 6 + Math.random() * 4 : 7 + Math.random() * 7;
      const h = isDot ? w : 4 + Math.random() * 4;
      const dur = 750 + Math.random() * 420;
      el.style.setProperty("--ox", `${8 + Math.random() * 84}%`);
      el.style.setProperty("--oy", `${25 + Math.random() * 50}%`);
      el.style.setProperty("--w", `${w}px`);
      el.style.setProperty("--h", `${h}px`);
      el.style.setProperty("--r", isDot ? "999px" : "2px");
      el.style.setProperty("--c", COLORS[i % COLORS.length]);
      el.style.setProperty("--tx", `${(Math.random() - 0.5) * 180}px`);
      el.style.setProperty("--ty", `-${30 + Math.random() * 68}px`);
      el.style.setProperty("--rot", `${(Math.random() - 0.5) * 540}deg`);
      el.style.setProperty("--dur", `${dur}ms`);
      layer.appendChild(el);
      setTimeout(() => el.remove(), dur + 80);
    }
  }, []);

  React.useEffect(() => {
    const t = setTimeout(() => launchConfetti(16), 680);
    return () => clearTimeout(t);
  }, [launchConfetti]);

  // --- Home 3-Section Scroll-Story State ---
  const [activeSection, setActiveSection] = React.useState(0);
  const sectionRefs = React.useRef([]);
  const triggerEnterSpinRef = React.useRef(null);

  React.useEffect(() => {
    let ticking = false;
    let prevActive = 0;
    const update = () => {
      ticking = false;
      const mid = window.innerHeight * 0.5;
      let bestIdx = 0;
      let bestDist = Infinity;
      sectionRefs.current.forEach((sec, i) => {
        if (!sec) return;
        const r = sec.getBoundingClientRect();
        const dist = Math.abs(r.top + r.height * 0.5 - mid);
        if (dist < bestDist) {
          bestDist = dist;
          bestIdx = i;
        }
      });
      setActiveSection(bestIdx);
      if (bestIdx !== prevActive) {
        prevActive = bestIdx;
        if (bestIdx === 1 && triggerEnterSpinRef.current) {
          triggerEnterSpinRef.current();
        }
      }
    };
    const onScroll = () => {
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(update);
      }
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    update();
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  const scrollToSection = (idx) => {
    sectionRefs.current[idx]?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  // --- Town History Continuous Spin / 0.5s Decelerate / Click-to-Focus / Swipe Carousel ---
  const historyViewportRef = React.useRef(null);
  const historyTrackRef = React.useRef(null);
  const [historyDisplayIdx, setHistoryDisplayIdx] = React.useState(2);
  const historyApiRef = React.useRef({ stepCard: () => {}, jumpTo: () => {} });

  React.useEffect(() => {
    const viewport = historyViewportRef.current;
    const track = historyTrackRef.current;
    if (!viewport || !track) return;

    const allCards = Array.from(track.querySelectorAll(".history-card"));
    const baseCount = historyChapters.length;
    if (allCards.length < baseCount * 3) return;

    const CRUISE_SPEED = 24;
    const ENTER_SPEED = 480;
    const DECEL_MS = 500;
    const SETTLE_MS = 220;

    let mode = "cruising";
    let modeStart = performance.now();
    let speed = CRUISE_SPEED;
    let posX = 0;
    let focusedCard = null;
    let lastTime = performance.now();
    let lastIdx = -1;
    let rafId = 0;

    const getSetWidth = () => allCards[baseCount].offsetLeft - allCards[0].offsetLeft;
    const applyX = () => { track.style.transform = `translate3d(${posX}px, 0, 0)`; };

    const syncIndicator = (baseIdx) => {
      if (baseIdx === lastIdx) return;
      lastIdx = baseIdx;
      setHistoryDisplayIdx(baseIdx);
    };

    const closestCenterCard = () => {
      const mid = viewport.clientWidth / 2;
      return allCards.reduce((best, card) => {
        const dist = Math.abs(card.offsetLeft + card.offsetWidth / 2 + posX - mid);
        return dist < best.dist ? { card, dist } : best;
      }, { card: allCards[baseCount], dist: Infinity }).card;
    };

    const wrapLoop = () => {
      const w = getSetWidth();
      if (w <= 0) return;
      while (posX < -w * 1.55) posX += w;
      while (posX > -w * 0.45) posX -= w;
    };

    const clearFocus = () => {
      focusedCard = null;
      track.classList.remove("has-focus");
      allCards.forEach((c) => c.classList.remove("active"));
    };

    const resumeSlowSpin = () => {
      clearFocus();
      track.classList.remove("is-gliding");
      mode = "cruising";
      speed = 4;
      lastTime = performance.now();
    };

    const focusCard = (cardEl) => {
      if (!cardEl) return;
      mode = "focused";
      const w = getSetWidth();
      const domIdx = allCards.indexOf(cardEl);
      if (w > 0) {
        if (domIdx < baseCount) {
          posX -= w; track.classList.remove("is-gliding"); applyX(); void track.offsetWidth;
          cardEl = allCards[domIdx + baseCount];
        } else if (domIdx >= baseCount * 2) {
          posX += w; track.classList.remove("is-gliding"); applyX(); void track.offsetWidth;
          cardEl = allCards[domIdx - baseCount];
        }
      }
      focusedCard = cardEl;
      allCards.forEach((c) => c.classList.toggle("active", c === cardEl));
      track.classList.add("has-focus");
      syncIndicator(Number(cardEl.dataset.historyIndex) || 0);

      posX = viewport.clientWidth / 2 - (cardEl.offsetLeft + cardEl.offsetWidth / 2);
      requestAnimationFrame(() => { track.classList.add("is-gliding"); applyX(); });
    };

    triggerEnterSpinRef.current = () => {
      clearFocus();
      track.classList.remove("is-gliding");
      mode = "decelerating";
      modeStart = performance.now();
      speed = ENTER_SPEED;
      lastTime = performance.now();
    };

    const stepCard = (delta) => {
      const refIdx = allCards.indexOf(focusedCard || closestCenterCard());
      focusCard(allCards[Math.max(0, Math.min(allCards.length - 1, refIdx + delta))]);
    };

    historyApiRef.current = {
      stepCard,
      jumpTo: (baseIdx) => focusCard(allCards[baseCount + baseIdx]),
    };

    const cleanups = [];
    allCards.forEach((card) => {
      const onToggle = () => (mode === "focused" && focusedCard === card ? resumeSlowSpin() : focusCard(card));
      const onKey = (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); onToggle(); } };
      card.addEventListener("click", onToggle);
      card.addEventListener("keydown", onKey);
      cleanups.push(() => {
        card.removeEventListener("click", onToggle);
        card.removeEventListener("keydown", onKey);
      });
    });

    let touchStartX = 0;
    const onTouchStart = (e) => { touchStartX = e.touches[0].clientX; };
    const onTouchEnd = (e) => {
      const dx = e.changedTouches[0].clientX - touchStartX;
      if (Math.abs(dx) > 45) stepCard(dx < 0 ? 1 : -1);
    };
    viewport.addEventListener("touchstart", onTouchStart, { passive: true });
    viewport.addEventListener("touchend", onTouchEnd, { passive: true });

    const onResize = () => {
      if (mode === "focused" && focusedCard) {
        posX = viewport.clientWidth / 2 - (focusedCard.offsetLeft + focusedCard.offsetWidth / 2);
        track.classList.remove("is-gliding");
        applyX();
      }
    };
    window.addEventListener("resize", onResize);

    const tick = (now) => {
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;
      if (mode !== "focused") {
        if (mode === "decelerating") {
          const p = Math.min(1, (now - modeStart) / DECEL_MS);
          speed = ENTER_SPEED * Math.pow(1 - p, 3);
          posX -= speed * dt;
          wrapLoop(); applyX();
          if (p >= 1) { mode = "settling"; modeStart = now; speed = 0; }
        } else if (mode === "settling") {
          if (now - modeStart >= SETTLE_MS) { mode = "cruising"; speed = 0; }
        } else {
          speed += (CRUISE_SPEED - speed) * Math.min(1, dt * 3.5);
          posX -= speed * dt;
          wrapLoop(); applyX();
        }
        const center = closestCenterCard();
        if (center) syncIndicator(Number(center.dataset.historyIndex) || 0);
      }
      rafId = requestAnimationFrame(tick);
    };

    const initRaf = requestAnimationFrame(() => {
      const startCard = allCards[baseCount + 2];
      if (startCard) {
        posX = viewport.clientWidth / 2 - (startCard.offsetLeft + startCard.offsetWidth / 2);
        applyX();
      }
      rafId = requestAnimationFrame(tick);
    });

    return () => {
      cancelAnimationFrame(initRaf);
      cancelAnimationFrame(rafId);
      viewport.removeEventListener("touchstart", onTouchStart);
      viewport.removeEventListener("touchend", onTouchEnd);
      window.removeEventListener("resize", onResize);
      cleanups.forEach((fn) => fn());
    };
  }, [historyChapters]);

  const tripledChapters = React.useMemo(
    () => [...historyChapters, ...historyChapters, ...historyChapters],
    [historyChapters]
  );

  const sectionStateClass = (idx) =>
    activeSection === idx ? "is-in-view" : activeSection > idx ? "is-passed" : "is-upcoming";

  const activeSlide = heroSlides[slideIdx] || heroSlides[0];

  const previewCards = [
    {
      cat: "Resort",
      badge: "Cool Climate",
      badgeMoss: false,
      title: "Fresh Mountain Air & Springs",
      desc: "Crisp breezes from Mt. Banahaw and naturally ice-cold waterfalls and free-flowing spring resorts year-round.",
      tags: ["Bunga Twin Falls", "9 Spring Resorts"],
      cta: "Explore Resorts",
      img: "./images/bunga-falls.jpg",
      pos: "center 48%",
      icon: <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2"><path d="M12 2.69l5.66 5.66a8 8 0 1 1-11.31 0z" /></svg>,
    },
    {
      cat: "Tourist Spot",
      badge: "Living Heritage",
      badgeMoss: true,
      title: "Centuries of History",
      desc: "Step inside the 1845 Underground Cemetery, 1583 adobe parish church, Lake Yambo, and scenic Landing Point.",
      tags: ["Underground Cemetery", "Landing Point"],
      cta: "Explore Tourist Spots",
      img: "./images/nagcarlan-cemetery.jpg",
      pos: "center center",
      icon: <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2"><path d="M3 21h18" /><path d="M5 21V7l7-4 7 4v14" /><path d="M9 21v-6h6v6" /></svg>,
    },
    {
      cat: "Coffee Shop",
      badge: "Local Flavors",
      badgeMoss: false,
      title: "Barako & Upland Cafés",
      desc: "Discover 10 homegrown Nagcarlan coffee spots and local restaurants serving Barako brews, bulalo, and bistro bites.",
      tags: ["10 Local Cafés", "3 Restaurants"],
      cta: "Explore Coffee Shops",
      img: "https://images.unsplash.com/photo-1509042239860-f550ce710b93?auto=format&fit=crop&w=900&q=80",
      pos: "center center",
      icon: <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2"><path d="M18 8h1a4 4 0 0 1 0 8h-1" /><path d="M2 8h16v9a4 4 0 0 1-4 4H6a4 4 0 0 1-4-4V8z" /><line x1="6" y1="1" x2="6" y2="4" /><line x1="10" y1="1" x2="10" y2="4" /></svg>,
    },
    {
      cat: "All",
      badge: "Trip Planner",
      badgeMoss: true,
      title: "All-in-One Custom Itinerary",
      desc: "Spots are spread across 52 barangays—pick your favorites, preview their galleries, and order your whole trip easily.",
      tags: ["Pick & Compare", "Nearest-Stop Order"],
      cta: "Browse All Places",
      img: "./images/nagcarlan-sunset.jpg",
      pos: "center center",
      icon: <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" /></svg>,
    },
  ];

  return (
    <div className="tab-panel active">
      {/* Fixed Right-Side Section Progress Dots */}
      <nav id="homeStoryRail" className="story-rail" aria-label="Home sections">
        {["Welcome", "Town History", "Traveler Preview", "Saan Tayo?"].map((label, idx) => (
          <button
            key={label}
            type="button"
            onClick={() => scrollToSection(idx)}
            className={`story-rail-dot ${activeSection === idx ? "active" : ""}`}
            aria-label={`${label} Section`}
          >
            <span className="story-rail-label">{label}</span>
            <span className="story-rail-pip" />
          </button>
        ))}
      </nav>

      {/* ===== SECTION 1: 5-SLIDE FULL-SCREEN WELCOME HERO ===== */}
      <section
        id="home-welcome"
        ref={(el) => { sectionRefs.current[0] = el; }}
        className={`home-story-section welcome-section ${sectionStateClass(0)} relative min-h-[calc(100vh-70px)] w-full flex flex-col justify-between overflow-hidden bg-earth text-cream border-b-2 border-sage shadow-sheet`}
      >
        {/* 5 Iconic Nagcarlan Scenes (Crossfade + Subtle Ken Burns Slow Zoom) */}
        <div className="absolute inset-0 z-0" aria-hidden="true">
          {heroSlides.map((slide, idx) => (
            <div
              key={slide.id}
              className={`welcome-slide ${idx === slideIdx ? "active" : ""}`}
              style={{
                backgroundImage: `url('${slide.image}')`,
                backgroundPosition: slide.position || "center center",
              }}
            />
          ))}
        </div>

        <div className="welcome-scrim absolute inset-0 z-[1] pointer-events-none transition-colors duration-500" aria-hidden="true" />
        <BanderitasSvg />

        {/* Hero Content Row */}
        <div className="relative z-[3] flex-1 w-full px-4 sm:px-5 md:px-8 lg:px-12 pt-11 sm:pt-16 lg:pt-20 pb-3 sm:pb-6 lg:pb-8 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4 sm:gap-7 lg:gap-10">
          <div className="max-w-[740px] flex flex-col items-start gap-2.5 sm:gap-4 lg:gap-5">
            {/* Speaker + Volume + Autoplay Gear Widget */}
            <div ref={musicWidgetRef} id="musicWidget" className="hero-enter hero-enter-1 relative inline-flex flex-col items-start gap-2 z-10">
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  id="speakerTrigger"
                  onClick={() => {
                    const opening = !controlsOpen;
                    setControlsOpen(opening);
                    if (!opening) setSettingsOpen(false);
                    if (musicState.paused && musicState.autoPlay) onTryStartMusic();
                  }}
                  aria-label="Open music controls"
                  className={`speaker-trigger inline-flex items-center gap-1.5 sm:gap-2 px-3 sm:px-4 py-1.5 sm:py-2 rounded-full bg-sage text-earth text-[11px] sm:text-xs font-bold border border-white/50 shadow-md hover:bg-cream active:scale-95 transition ${!musicState.showOn ? "muted" : ""}`}
                >
                  <SpeakerIcon on={musicState.showOn} />
                  <span>{musicState.statusText}</span>
                </button>

                {controlsOpen && (
                  <div className="inline-flex items-center gap-2.5 px-3 py-1.5 rounded-full bg-earth/80 border border-sage backdrop-blur-md">
                    <button
                      type="button"
                      onClick={onToggleMusicMute}
                      className={`mini-mute-btn px-3 py-1 rounded-full bg-moss text-white text-[11px] font-bold ${musicState.isSilent && !musicState.waitingForGesture ? "is-muted" : ""}`}
                    >
                      {musicState.waitingForGesture ? "Play" : musicState.isSilent ? "Open" : "Mute"}
                    </button>
                    <input
                      type="range"
                      min="0"
                      max="1"
                      step="0.05"
                      value={musicState.volume}
                      onChange={(e) => onChangeVolume(parseFloat(e.target.value))}
                      aria-label="Music volume"
                      className="w-24 h-1.5 accent-moss cursor-pointer"
                    />
                    <button
                      type="button"
                      onClick={(e) => { e.stopPropagation(); setSettingsOpen((v) => !v); }}
                      title="Autoplay settings"
                      aria-label="Music autoplay settings"
                      className={`mini-gear-btn w-7 h-7 rounded-full bg-cream/15 border border-sage/70 text-cream hover:bg-cream/30 flex items-center justify-center transition ${settingsOpen ? "active" : ""}`}
                    >
                      <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round">
                        <circle cx="12" cy="12" r="3" />
                        <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z" />
                      </svg>
                    </button>
                  </div>
                )}
              </div>

              {settingsOpen && (
                <div id="musicSettingsPopover" className="absolute top-[calc(100%+8px)] left-0 w-[290px] rounded-2xl bg-white text-earth border border-sage p-4 shadow-sheet flex flex-col gap-3">
                  <div className="text-xs font-bold leading-relaxed">Automatically play the music while opening the web?</div>
                  <div className="grid grid-cols-2 gap-2">
                    <button type="button" onClick={() => onSetAutoplay(true)} className={`choice-btn py-2 px-3 rounded-full text-xs font-bold border border-sage transition ${musicState.autoPlay ? "active" : ""}`}>✓ Check</button>
                    <button type="button" onClick={() => onSetAutoplay(false)} className={`choice-btn py-2 px-3 rounded-full text-xs font-bold border border-sage transition ${!musicState.autoPlay ? "active" : ""}`}>✕ No</button>
                  </div>
                </div>
              )}
            </div>

            {/* Hover / Tap Flip-Down Festive Heading + Confetti Burst */}
            <div
              id="heroFlipHeading"
              tabIndex={0}
              onMouseEnter={() => launchConfetti(22)}
              onFocus={() => launchConfetti(18)}
              onClick={() => {
                setHeroFlipped((v) => !v);
                launchConfetti(20);
              }}
              aria-label="Mabuhay Nagcarlangin — Hover or tap to flip to Parine Na sa Nagcarlan"
              className={`festive-flip-wrap hero-enter hero-enter-2 ${heroFlipped ? "is-flipped" : ""}`}
            >
              <div ref={confettiLayerRef} className="confetti-layer" aria-hidden="true">
                <span className="ambient-confetti ac1" />
                <span className="ambient-confetti ac2" />
                <span className="ambient-confetti ac3" />
                <span className="ambient-confetti ac4" />
                <span className="ambient-confetti ac5" />
                <span className="ambient-confetti ac6" />
              </div>
              <div className="flip-stage">
                <div className="flip-card">
                  <h1 className="welcome-title flip-face flip-face-front">Mabuhay Nagcarlangin!</h1>
                  <span className="welcome-title flip-face flip-face-back" aria-hidden="true">Parine Na sa Nagcarlan!</span>
                </div>
              </div>
            </div>

            <p className="hero-enter hero-enter-3 text-[13px] sm:text-[15px] lg:text-[15.5px] text-cream/95 leading-snug sm:leading-relaxed drop-shadow-sm max-w-[640px]">
              Welcome to <strong className="text-white">NagVenture</strong>—your tourist itinerary planner designed to help you see all the best places you can visit in Nagcarlan, from scenic tourist spots and cozy coffee shops to natural spring resorts and local restaurants. <strong className="text-white">Parine Na!</strong>
            </p>

            <div className="hero-enter hero-enter-4 flex flex-wrap items-center gap-2 sm:gap-3 pt-0.5 sm:pt-1">
              <button
                type="button"
                onClick={() => onSwitchTab("explore")}
                className="px-4 sm:px-6 py-2 sm:py-3 rounded-full bg-moss text-white text-xs sm:text-sm font-bold shadow-md hover:brightness-95 active:scale-[0.98] transition"
              >
                Explore Places →
              </button>
              <button
                type="button"
                onClick={onOpenItinerary}
                className="px-4 sm:px-6 py-2 sm:py-3 rounded-full bg-cream/15 border border-sage text-cream text-xs sm:text-sm font-semibold hover:bg-cream/25 active:scale-[0.98] transition backdrop-blur-sm"
              >
                Create Itinerary
              </button>
            </div>
          </div>

          {/* Right Glass Card: Nagcarlan at a Glance (Compact 2x2 Grid on Mobile) */}
          <aside className="glance-card hero-enter-side w-full lg:w-[340px] shrink-0 rounded-2xl sm:rounded-3xl bg-earth/55 border border-sage/70 backdrop-blur-md p-3.5 sm:p-5 lg:p-6 shadow-sheet">
            <div className="text-[10px] sm:text-[11px] font-bold uppercase tracking-widest text-sage mb-2 sm:mb-3">Nagcarlan at a Glance</div>
            <div className="grid grid-cols-2 lg:block gap-2 sm:gap-2.5 lg:gap-0 lg:divide-y lg:divide-sage/30 text-xs">
              <div className="p-2 sm:p-3 lg:p-0 lg:py-2.5 rounded-xl sm:rounded-2xl lg:rounded-none bg-cream/10 lg:bg-transparent flex flex-col lg:flex-row lg:items-center lg:justify-between gap-0.5 sm:gap-1 lg:gap-3">
                <span className="text-sage text-[9px] sm:text-[10px] lg:text-xs uppercase lg:normal-case font-semibold lg:font-normal">Founded</span>
                <strong className="text-cream text-[11px] sm:text-xs">1571 (Spanish Era)</strong>
              </div>
              <div className="p-2 sm:p-3 lg:p-0 lg:py-2.5 rounded-xl sm:rounded-2xl lg:rounded-none bg-cream/10 lg:bg-transparent flex flex-col lg:flex-row lg:items-center lg:justify-between gap-0.5 sm:gap-1 lg:gap-3">
                <span className="text-sage text-[9px] sm:text-[10px] lg:text-xs uppercase lg:normal-case font-semibold lg:font-normal">Barangays</span>
                <strong className="text-cream text-[11px] sm:text-xs">52 Scenic Barangays</strong>
              </div>
              <div className="p-2 sm:p-3 lg:p-0 lg:py-2.5 rounded-xl sm:rounded-2xl lg:rounded-none bg-cream/10 lg:bg-transparent flex flex-col lg:flex-row lg:items-center lg:justify-between gap-0.5 sm:gap-1 lg:gap-3">
                <span className="text-sage text-[9px] sm:text-[10px] lg:text-xs uppercase lg:normal-case font-semibold lg:font-normal">Signature Fiesta</span>
                <strong className="text-cream text-[11px] sm:text-xs">Ana Kalang (Oct)</strong>
              </div>
              <div className="p-2 sm:p-3 lg:p-0 lg:pt-2.5 rounded-xl sm:rounded-2xl lg:rounded-none bg-cream/10 lg:bg-transparent flex flex-col lg:flex-row lg:items-center lg:justify-between gap-0.5 sm:gap-1 lg:gap-3">
                <span className="text-sage text-[9px] sm:text-[10px] lg:text-xs uppercase lg:normal-case font-semibold lg:font-normal">Landmark</span>
                <strong className="text-cream text-[11px] sm:text-xs">1845 Underground Cemetery</strong>
              </div>
            </div>
          </aside>
        </div>

        {/* Bottom Dynamic Landmark Label + Scroll Cue + 5 Clickable Slide Dots */}
        <div className="hero-enter hero-enter-footer relative z-[3] w-full px-4 sm:px-5 md:px-8 lg:px-12 pb-4 sm:pb-6 flex flex-wrap items-center justify-between gap-2.5 sm:gap-4">
          <span
            id="slideCaption"
            key={activeSlide.id}
            className="slide-caption-fade px-3 sm:px-4 py-1 sm:py-1.5 rounded-full bg-earth/65 border border-sage/60 text-cream text-[10px] sm:text-[11px] font-semibold uppercase tracking-wider backdrop-blur-md"
          >
            {activeSlide.label}
          </span>

          <button
            type="button"
            onClick={() => scrollToSection(1)}
            className="inline-flex items-center gap-1.5 sm:gap-2 px-3.5 sm:px-5 py-1.5 sm:py-2 rounded-full bg-cream/20 border border-cream/55 text-cream text-[11px] sm:text-xs font-bold backdrop-blur-md hover:bg-cream/30 hover:-translate-y-0.5 transition"
          >
            <span>Scroll to Town History</span>
            <span className="scroll-cue-arrow" aria-hidden="true">↓</span>
          </button>

          <div id="slideshowDots" className="flex items-center gap-2" aria-label="Welcome photo slideshow">
            {heroSlides.map((slide, idx) => (
              <button
                key={slide.id}
                type="button"
                onClick={() => handleSelectSlide(idx)}
                className={`slide-dot ${idx === slideIdx ? "active" : ""}`}
                aria-label={`Slide ${idx + 1}: ${slide.label}`}
              />
            ))}
          </div>
        </div>
      </section>

      {/* ===== SECTION 2: FULL-SCREEN TOWN HISTORY CAROUSEL ===== */}
      <section
        id="home-history"
        ref={(el) => { sectionRefs.current[1] = el; }}
        aria-label="Town History of Nagcarlan"
        className={`home-story-section history-section ${sectionStateClass(1)} w-full min-h-[calc(100vh-70px)] px-3.5 sm:px-5 md:px-8 lg:px-12 py-5 sm:py-8 flex flex-col justify-between gap-4 sm:gap-5`}
      >
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-3.5 sm:gap-5">
          <div className="max-w-[740px] flex flex-col items-start gap-1.5 sm:gap-2.5">
            <span className="px-3 py-0.5 sm:py-1 rounded-full bg-sage text-earth text-[10px] sm:text-[11px] font-bold">Town History · Est. 1571</span>
            <h2 className="font-serif text-2xl sm:text-3xl lg:text-4xl font-bold text-earth leading-tight">The Rich Heritage of Nagcarlan</h2>
            <p className="text-xs sm:text-sm lg:text-[15px] text-earth/80 leading-relaxed">
              Nestled between the cool foothills of Mt. Banahaw and Mt. Cristobal, Nagcarlan carries over four centuries of Laguna history, faith, and Filipino heroism. Click any chapter to pause &amp; focus—click again to spin.
            </p>
          </div>

          <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
            <span className="font-serif text-xs sm:text-sm font-bold text-earth px-3 sm:px-4 py-1.5 sm:py-2 rounded-full bg-white border border-sage shadow-card mr-0.5 sm:mr-1">
              {String(historyDisplayIdx + 1).padStart(2, "0")} / {String(historyChapters.length).padStart(2, "0")}
            </span>
            <button
              type="button"
              onClick={() => historyApiRef.current.stepCard(-1)}
              aria-label="Previous history card"
              className="w-9 h-9 sm:w-11 sm:h-11 rounded-full bg-white border border-sage text-earth shadow-card hover:bg-moss hover:text-white hover:border-moss active:scale-95 transition flex items-center justify-center"
            >
              <svg className="w-4 h-4 sm:w-5 sm:h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round"><polyline points="15 18 9 12 15 6" /></svg>
            </button>
            <button
              type="button"
              onClick={() => historyApiRef.current.stepCard(1)}
              aria-label="Next history card"
              className="w-9 h-9 sm:w-11 sm:h-11 rounded-full bg-white border border-sage text-earth shadow-card hover:bg-moss hover:text-white hover:border-moss active:scale-95 transition flex items-center justify-center"
            >
              <svg className="w-4 h-4 sm:w-5 sm:h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round"><polyline points="9 18 15 12 9 6" /></svg>
            </button>
          </div>
        </div>

        <div ref={historyViewportRef} className="relative w-full flex-1 flex items-center overflow-hidden py-4 sm:py-7">
          <div ref={historyTrackRef} className="history-carousel-track flex items-stretch gap-4 sm:gap-7">
            {tripledChapters.map((ch, idx) => {
              const baseIdx = idx % historyChapters.length;
              return (
                <article
                  key={`${ch.era}-${idx}`}
                  data-history-index={baseIdx}
                  tabIndex={0}
                  className="history-card rounded-[24px] bg-white border border-sage shadow-card overflow-hidden flex flex-col cursor-pointer"
                >
                  <div className="history-card-media relative h-[168px] overflow-hidden bg-earth shrink-0">
                    <img
                      src={ch.image}
                      alt={ch.title}
                      style={{ objectPosition: ch.position || "center center" }}
                      onError={(e) => { e.currentTarget.onerror = null; e.currentTarget.src = fallbackImg; }}
                      className="w-full h-full object-cover"
                    />
                    <div className="history-media-scrim absolute inset-0" />
                    <span className={`absolute top-3.5 left-4 px-3 py-1 rounded-full text-[11px] font-bold ${ch.pillMoss ? "bg-moss text-white" : "bg-white/95 text-earth border border-sage"}`}>
                      {ch.pill}
                    </span>
                    <span className="absolute bottom-3 right-4 font-serif text-[32px] font-bold text-cream leading-none drop-shadow">{ch.era}</span>
                  </div>
                  <div className="p-6 flex flex-col justify-between gap-3 flex-1">
                    <h3 className="font-serif text-2xl font-bold text-earth leading-snug">{ch.title}</h3>
                    <p className="text-sm text-earth/85 leading-relaxed flex-1">{ch.body}</p>
                    <div className="px-3.5 py-2.5 rounded-2xl bg-cream border border-sage text-xs text-earth leading-relaxed">
                      <span className="font-bold uppercase tracking-wider text-[10px] text-moss mr-1">Heritage Note:</span> {ch.note}
                    </div>
                    <div className="pt-3 border-t border-sage/65 flex items-center justify-between gap-2">
                      <span className="text-[11px] font-bold uppercase tracking-wider text-earth/70">{ch.tag}</span>
                      <span className="history-focus-badge px-2.5 py-1 rounded-full bg-moss text-white text-[11px] font-bold">Focused · Click to spin</span>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </div>

        <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center flex-nowrap overflow-x-auto no-scrollbar sm:flex-wrap gap-2 max-w-full">
            {historyChapters.map((ch, idx) => (
              <button
                key={ch.era}
                type="button"
                onClick={() => historyApiRef.current.jumpTo(idx)}
                className={`history-era-dot shrink-0 px-3.5 py-1.5 rounded-full bg-white border border-sage text-earth text-xs font-bold transition ${historyDisplayIdx === idx ? "active" : ""}`}
              >
                {ch.era}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => scrollToSection(2)}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-white border border-sage text-earth text-xs font-bold shadow-card hover:bg-earth hover:text-cream transition"
          >
            <span>Next: Traveler Preview</span>
            <span className="scroll-cue-arrow" aria-hidden="true">↓</span>
          </button>
        </div>
      </section>

      {/* ===== SECTION 3: LIVELY TRAVELER PREVIEW ===== */}
      <section
        id="home-preview"
        ref={(el) => { sectionRefs.current[2] = el; }}
        aria-label="Traveler Preview"
        className={`home-story-section preview-section ${sectionStateClass(2)} w-full min-h-[calc(100vh-70px)] px-3.5 sm:px-5 md:px-8 lg:px-12 py-5 sm:py-8 flex flex-col justify-center`}
      >
        <div className="min-h-[calc(100vh-134px)] rounded-[22px] sm:rounded-[30px] bg-white border border-sage shadow-card p-4 sm:p-6 md:p-8 lg:p-10 flex flex-col justify-between gap-5 sm:gap-7 transition-colors duration-500">
          <div className="flex flex-col xl:flex-row xl:items-end justify-between gap-4 sm:gap-5">
            <div className="max-w-[680px] flex flex-col items-start gap-1.5 sm:gap-2">
              <span className="px-3 py-1 rounded-full bg-sage text-earth text-[10px] sm:text-[11px] font-bold">Traveler Preview · What Awaits You</span>
              <h2 className="font-serif text-2xl sm:text-3xl lg:text-4xl font-bold text-earth leading-tight">What Visitors Can Expect in Nagcarlan</h2>
              <p className="text-xs sm:text-sm lg:text-[15px] text-earth/80 leading-relaxed">
                From crisp highland mornings and centuries-old landmarks to cozy cafés and natural spring pools—pick a vibe below to jump straight into Explore.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2 sm:gap-3">
              <div className="flex items-center gap-1.5 sm:gap-2">
                <div className="px-2.5 sm:px-3.5 py-1.5 sm:py-2 rounded-xl sm:rounded-2xl bg-cream border border-sage text-center min-w-[66px] sm:min-w-[78px]">
                  <strong className="block font-serif text-base sm:text-lg text-earth leading-tight">52</strong>
                  <span className="text-[9px] sm:text-[10px] font-bold uppercase tracking-wider text-moss">Barangays</span>
                </div>
                <div className="px-2.5 sm:px-3.5 py-1.5 sm:py-2 rounded-xl sm:rounded-2xl bg-cream border border-sage text-center min-w-[66px] sm:min-w-[78px]">
                  <strong className="block font-serif text-base sm:text-lg text-earth leading-tight">{placesCount}</strong>
                  <span className="text-[9px] sm:text-[10px] font-bold uppercase tracking-wider text-moss">Places</span>
                </div>
                <div className="px-2.5 sm:px-3.5 py-1.5 sm:py-2 rounded-xl sm:rounded-2xl bg-cream border border-sage text-center min-w-[66px] sm:min-w-[78px]">
                  <strong className="block font-serif text-base sm:text-lg text-earth leading-tight">1571</strong>
                  <span className="text-[9px] sm:text-[10px] font-bold uppercase tracking-wider text-moss">Heritage</span>
                </div>
              </div>
              <button
                type="button"
                onClick={() => onSwitchTab("explore")}
                className="px-4 sm:px-5 py-2 sm:py-3 rounded-full bg-moss text-white text-[11px] sm:text-xs font-bold shadow-md hover:brightness-95 active:scale-[0.98] transition"
              >
                See All Places →
              </button>
            </div>
          </div>

          <div className="flex overflow-x-auto snap-x snap-mandatory no-scrollbar gap-3 sm:gap-4 pb-2 sm:grid sm:grid-cols-2 xl:grid-cols-4 sm:gap-5 sm:overflow-visible sm:pb-0 flex-1">
            {previewCards.map((card) => (
              <article
                key={card.title}
                tabIndex={0}
                onClick={() => onJumpExploreCategory(card.cat)}
                onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); onJumpExploreCategory(card.cat); } }}
                className="expect-card group shrink-0 w-[76vw] sm:w-auto snap-center rounded-[20px] sm:rounded-[22px] bg-cream border border-sage shadow-card overflow-hidden flex flex-col cursor-pointer min-h-[285px] sm:min-h-[350px]"
              >
                <div className="relative h-[126px] sm:h-[156px] overflow-hidden bg-earth shrink-0">
                  <img
                    src={card.img}
                    alt={card.title}
                    style={{ objectPosition: card.pos }}
                    onError={(e) => { e.currentTarget.onerror = null; e.currentTarget.src = fallbackImg; }}
                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                  />
                  <div className="history-media-scrim absolute inset-0" />
                  <span className="expect-float-icon absolute top-2.5 right-2.5 sm:top-3 sm:right-3 w-8 h-8 sm:w-9 sm:h-9 rounded-xl sm:rounded-2xl bg-white/95 border border-sage text-earth flex items-center justify-center shadow" aria-hidden="true">
                    {card.icon}
                  </span>
                  <span className={`absolute bottom-2.5 left-3 sm:bottom-3 sm:left-3.5 px-2.5 sm:px-3 py-0.5 sm:py-1 rounded-full text-[10px] sm:text-[11px] font-bold shadow ${card.badgeMoss ? "bg-moss text-white" : "bg-sage text-earth"}`}>
                    {card.badge}
                  </span>
                </div>
                <div className="p-3.5 sm:p-5 flex flex-col justify-between gap-2 sm:gap-3 flex-1">
                  <h4 className="font-serif text-base sm:text-xl font-bold text-earth leading-snug">{card.title}</h4>
                  <p className="text-xs sm:text-[13.5px] text-earth/85 leading-relaxed flex-1">{card.desc}</p>
                  <div className="flex flex-wrap gap-1.5">
                    {card.tags.map((t) => (
                      <span key={t} className="px-2 sm:px-2.5 py-0.5 rounded-full bg-white border border-sage text-[10px] sm:text-[11px] font-semibold text-earth">{t}</span>
                    ))}
                  </div>
                  <div className="pt-2 border-t border-sage/80 flex items-center justify-between text-[11px] sm:text-xs font-bold text-moss">
                    <span>{card.cta}</span>
                    <span className="group-hover:translate-x-1.5 transition-transform">→</span>
                  </div>
                </div>
              </article>
            ))}
          </div>

          <div className="rounded-2xl sm:rounded-3xl bg-earth text-cream border border-sage px-4 sm:px-7 py-4 sm:py-5 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-3.5 sm:gap-5 shadow-md">
            <div className="flex flex-col gap-1">
              <span className="text-[10px] sm:text-[11px] font-bold uppercase tracking-widest text-sage">✦ Parine Na sa Nagcarlan!</span>
              <h3 className="font-serif text-lg sm:text-2xl font-bold text-cream leading-snug">Ready to build your custom Nagcarlan itinerary?</h3>
              <p className="text-xs sm:text-[13px] text-cream/85">
                {selectedPlanCount > 0
                  ? `You currently have ${selectedPlanCount} ${selectedPlanCount === 1 ? "stop" : "stops"} in your Trip Plan—customize or add more anytime.`
                  : "Your Trip Plan is empty—start picking tourist spots, coffee shops, resorts, and restaurants!"}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2 sm:gap-2.5 shrink-0">
              <button type="button" onClick={() => scrollToSection(3)} className="px-3.5 sm:px-4 py-2 sm:py-2.5 rounded-full bg-cream/15 border border-sage text-cream text-[11px] sm:text-xs font-semibold hover:bg-cream/25 transition">Can&apos;t Decide? Spin Roulette ↓</button>
              <button type="button" onClick={onOpenItinerary} className="px-3.5 sm:px-4 py-2 sm:py-2.5 rounded-full bg-sage text-earth text-[11px] sm:text-xs font-bold hover:bg-cream transition">Create Itinerary</button>
              <button type="button" onClick={() => onSwitchTab("explore")} className="px-4 sm:px-5 py-2 sm:py-2.5 rounded-full bg-moss text-white text-[11px] sm:text-xs font-bold shadow hover:brightness-95 transition">Start Exploring →</button>
            </div>
          </div>
        </div>
      </section>

      {/* ===== SECTION 4: "SAAN TAYO?" ROULETTE (LOCALS' MINI FEATURE) ===== */}
      <section
        id="home-roulette"
        ref={(el) => { sectionRefs.current[3] = el; }}
        aria-label="Saan Tayo Roulette"
        className={`home-story-section roulette-section ${sectionStateClass(3)} w-full min-h-[calc(100vh-70px)] px-3.5 sm:px-5 md:px-8 lg:px-12 py-5 sm:py-8 flex flex-col justify-center`}
      >
        <RouletteSection
          places={places}
          onOpenDetail={onOpenDetail}
          onBackToTop={() => scrollToSection(0)}
        />
      </section>
    </div>
  );
};
