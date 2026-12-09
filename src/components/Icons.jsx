/* ==========================================================================
   NagVenture — Reusable Category Identity Icons & Festive SVG Accents
   ========================================================================== */
window.NV = window.NV || {};

window.NV.TrophyIcon = function TrophyIcon({ className = "w-3.5 h-3.5 shrink-0" }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M18 4h2a1 1 0 0 1 1 1v2a5 5 0 0 1-4.08 4.91A6 6 0 0 1 13 14.92V18h3a1 1 0 0 1 1 1v2H7v-2a1 1 0 0 1 1-1h3v-3.08a6 6 0 0 1-3.92-3.01A5 5 0 0 1 3 7V5a1 1 0 0 1 1-1h2V3a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v1ZM5 6v1a3 3 0 0 0 2.13 2.87A6 6 0 0 1 7 9V6H5Zm14 0h-2v3a6 6 0 0 1-.13.87A3 3 0 0 0 19 7V6Z" />
    </svg>
  );
};

window.NV.ClockIcon = function ClockIcon({ className = "w-3.5 h-3.5 shrink-0" }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <circle cx="12" cy="12" r="9" />
      <polyline points="12 7 12 12 15.5 14" />
    </svg>
  );
};

window.NV.CalendarIcon = function CalendarIcon({ className = "w-3.5 h-3.5 shrink-0" }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="3" y="4" width="18" height="18" rx="3" />
      <line x1="16" y1="2" x2="16" y2="6" />
      <line x1="8" y1="2" x2="8" y2="6" />
      <line x1="3" y1="10" x2="21" y2="10" />
    </svg>
  );
};

window.NV.CategoryIcon = function CategoryIcon({ category, className = "w-3.5 h-3.5 shrink-0" }) {
  if (category === "Top Places") {
    return <window.NV.TrophyIcon className={className} />;
  }
  if (category === "All") {
    return (
      <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
        <rect x="3" y="3" width="7" height="7" rx="1.5" />
        <rect x="14" y="3" width="7" height="7" rx="1.5" />
        <rect x="3" y="14" width="7" height="7" rx="1.5" />
        <rect x="14" y="14" width="7" height="7" rx="1.5" />
      </svg>
    );
  }
  if (category === "Coffee Shop") {
    return (
      <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round">
        <ellipse cx="12" cy="12" rx="6.5" ry="9" transform="rotate(28 12 12)" />
        <path d="M15.8 4.6c-2.6 3.5-2.6 6.8-3.8 7.4s-1.2 3.9-3.8 7.4" />
      </svg>
    );
  }
  if (category === "Resort") {
    return (
      <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M12 2.69l5.66 5.66a8 8 0 1 1-11.31 0z" />
        <path d="M9.5 14.5a3.5 3.5 0 0 0 5 0" />
      </svg>
    );
  }
  if (category === "Restaurant") {
    return (
      <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round">
        <path d="M4 3v7a3 3 0 0 0 6 0V3" />
        <path d="M7 3v18" />
        <path d="M17 3v18" />
        <path d="M17 3c2.5 1.5 3.5 4 3.5 7H17" />
      </svg>
    );
  }
  // Tourist Spot -> Sun Identity Symbol
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41" />
    </svg>
  );
};

window.NV.SpeakerIcon = function SpeakerIcon({ on, className = "w-4 h-4" }) {
  return on ? (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
      <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
      <path d="M15.54 8.46a5 5 0 0 1 0 7.07" />
      <path d="M19.07 4.93a10 10 0 0 1 0 14.14" />
    </svg>
  ) : (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
      <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
      <line x1="23" y1="9" x2="17" y2="15" />
      <line x1="17" y1="9" x2="23" y2="15" />
    </svg>
  );
};

