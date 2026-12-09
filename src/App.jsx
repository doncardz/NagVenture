/* ==========================================================================
   NagVenture — Root React Application (Frontend-Only, Backend-Ready via api.js)
   ========================================================================== */
window.NV = window.NV || {};

window.NV.App = function App({ api, data }) {
  const { Navbar, HomeTab, ExploreTab, AboutTab, PlaceDetailModal, ItineraryModal } = window.NV;
  const { HERO_SLIDES, HISTORY_CHAPTERS, ORIGINS, OFFLINE_FALLBACK_IMG, CATEGORY_DEFAULT_PHOTOS } = data;

  // --- Core App State ---
  const [places, setPlaces] = React.useState([]);
  const [savedItineraries, setSavedItineraries] = React.useState([]);
  const [activeTab, setActiveTab] = React.useState("home");
  const [categoryFilter, setCategoryFilter] = React.useState("Top Places");
  const [searchQuery, setSearchQuery] = React.useState("");
  // Always start with a freshly cleared Trip Plan on load/refresh
  const [tripPlan, setTripPlan] = React.useState([]);
  const [selectedPlace, setSelectedPlace] = React.useState(null);
  const [itineraryOpen, setItineraryOpen] = React.useState(false);
  const [mobileDrawerOpen, setMobileDrawerOpen] = React.useState(false);
  const [toastMsg, setToastMsg] = React.useState("");
  const toastTimerRef = React.useRef(null);

  // --- Warm Espresso Dark Mode State ---
  const [isDark, setIsDark] = React.useState(() => document.documentElement.classList.contains("dark"));

  const showToast = React.useCallback((msg) => {
    setToastMsg(msg);
    clearTimeout(toastTimerRef.current);
    toastTimerRef.current = setTimeout(() => setToastMsg(""), 2500);
  }, []);

  // --- Real Loading Overlay Controller (Shown ONLY while actually loading) ---
  const setGlobalLoading = React.useCallback((visible) => {
    window.__NV_LOADING_ACTIVE__ = visible;
    const el = document.getElementById("nvLoadingOverlay");
    if (!el) return;
    el.classList.toggle("is-hidden", !visible);
  }, []);

  // Shows the blurred NV loader only when an async request actually takes >120ms
  const runWithLoader = React.useCallback(async (asyncTask) => {
    let shown = false;
    const timer = setTimeout(() => {
      shown = true;
      setGlobalLoading(true);
    }, 120);
    try {
      return await asyncTask();
    } finally {
      clearTimeout(timer);
      if (shown) setGlobalLoading(false);
    }
  }, [setGlobalLoading]);

  // Load initial data via src/services/api.js and release the boot loading overlay when ready
  React.useEffect(() => {
    let cancelled = false;
    Promise.all([api.getPlaces(), api.getSavedItineraries()])
      .then(([loadedPlaces, loadedItineraries]) => {
        if (cancelled) return;
        setPlaces(loadedPlaces);
        setSavedItineraries(loadedItineraries);
      })
      .finally(() => {
        if (cancelled) return;
        requestAnimationFrame(() => {
          requestAnimationFrame(() => setGlobalLoading(false));
        });
      });
    return () => { cancelled = true; };
  }, [api, setGlobalLoading]);

  // --- Smooth Dark Mode Toggle with View Transitions Circular Reveal ---
  const handleToggleTheme = React.useCallback((buttonRect) => {
    const nextDark = !document.documentElement.classList.contains("dark");
    const applyTheme = () => {
      document.documentElement.classList.toggle("dark", nextDark);
      localStorage.setItem("nagventure_theme", nextDark ? "dark" : "light");
      setIsDark(nextDark);
    };

    const reduceMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (typeof document.startViewTransition === "function" && !reduceMotion) {
      const x = buttonRect ? buttonRect.left + buttonRect.width / 2 : window.innerWidth - 80;
      const y = buttonRect ? buttonRect.top + buttonRect.height / 2 : 36;
      const endRadius = Math.hypot(
        Math.max(x, window.innerWidth - x),
        Math.max(y, window.innerHeight - y)
      );

      const transition = document.startViewTransition(() => {
        ReactDOM.flushSync(applyTheme);
      });

      transition.ready
        .then(() => {
          document.documentElement.animate(
            {
              clipPath: [
                `circle(0px at ${x}px ${y}px)`,
                `circle(${endRadius}px at ${x}px ${y}px)`,
              ],
            },
            {
              duration: 540,
              easing: "cubic-bezier(0.22, 1, 0.36, 1)",
              pseudoElement: "::view-transition-new(root)",
            }
          );
        })
        .catch(() => {});
    } else {
      applyTheme();
    }

    showToast(nextDark ? "Warm Espresso Dark Mode" : "Sunlit Heritage Light Mode");
  }, [showToast]);

  // --- Background Anthem Audio Controller ---
  const audioRef = React.useRef(null);
  const autoPlayRef = React.useRef(localStorage.getItem("nagventure_autoplay") !== "no");
  const [musicState, setMusicState] = React.useState(() => {
    const savedVol = parseFloat(localStorage.getItem("nagventure_volume") || "0.65");
    return {
      autoPlay: localStorage.getItem("nagventure_autoplay") !== "no",
      volume: Number.isFinite(savedVol) ? Math.min(1, Math.max(0, savedVol)) : 0.65,
      isSilent: true,
      paused: true,
      waitingForGesture: false,
      showOn: localStorage.getItem("nagventure_autoplay") !== "no",
      statusText: "Parine Na! Music",
    };
  });

  const syncMusicState = React.useCallback((waitingForGesture = false) => {
    const audio = audioRef.current;
    if (!audio) return;
    const isSilent = audio.muted || audio.paused || audio.volume === 0;
    const autoPlay = autoPlayRef.current;
    const showOn = waitingForGesture && autoPlay ? true : !isSilent;
    const statusText =
      waitingForGesture && autoPlay
        ? "Click anywhere to play"
        : isSilent
        ? "Music Muted"
        : "Parine Na! Playing";
    setMusicState({
      autoPlay,
      volume: audio.volume,
      isSilent,
      paused: audio.paused,
      waitingForGesture: waitingForGesture && autoPlay,
      showOn,
      statusText,
    });
  }, []);

  const gestureAttachedRef = React.useRef(false);
  const detachGesturesRef = React.useRef(() => {});

  const tryStartMusic = React.useCallback(() => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.muted = false;
    if (audio.volume === 0) audio.volume = 0.65;

    const p = audio.play();
    if (p && typeof p.then === "function") {
      p.then(() => {
        detachGesturesRef.current();
        syncMusicState(false);
      }).catch(() => {
        syncMusicState(true);
        if (!gestureAttachedRef.current) {
          gestureAttachedRef.current = true;
          const resume = () => {
            if (!autoPlayRef.current) return detachGesturesRef.current();
            audio.muted = false;
            if (audio.volume === 0) audio.volume = 0.65;
            audio.play().then(() => {
              detachGesturesRef.current();
              syncMusicState(false);
            }).catch(() => {});
          };
          detachGesturesRef.current = () => {
            gestureAttachedRef.current = false;
            ["click", "pointerdown", "keydown", "touchend"].forEach((evt) =>
              document.removeEventListener(evt, resume, true)
            );
          };
          ["click", "pointerdown", "keydown", "touchend"].forEach((evt) =>
            document.addEventListener(evt, resume, { capture: true })
          );
        }
      });
    } else {
      syncMusicState(false);
    }
  }, [syncMusicState]);

  React.useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.volume = musicState.volume;
    if (autoPlayRef.current) {
      tryStartMusic();
    } else {
      audio.pause();
      syncMusicState(false);
    }
    return () => detachGesturesRef.current();
  }, [tryStartMusic, syncMusicState]);

  const handleToggleMusicMute = React.useCallback(() => {
    const audio = audioRef.current;
    if (!audio) return;
    if (audio.paused) return tryStartMusic();
    audio.muted = !audio.muted;
    if (!audio.muted && audio.volume === 0) audio.volume = 0.65;
    syncMusicState(false);
  }, [tryStartMusic, syncMusicState]);

  const handleChangeVolume = React.useCallback((val) => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.volume = val;
    localStorage.setItem("nagventure_volume", String(val));
    audio.muted = val === 0;
    if (val > 0 && audio.paused) audio.play().catch(() => {});
    syncMusicState(false);
  }, [syncMusicState]);

  const handleSetAutoplay = React.useCallback((checked) => {
    autoPlayRef.current = checked;
    localStorage.setItem("nagventure_autoplay", checked ? "yes" : "no");
    if (checked) {
      tryStartMusic();
      showToast("Auto-play music on open: Checked");
    } else {
      detachGesturesRef.current();
      syncMusicState(false);
      showToast("Auto-play music on open: No");
    }
  }, [tryStartMusic, syncMusicState, showToast]);

  // --- Navigation & Trip Plan Handlers ---
  const handleSwitchTab = React.useCallback((tabName) => {
    setMobileDrawerOpen(false);
    setActiveTab(tabName);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, []);

  const handleJumpExploreCategory = React.useCallback((cat) => {
    setCategoryFilter(cat);
    setActiveTab("explore");
    window.scrollTo({ top: 0, behavior: "smooth" });
    showToast(cat === "All" ? "Browsing all Nagcarlan places" : `Filtered Explore: ${cat}`);
  }, [showToast]);

  const handleTogglePlan = React.useCallback((destId) => {
    const place = places.find((p) => p.id === destId);
    setTripPlan((prev) => {
      const exists = prev.some((it) => it.destId === destId);
      if (exists) {
        showToast(`Removed ${place ? place.name : "stop"} from Trip Plan`);
        return prev.filter((it) => it.destId !== destId);
      }
      showToast(`Added ${place ? place.name : "stop"} to Trip Plan!`);
      return [...prev, { destId, selected: true }];
    });
  }, [places, showToast]);

  const handleToggleCheck = React.useCallback((destId, checked) => {
    setTripPlan((prev) => prev.map((it) => (it.destId === destId ? { ...it, selected: checked } : it)));
  }, []);

  const handleClearPlan = React.useCallback(() => {
    setTripPlan([]);
    showToast("Cleared all stops from your Trip Plan");
  }, [showToast]);

  const handleAddPlace = React.useCallback(async (form) => {
    const classMap = { "Tourist Spot": "TouristSpot", "Coffee Shop": "CoffeeShop", "Restaurant": "Restaurant", "Resort": "Resort" };
    const defaultImg = CATEGORY_DEFAULT_PHOTOS[form.category] || OFFLINE_FALLBACK_IMG;
    const created = await runWithLoader(() =>
      api.addPlace({
        id: Date.now(),
        oopClass: classMap[form.category] || "Place",
        rank: null,
        name: form.name,
        category: form.category,
        barangay: form.barangay,
        bestTime: form.bestTime || (form.category === "Coffee Shop" ? "3:00 PM – 10:00 PM" : "8:00 AM – 4:00 PM"),
        bestMonth: form.bestMonth || "Nov – May",
        routeZone: "Nagcarlan Local Route",
        highlightLabel: form.highlightLabel,
        highlightValue: form.highlightValue,
        expectation: form.expectation,
        description: form.expectation,
        image: defaultImg,
        photoPos: "center center",
        latitude: 14.1364 + (Math.random() - 0.5) * 0.015,
        longitude: 121.4162 + (Math.random() - 0.5) * 0.015,
        gallery: [
          { url: defaultImg, caption: form.name },
          { url: "./images/nagcarlan-sunset.jpg", caption: "Nagcarlan Horizon" },
          { url: "./images/nagcarlan-church.jpg", caption: "Town Center Nearby" },
        ],
      })
    );
    setPlaces((prev) => [...prev, created]);
    showToast(`Added "${created.name}" to NagVenture!`);
  }, [api, runWithLoader, CATEGORY_DEFAULT_PHOTOS, OFFLINE_FALLBACK_IMG, showToast]);

  const handleDeletePlace = React.useCallback(async (id) => {
    await runWithLoader(() => api.deletePlace(id));
    setPlaces((prev) => prev.filter((p) => p.id !== id));
    setTripPlan((prev) => prev.filter((it) => it.destId !== id));
    showToast("Removed destination");
  }, [api, runWithLoader, showToast]);

  const handleSaveItinerary = React.useCallback(async (record) => {
    const saved = await runWithLoader(() => api.saveItinerary(record));
    setSavedItineraries((prev) => [saved, ...prev]);
    showToast(`Saved "${saved.tripName}" to Saved Trips!`);
  }, [api, runWithLoader, showToast]);

  const handleDeleteItinerary = React.useCallback(async (id) => {
    await runWithLoader(() => api.deleteItinerary(id));
    setSavedItineraries((prev) => prev.filter((t) => t.id !== id));
    showToast("Deleted saved itinerary");
  }, [api, runWithLoader, showToast]);

  const selectedIds = React.useMemo(
    () => tripPlan.filter((it) => it.selected).map((it) => it.destId),
    [tripPlan]
  );

  return (
    <div className="min-h-screen bg-cream text-earth transition-colors duration-500 ease-in-out">
      {/* Background Anthem Audio */}
      <audio ref={audioRef} src="./audio/parine-na-nagcarlan.mp3" loop preload="auto" />

      {/* Modern Frosted Navbar + Animated Warm Espresso Dark Mode Toggle + Mobile Lanzones Menu */}
      <Navbar
        activeTab={activeTab}
        onSwitchTab={handleSwitchTab}
        planCount={selectedIds.length}
        onOpenItinerary={() => setItineraryOpen(true)}
        isDark={isDark}
        onToggleTheme={handleToggleTheme}
        musicShowOn={musicState.showOn}
        onToggleMusic={handleToggleMusicMute}
        mobileDrawerOpen={mobileDrawerOpen}
        setMobileDrawerOpen={setMobileDrawerOpen}
      />

      {/* Toast Notification */}
      {toastMsg && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-20 lg:bottom-6 right-5 z-50 px-5 py-3 rounded-full bg-earth text-cream border border-sage text-xs font-semibold shadow-sheet"
        >
          ✦ {toastMsg}
        </div>
      )}

      {/* Active Tab View */}
      <main className="w-full">
        {activeTab === "home" && (
          <HomeTab
            places={places}
            placesCount={places.length || 26}
            selectedPlanCount={selectedIds.length}
            onSwitchTab={handleSwitchTab}
            onJumpExploreCategory={handleJumpExploreCategory}
            onOpenDetail={setSelectedPlace}
            onOpenItinerary={() => setItineraryOpen(true)}
            musicState={musicState}
            onToggleMusicMute={handleToggleMusicMute}
            onChangeVolume={handleChangeVolume}
            onSetAutoplay={handleSetAutoplay}
            onTryStartMusic={tryStartMusic}
            heroSlides={HERO_SLIDES}
            historyChapters={HISTORY_CHAPTERS}
            fallbackImg={OFFLINE_FALLBACK_IMG}
          />
        )}

        {activeTab === "explore" && (
          <ExploreTab
            places={places}
            categoryFilter={categoryFilter}
            setCategoryFilter={setCategoryFilter}
            searchQuery={searchQuery}
            setSearchQuery={setSearchQuery}
            tripPlan={tripPlan}
            onTogglePlan={handleTogglePlan}
            onToggleCheck={handleToggleCheck}
            onClearPlan={handleClearPlan}
            onOpenDetail={setSelectedPlace}
            onOpenItinerary={() => setItineraryOpen(true)}
            fallbackImg={OFFLINE_FALLBACK_IMG}
          />
        )}

        {activeTab === "about" && (
          <AboutTab
            places={places}
            savedItineraries={savedItineraries}
            onDeleteItinerary={handleDeleteItinerary}
            onOpenItinerary={() => setItineraryOpen(true)}
            onJumpExplore={() => handleSwitchTab("explore")}
          />
        )}
      </main>

      {/* Scrollable Detail Modal (max-h-[85vh]) + Interactive Mini Gallery */}
      <PlaceDetailModal
        place={selectedPlace}
        inPlan={selectedPlace ? tripPlan.some((it) => it.destId === selectedPlace.id) : false}
        onClose={() => setSelectedPlace(null)}
        onTogglePlan={handleTogglePlan}
        fallbackImg={OFFLINE_FALLBACK_IMG}
      />

      {/* Simple 3-Step Custom Tourist Itinerary Modal */}
      <ItineraryModal
        open={itineraryOpen}
        onClose={() => setItineraryOpen(false)}
        places={places}
        selectedIds={selectedIds}
        savedItineraries={savedItineraries}
        onSaveItinerary={handleSaveItinerary}
        onDeleteItinerary={handleDeleteItinerary}
        onJumpExplore={() => handleSwitchTab("explore")}
        onNotify={showToast}
        api={api}
      />
    </div>
  );
};
