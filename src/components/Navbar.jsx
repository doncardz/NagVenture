/* ==========================================================================
   NagVenture — Modern Frosted Navbar + Animated Dark Mode Switch + Mobile Lanzones Drawer
   ========================================================================== */
window.NV = window.NV || {};

window.NV.Navbar = function Navbar({
  activeTab,
  onSwitchTab,
  planCount,
  onOpenItinerary,
  isDark,
  onToggleTheme,
  musicShowOn,
  onToggleMusic,
  mobileDrawerOpen,
  setMobileDrawerOpen,
}) {
  const { SpeakerIcon, LanzonesButtonIcon } = window.NV;
  const [iconSpinning, setIconSpinning] = React.useState(false);

  const handleThemeClick = (e) => {
    setIconSpinning(true);
    setTimeout(() => setIconSpinning(false), 480);
    onToggleTheme(e.currentTarget.getBoundingClientRect());
  };

  const navItems = [
    {
      id: "home",
      label: "Home",
      icon: (
        <svg className="w-4 h-4 lg:w-3.5 lg:h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M3 10.5L12 3l9 7.5" />
          <path d="M5 9.5V20a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V9.5" />
        </svg>
      ),
    },
    {
      id: "explore",
      label: "Explore",
      icon: (
        <svg className="w-4 h-4 lg:w-3.5 lg:h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="12" cy="12" r="9" />
          <polygon points="16.24 7.76 14.12 14.12 7.76 16.24 9.88 9.88 16.24 7.76" />
        </svg>
      ),
    },
    {
      id: "about",
      label: "About",
      icon: (
        <svg className="w-4 h-4 lg:w-3.5 lg:h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="12" cy="12" r="9" />
          <line x1="12" y1="16" x2="12" y2="12" />
          <line x1="12" y1="8" x2="12.01" y2="8" />
        </svg>
      ),
    },
  ];

  return (
    <React.Fragment>
      <header className="sticky top-0 z-40">
        {/* Subtle 3px Earth & Heritage Top Accent Ribbon */}
        <div className="h-[3px] w-full flex" aria-hidden="true">
          <div className="flex-1 bg-earth" />
          <div className="flex-1 bg-moss" />
          <div className="flex-1 bg-sage" />
          <div className="flex-1 bg-moss" />
          <div className="flex-1 bg-earth" />
        </div>

        <div className="nav-surface bg-white/95 backdrop-blur-xl border-b border-sage/85 shadow-[0_6px_24px_rgba(101,77,62,0.07)] transition-colors duration-500 ease-in-out">
          <div className="w-full px-3 sm:px-6 lg:px-12 py-1.5 sm:py-2 flex items-center justify-between gap-2 sm:gap-3">
            {/* Left: Transparent Brand Wordmark Logo + Live Town Pill */}
            <button
              type="button"
              onClick={() => onSwitchTab("home")}
              aria-label="NagVenture — Return to Home"
              className="group flex items-center gap-3 text-left focus:outline-none shrink-0"
            >
              <img
                src="./images/nagventure-wordmark.png"
                alt="NagVenture — Nagcarlan Nature & Eco-Adventure"
                className="nav-logo-light h-9 sm:h-[52px] w-auto object-contain select-none transition-transform duration-200 group-hover:scale-[1.03]"
              />
              <img
                src="./images/nagventure-wordmark-dark.png"
                alt="NagVenture — Nagcarlan Nature & Eco-Adventure"
                className="nav-logo-dark h-9 sm:h-[52px] w-auto object-contain select-none transition-transform duration-200 group-hover:scale-[1.03]"
              />
              <span className="nav-loc-pill hidden xl:inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-cream border border-sage/90 text-[11px] font-semibold text-earth/85 transition-colors duration-500">
                <span className="w-1.5 h-1.5 rounded-full bg-moss animate-pulse" />
                Nagcarlan, Laguna
              </span>
            </button>

            {/* Center (Desktop >= lg): Modern Segmented Pill Dock */}
            <nav aria-label="Main navigation" className="nav-dock hidden lg:flex items-center gap-1 p-1.5 rounded-full bg-cream/95 border border-sage shadow-inner transition-colors duration-500">
              {navItems.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onSwitchTab(item.id)}
                  className={`nav-pill inline-flex items-center gap-2 px-5 py-2 rounded-full text-[13px] font-semibold transition-all duration-200 ${activeTab === item.id ? "active" : ""}`}
                >
                  {item.icon}
                  <span>{item.label}</span>
                </button>
              ))}
            </nav>

            {/* Right: Music Toggle + Animated Warm Espresso Dark Mode Switch + CTA / Mobile Lanzones Button */}
            <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
              <button
                type="button"
                id="navMusicQuickBtn"
                onClick={onToggleMusic}
                title="Mute / Unmute background music"
                aria-label="Toggle background music"
                className="nav-icon-btn hidden sm:flex w-10 h-10 rounded-full bg-cream border border-sage text-earth hover:bg-sage/60 active:scale-95 transition duration-300 items-center justify-center"
              >
                <SpeakerIcon on={musicShowOn} />
              </button>

              {/* Animated Warm Espresso Dark Mode Pill Switch (Rotate + Scale Sun/Moon + View Transition Reveal) */}
              <button
                type="button"
                id="themeToggleBtn"
                role="switch"
                aria-checked={isDark}
                onClick={handleThemeClick}
                title="Switch Light / Warm Espresso Dark Mode"
                aria-label="Toggle Dark Mode"
                className="theme-switch relative inline-flex items-center w-[54px] h-[30px] p-1 rounded-full bg-cream border border-sage shadow-inner transition-colors duration-500 ease-in-out focus:outline-none"
              >
                <span className={`theme-switch-knob w-[22px] h-[22px] rounded-full bg-white text-earth shadow flex items-center justify-center transition-all duration-500 ease-in-out ${iconSpinning ? "theme-icon-pop" : ""}`}>
                  {isDark ? (
                    <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
                    </svg>
                  ) : (
                    <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.3" strokeLinecap="round">
                      <circle cx="12" cy="12" r="4" />
                      <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41" />
                    </svg>
                  )}
                </span>
              </button>

              {/* Desktop Create Itinerary CTA */}
              <button
                type="button"
                id="openItineraryBtnTop"
                onClick={onOpenItinerary}
                className="hidden lg:inline-flex items-center gap-2.5 px-5 py-2.5 rounded-full bg-moss text-white text-[13px] font-bold shadow-[0_4px_14px_rgba(101,77,62,0.2)] hover:brightness-95 active:scale-[0.98] transition"
              >
                <span>Create Itinerary</span>
                <span className="px-2 py-0.5 rounded-full bg-earth text-cream text-[11px] font-bold">{planCount}</span>
              </button>

              {/* Mobile Compact Itinerary Counter */}
              <button
                type="button"
                onClick={onOpenItinerary}
                aria-label="Open Itinerary"
                className="lg:hidden inline-flex items-center gap-1 px-2.5 py-1.5 rounded-full bg-moss text-white text-[11px] font-bold shadow active:scale-95 transition"
              >
                <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
                  <path d="M9 5H7a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-2" />
                  <rect x="9" y="3" width="6" height="4" rx="1" />
                </svg>
                <span>{planCount}</span>
              </button>

              {/* Mobile Bespoke LANZONES Menu Button */}
              <button
                type="button"
                id="mobileLanzonesBtn"
                aria-expanded={mobileDrawerOpen}
                aria-controls="mobileMenuDrawer"
                aria-label="Open navigation menu"
                onClick={() => setMobileDrawerOpen((v) => !v)}
                className={`lanzones-menu-btn lg:hidden relative w-9 h-9 sm:w-11 sm:h-11 rounded-xl sm:rounded-2xl bg-cream border border-sage text-earth shadow-sm hover:bg-sage/45 active:scale-95 transition flex items-center justify-center ${mobileDrawerOpen ? "is-open" : ""}`}
              >
                <LanzonesButtonIcon />
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Mobile Backdrop & Slide-Down Frosted Navigation Drawer */}
      {mobileDrawerOpen && (
        <div
          id="mobileDrawerBackdrop"
          onClick={() => setMobileDrawerOpen(false)}
          className="fixed inset-0 z-40 bg-earth/45 backdrop-blur-sm lg:hidden"
        />
      )}

      {mobileDrawerOpen && (
        <div id="mobileMenuDrawer" className="mobile-drawer is-open fixed top-[68px] inset-x-3 z-50 lg:hidden">
          <div className="mobile-drawer-panel rounded-[26px] bg-white/95 backdrop-blur-xl border border-sage shadow-sheet p-5 flex flex-col gap-4 transition-colors duration-500">
            <div className="flex items-center justify-between pb-3 border-b border-sage/70">
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-moss" />
                <span className="font-serif text-base font-bold text-earth">Navigate NagVenture</span>
              </div>
              <span className="text-[11px] font-semibold text-earth/70">Nagcarlan, Laguna</span>
            </div>

            <div className="grid grid-cols-3 gap-2.5">
              {navItems.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setMobileDrawerOpen(false);
                    onSwitchTab(item.id);
                  }}
                  className={`mobile-nav-tile nav-pill flex flex-col items-center justify-center gap-1.5 py-3.5 px-2 rounded-2xl border border-sage/80 text-xs font-bold transition ${activeTab === item.id ? "active" : ""}`}
                >
                  {item.icon}
                  <span>{item.label}</span>
                </button>
              ))}
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={onToggleMusic}
                className="flex items-center justify-center gap-2 py-2.5 px-3 rounded-2xl bg-cream border border-sage text-earth text-xs font-bold transition"
              >
                <SpeakerIcon on={musicShowOn} />
                <span>{musicShowOn ? "Music On" : "Music Muted"}</span>
              </button>
              <button
                type="button"
                onClick={handleThemeClick}
                className="flex items-center justify-center gap-2 py-2.5 px-3 rounded-2xl bg-cream border border-sage text-earth text-xs font-bold transition"
              >
                <span>{isDark ? "☀ Light Mode" : "☾ Dark Mode"}</span>
              </button>
            </div>

            <button
              type="button"
              onClick={() => {
                setMobileDrawerOpen(false);
                onOpenItinerary();
              }}
              className="w-full py-3.5 px-5 rounded-full bg-moss text-white text-sm font-bold shadow flex items-center justify-center gap-2 active:scale-[0.98] transition"
            >
              <span>Create Itinerary</span>
              <span className="px-2 py-0.5 rounded-full bg-earth text-cream text-[11px] font-bold">{planCount}</span>
            </button>
          </div>
        </div>
      )}
    </React.Fragment>
  );
};