window.NV.LanzonesButtonIcon = function LanzonesButtonIcon() {
  return (
    <svg className="lanzones-btn-svg pointer-events-none w-7 h-7 transition-transform duration-300" viewBox="0 0 40 40" fill="none" aria-hidden="true">
      <path d="M20 6 C20 10, 20 12, 20 14" stroke="#654D3E" strokeWidth="2.2" strokeLinecap="round" />
      <path d="M20 10 C13 6, 8 8, 10 14 C14 15, 18 13, 20 10 Z" fill="#8D9059" stroke="#654D3E" strokeWidth="1" />
      <path d="M20 10 C27 6, 32 8, 30 14 C26 15, 22 13, 20 10 Z" fill="#8D9059" stroke="#654D3E" strokeWidth="1" />
      <circle cx="15" cy="20" r="5.2" fill="#F5EECD" stroke="#654D3E" strokeWidth="1.3" />
      <circle cx="25" cy="20" r="5.2" fill="#E9DFAF" stroke="#654D3E" strokeWidth="1.3" />
      <circle cx="20" cy="24" r="5.4" fill="#F5EECD" stroke="#654D3E" strokeWidth="1.3" />
      <circle cx="15.5" cy="29" r="4.8" fill="#E9DFAF" stroke="#654D3E" strokeWidth="1.3" />
      <circle cx="24.5" cy="29" r="4.8" fill="#F5EECD" stroke="#654D3E" strokeWidth="1.3" />
      <circle cx="13.8" cy="18.5" r="1.2" fill="#FFFFFF" opacity="0.8" />
      <circle cx="18.8" cy="22.5" r="1.3" fill="#FFFFFF" opacity="0.8" />
      <circle cx="23.5" cy="18.5" r="1.1" fill="#FFFFFF" opacity="0.7" />
    </svg>
  );
};

window.NV.LanzonesGarlands = function LanzonesGarlands() {
  return (
    <React.Fragment>
      <svg className="lanzones-garland lanzones-left pointer-events-none" viewBox="0 0 110 92" fill="none" aria-hidden="true">
        <path d="M12 68 C16 40, 28 20, 62 12" stroke="#654D3E" strokeWidth="2.2" strokeLinecap="round" />
        <path d="M22 36 C8 28, 6 12, 24 10 C32 20, 32 30, 22 36 Z" fill="#8D9059" stroke="#654D3E" strokeWidth="1" />
        <path d="M40 20 C36 6, 52 2, 62 12 C52 20, 46 22, 40 20 Z" fill="#8D9059" stroke="#654D3E" strokeWidth="1" />
        <path d="M16 58 C2 56, 2 72, 16 78 C24 72, 24 64, 16 58 Z" fill="#C5C598" stroke="#654D3E" strokeWidth="1" />
        <circle cx="28" cy="46" r="8.5" fill="#F5EECD" stroke="#654D3E" strokeWidth="1.2" />
        <circle cx="38" cy="40" r="8" fill="#E9DFAF" stroke="#654D3E" strokeWidth="1.2" />
        <circle cx="32" cy="57" r="8" fill="#E9DFAF" stroke="#654D3E" strokeWidth="1.2" />
        <circle cx="20" cy="54" r="7.5" fill="#F5EECD" stroke="#654D3E" strokeWidth="1.2" />
        <circle cx="42" cy="52" r="7" fill="#F5EECD" stroke="#654D3E" strokeWidth="1.2" />
        <circle cx="26" cy="44" r="2" fill="#FFFFFF" opacity="0.7" />
        <circle cx="36" cy="38" r="1.8" fill="#FFFFFF" opacity="0.7" />
      </svg>

      <svg className="lanzones-garland lanzones-right pointer-events-none" viewBox="0 0 110 92" fill="none" aria-hidden="true">
        <path d="M98 68 C94 40, 82 20, 48 12" stroke="#654D3E" strokeWidth="2.2" strokeLinecap="round" />
        <path d="M88 36 C102 28, 104 12, 86 10 C78 20, 78 30, 88 36 Z" fill="#8D9059" stroke="#654D3E" strokeWidth="1" />
        <path d="M70 20 C74 6, 58 2, 48 12 C58 20, 64 22, 70 20 Z" fill="#8D9059" stroke="#654D3E" strokeWidth="1" />
        <path d="M94 58 C108 56, 108 72, 94 78 C86 72, 86 64, 94 58 Z" fill="#C5C598" stroke="#654D3E" strokeWidth="1" />
        <circle cx="82" cy="46" r="8.5" fill="#F5EECD" stroke="#654D3E" strokeWidth="1.2" />
        <circle cx="72" cy="40" r="8" fill="#E9DFAF" stroke="#654D3E" strokeWidth="1.2" />
        <circle cx="78" cy="57" r="8" fill="#E9DFAF" stroke="#654D3E" strokeWidth="1.2" />
        <circle cx="90" cy="54" r="7.5" fill="#F5EECD" stroke="#654D3E" strokeWidth="1.2" />
        <circle cx="68" cy="52" r="7" fill="#F5EECD" stroke="#654D3E" strokeWidth="1.2" />
        <circle cx="80" cy="44" r="2" fill="#FFFFFF" opacity="0.7" />
      </svg>

      <svg className="lanzones-garland lanzones-top-sprig pointer-events-none hidden md:block" viewBox="0 0 180 34" fill="none" aria-hidden="true">
        <path d="M12 22 Q 90 6 168 22" stroke="#8D9059" strokeWidth="1.8" strokeLinecap="round" opacity="0.8" />
        <ellipse cx="44" cy="14" rx="10" ry="4.5" transform="rotate(-14 44 14)" fill="#8D9059" />
        <ellipse cx="136" cy="14" rx="10" ry="4.5" transform="rotate(14 136 14)" fill="#8D9059" />
        <circle cx="78" cy="14" r="5.5" fill="#F5EECD" stroke="#654D3E" strokeWidth="1" />
        <circle cx="88" cy="12" r="6" fill="#E9DFAF" stroke="#654D3E" strokeWidth="1" />
        <circle cx="98" cy="15" r="5.5" fill="#F5EECD" stroke="#654D3E" strokeWidth="1" />
        <circle cx="84" cy="20" r="5" fill="#F5EECD" stroke="#654D3E" strokeWidth="1" />
        <circle cx="94" cy="21" r="5" fill="#E9DFAF" stroke="#654D3E" strokeWidth="1" />
      </svg>

      <svg className="lanzones-garland lanzones-bottom-sprig pointer-events-none hidden lg:block" viewBox="0 0 120 26" fill="none" aria-hidden="true">
        <ellipse cx="34" cy="14" rx="9" ry="4" transform="rotate(12 34 14)" fill="#C5C598" stroke="#654D3E" strokeWidth="0.8" />
        <ellipse cx="86" cy="14" rx="9" ry="4" transform="rotate(-12 86 14)" fill="#8D9059" stroke="#654D3E" strokeWidth="0.8" />
        <circle cx="53" cy="13" r="5" fill="#F5EECD" stroke="#654D3E" strokeWidth="1" />
        <circle cx="62" cy="15" r="5.2" fill="#E9DFAF" stroke="#654D3E" strokeWidth="1" />
        <circle cx="70" cy="12" r="4.8" fill="#F5EECD" stroke="#654D3E" strokeWidth="1" />
      </svg>
    </React.Fragment>
  );
};

window.NV.BanderitasSvg = function BanderitasSvg() {
  return (
    <svg className="absolute top-0 left-0 w-full h-[90px] z-[2] pointer-events-none" viewBox="0 0 1296 90" preserveAspectRatio="xMidYMin slice" aria-hidden="true">
      <path d="M-10 10 Q 324 52 648 18 Q 972 -8 1306 28" stroke="#F5EECD" strokeOpacity="0.55" strokeWidth="1.5" fill="none" />
      <polygon points="40,16 82,21 58,52" fill="#8D9059" />
      <polygon points="104,23 146,27 123,58" fill="#C5C598" />
      <polygon points="168,29 210,32 188,63" fill="#F5EECD" />
      <polygon points="232,33 274,35 253,66" fill="#FFFFFF" opacity="0.92" />
      <polygon points="296,35 338,35 317,66" fill="#8D9059" />
      <polygon points="844,10 886,9 866,40" fill="#C5C598" />
      <polygon points="908,9 950,10 929,41" fill="#8D9059" />
      <polygon points="972,11 1014,13 992,44" fill="#F5EECD" />
      <polygon points="1036,14 1078,17 1055,48" fill="#C5C598" />
      <polygon points="1100,18 1142,22 1118,53" fill="#8D9059" />
      <polygon points="1164,23 1206,28 1181,58" fill="#FFFFFF" opacity="0.92" />
      <polygon points="1228,28 1270,33 1245,63" fill="#C5C598" />
    </svg>
  );
};
