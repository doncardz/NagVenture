/* ==========================================================================
   NagVenture — Backend-Ready API Service Layer (Frontend-Only Mock for Now)
   --------------------------------------------------------------------------
   WHEN YOUR PURE JAVA + SQLITE BACKEND IS READY:
   1. Start your Java HttpServer at http://localhost:8080
   2. Flip `USE_BACKEND = true` below
   3. Your Java endpoints:
      - GET    /api/places
      - POST   /api/places
      - DELETE /api/places/:id
      - POST   /api/itinerary/generate  { selectedIds, originText, days, mode, startTimeMins }
      - GET    /api/itineraries
      - POST   /api/itineraries
      - DELETE /api/itineraries/:id
      will seamlessly take over with ZERO changes needed in React components!
   ========================================================================== */

import { PLACES_DATA } from "../data/placesData.js?v=20261209f";

const USE_BACKEND  = false;
const AUTO_CONNECT_JAVA_ITINERARIES = true; // Auto-uses Pure Java HttpServer (:8080) when running, else graceful localStorage fallback
const API_BASE_URL = "http://localhost:8080/api";
const SAVED_TRIPS_KEY = "nagventure_saved_trips_v2";

async function fetchWithTimeout(url, options = {}, timeoutMs = 900) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, { ...options, signal: controller.signal });
  } finally {
    clearTimeout(timer);
  }
}

// In-memory working copy while running frontend-only
let localPlaces = [...PLACES_DATA];

// ==================== NAGCARLAN HIGHWAY GATEWAY RESOLVER ====================
const GATEWAYS = {
  SOUTHWEST: {
    entryLabel: "Via San Pablo–Rizal–Nagcarlan Rd",
    lat: 14.1080,
    lng: 121.3620,
    keywords: [
      "san pablo", "manila", "ncr", "makati", "bgc", "taguig", "quezon city",
      "alabang", "cavite", "batangas", "lipa", "sto tomas", "santo tomas",
      "tanauan", "tagaytay", "calamba", "sta rosa", "santa rosa", "cabuyao",
      "binan", "san pedro", "tiaong", "rizal",
    ],
  },
  EAST: {
    entryLabel: "Via Liliw–Nagcarlan Rd",
    lat: 14.1295,
    lng: 121.4380,
    keywords: ["liliw", "majayjay", "lucban", "tayabas", "lucena", "quezon", "luisiana", "cavinti", "sariaya"],
  },
  NORTH: {
    entryLabel: "Via Magdalena–Nagcarlan Rd",
    lat: 14.1560,
    lng: 121.4150,
    keywords: ["santa cruz", "sta cruz", "sta. cruz", "pagsanjan", "magdalena", "lumban", "kalayaan", "paete", "pakil", "pangil", "siniloan", "pila"],
  },
  NORTHWEST: {
    entryLabel: "Via Calauan–Nagcarlan Rd",
    lat: 14.1420,
    lng: 121.3720,
    keywords: ["calauan", "los banos", "los baños", "uplb", "bay", "victoria", "alaminos"],
  },
  TOWN: {
    entryLabel: "Starting in Nagcarlan Town Center",
    lat: 14.1364,
    lng: 121.4162,
    keywords: ["nagcarlan", "poblacion", "town plaza"],
  },
};

export const QUICK_ORIGINS = ["San Pablo City", "Manila", "Liliw", "Santa Cruz", "Los Baños"];

export function resolveOrigin(rawText) {
  const cleaned = (rawText || "").trim() || "San Pablo City";
  const lower = cleaned.toLowerCase();
  for (const gw of Object.values(GATEWAYS)) {
    if (gw.keywords.some((kw) => lower.includes(kw))) {
      return { userLocation: cleaned, entryLabel: gw.entryLabel, lat: gw.lat, lng: gw.lng };
    }
  }
  return {
    userLocation: cleaned,
    entryLabel: GATEWAYS.SOUTHWEST.entryLabel,
    lat: GATEWAYS.SOUTHWEST.lat,
    lng: GATEWAYS.SOUTHWEST.lng,
  };
}

// ==================== ROUTE & SCHEDULE HELPERS (Mirrors Java OOP Strategies) ====================
function haversineKm(lat1, lon1, lat2, lon2) {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

function getStayMinutes(place) {
  if (place.category === "Resort") return 150;
  if (place.category === "Coffee Shop") return 90;
  if (place.category === "Restaurant") return 75;
  if (place.id === 1) return 90; // Landing Point sunset
  return 75;
}

function getIdealWindow(place) {
  if (place.id === 2) return { idealStart: 7 * 60,       min: 6 * 60 + 30, max: 11 * 60 }; // Yambo Lake
  if (place.id === 3) return { idealStart: 8 * 60,       min: 7 * 60,      max: 12 * 60 }; // Bunga Falls
  if (place.id === 4) return { idealStart: 8 * 60 + 30,  min: 8 * 60,      max: 14 * 60 }; // Underground Cemetery
  if (place.id === 1) return { idealStart: 16 * 60 + 30, min: 15 * 60 + 30, max: 18 * 60 + 30 }; // Landing Point Sunset
  if (place.category === "Resort") return { idealStart: 9 * 60 + 30, min: 8 * 60, max: 16 * 60 };
  if (place.category === "Restaurant") {
    if (place.id === 16) return { idealStart: 17 * 60 + 30, min: 17 * 60, max: 21 * 60 }; // Brewsko Bistro Dinner
    return { idealStart: 12 * 60, min: 11 * 60, max: 14 * 60 + 30 }; // Lunch
  }
  if (place.category === "Coffee Shop") {
    // Strictly 3:00 PM – 12:00 AM window
    if (place.id === 12 || place.id === 6) return { idealStart: 18 * 60 + 30, min: 15 * 60, max: 24 * 60 };
    if (place.id === 9 || place.id === 11 || place.id === 13) return { idealStart: 17 * 60, min: 15 * 60, max: 24 * 60 };
    return { idealStart: 15 * 60 + 30, min: 15 * 60, max: 24 * 60 };
  }
  return { idealStart: 9 * 60, min: 7 * 60, max: 17 * 60 };
}

function formatClock(totalMins) {
  const wrapped = ((Math.round(totalMins) % 1440) + 1440) % 1440;
  const h24 = Math.floor(wrapped / 60);
  const m = wrapped % 60;
  const suffix = h24 >= 12 ? "PM" : "AM";
  const h12 = h24 % 12 === 0 ? 12 : h24 % 12;
  return `${h12}:${String(m).padStart(2, "0")} ${suffix}`;
}

// ==================== PLACES ENDPOINTS ====================

/**
 * Fetch all Nagcarlan destinations.
 * Backend hook: GET http://localhost:8080/api/places
 */
export async function getPlaces() {
  if (USE_BACKEND) {
    const response = await fetch(`${API_BASE_URL}/places`);
    if (!response.ok) throw new Error("Failed to load places from Java backend");
    return response.json();
  }
  return [...localPlaces];
}

/**
 * Add a new destination.
 * Backend hook: POST http://localhost:8080/api/places
 */
export async function addPlace(newPlace) {
  if (USE_BACKEND) {
    const response = await fetch(`${API_BASE_URL}/places`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(newPlace),
    });
    if (!response.ok) throw new Error("Failed to add place");
    return response.json();
  }
  localPlaces = [...localPlaces, newPlace];
  return newPlace;
}

/**
 * Delete a destination by ID.
 * Backend hook: DELETE http://localhost:8080/api/places/:id
 */
export async function deletePlace(id) {
  if (USE_BACKEND) {
    const response = await fetch(`${API_BASE_URL}/places/${id}`, {
      method: "DELETE",
    });
    if (!response.ok) throw new Error("Failed to delete place");
    return true;
  }
  localPlaces = localPlaces.filter((p) => p.id !== id);
  return true;
}

// ==================== CUSTOM ITINERARY ENDPOINTS ====================

/**
 * Generate a custom Nagcarlan itinerary using either:
 *   - "SMART_TIME" (Morning -> Lunch -> Sunset -> 3 PM–12 AM Cafes)
 *   - "NEAREST"    (Closest stop first along the user's highway entry)
 *
 * Backend hook: POST http://localhost:8080/api/itinerary/generate
 */
export async function generateItinerary({
  selectedIds = [],
  originText = "San Pablo City",
  days = 1,
  mode = "SMART_TIME",
  startTimeMins = 8 * 60,
} = {}) {
  if (USE_BACKEND) {
    const response = await fetch(`${API_BASE_URL}/itinerary/generate`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ selectedIds, originText, days, mode, startTimeMins }),
    });
    if (!response.ok) throw new Error("Failed to generate itinerary");
    return response.json();
  }

  const origin = resolveOrigin(originText);
  const selectedPlaces = selectedIds
    .map((id) => localPlaces.find((p) => p.id === id))
    .filter(Boolean);

  if (selectedPlaces.length === 0) {
    return { origin, days, mode, startTimeMins, dayGroups: [], totalDistanceKm: 0, totalDriveMinutes: 0 };
  }

  let ordered = [];
  if (mode === "SMART_TIME") {
    ordered = [...selectedPlaces].sort((a, b) => {
      const wa = getIdealWindow(a).idealStart;
      const wb = getIdealWindow(b).idealStart;
      if (wa !== wb) return wa - wb;
      return (
        haversineKm(origin.lat, origin.lng, a.latitude, a.longitude) -
        haversineKm(origin.lat, origin.lng, b.latitude, b.longitude)
      );
    });
  } else {
    const remaining = [...selectedPlaces];
    let cLat = origin.lat;
    let cLng = origin.lng;
    while (remaining.length > 0) {
      let bestIdx = 0;
      let bestDist = Infinity;
      remaining.forEach((p, idx) => {
        const d = haversineKm(cLat, cLng, p.latitude, p.longitude);
        if (d < bestDist) {
          bestDist = d;
          bestIdx = idx;
        }
      });
      const picked = remaining.splice(bestIdx, 1)[0];
      ordered.push(picked);
      cLat = picked.latitude;
      cLng = picked.longitude;
    }
  }

  const safeDays = Math.max(1, Math.min(3, Number(days) || 1));
  const perDay = Math.max(1, Math.ceil(ordered.length / safeDays));
  const dayGroups = [];
  let totalKm = 0;
  let totalDrive = 0;
  let stepNum = 1;

  for (let d = 0; d < safeDays; d++) {
    const slice = ordered.slice(d * perDay, (d + 1) * perDay);
    if (slice.length === 0) continue;

    let curLat = origin.lat;
    let curLng = origin.lng;
    let prevName = origin.userLocation;
    let clock = startTimeMins;
    const stops = [];

    slice.forEach((place) => {
      const km = Math.round(haversineKm(curLat, curLng, place.latitude, place.longitude) * 1.28 * 10) / 10;
      const driveMins = Math.max(5, Math.round((km / 28) * 60));
      const stayMins = getStayMinutes(place);
      const win = getIdealWindow(place);

      let arrival = clock + driveMins;
      if (mode === "SMART_TIME" && arrival < win.min) {
        arrival = win.min;
      }
      const departure = arrival + stayMins;
      const isMatch = arrival >= win.min - 30 && arrival <= win.max;

      stops.push({
        step: stepNum++,
        place,
        distanceKm: km,
        driveMins,
        timeSlot: `${formatClock(arrival)} – ${formatClock(departure)}`,
        fromLabel: prevName,
        isMatch,
      });

      totalKm += km;
      totalDrive += driveMins;
      curLat = place.latitude;
      curLng = place.longitude;
      prevName = place.name;
      clock = departure;
    });

    dayGroups.push({
      day: d + 1,
      rangeLabel: `${stops[0].timeSlot.split(" – ")[0]} – ${stops[stops.length - 1].timeSlot.split(" – ")[1]}`,
      stops,
    });
  }

  return {
    origin,
    days: safeDays,
    mode,
    startTimeMins,
    dayGroups,
    totalDistanceKm: Math.round(totalKm * 10) / 10,
    totalDriveMinutes: totalDrive,
  };
}

/**
 * Load saved custom itineraries.
 * Automatically connects to Pure Java + SQLite (GET http://localhost:8080/api/itineraries)
 * when ApiServer is running, with graceful localStorage fallback when running frontend-only.
 */
export async function getSavedItineraries() {
  if (USE_BACKEND || AUTO_CONNECT_JAVA_ITINERARIES) {
    try {
      const response = await fetchWithTimeout(`${API_BASE_URL}/itineraries`);
      if (response.ok) return await response.json();
    } catch {
      if (USE_BACKEND) throw new Error("Failed to load itineraries from Java backend");
    }
  }
  try {
    return JSON.parse(localStorage.getItem(SAVED_TRIPS_KEY) || "[]");
  } catch {
    return [];
  }
}

/**
 * Save a custom itinerary.
 * Automatically persists to SQLite via POST http://localhost:8080/api/itineraries
 * when ApiServer is running, with graceful localStorage fallback offline.
 */
export async function saveItinerary(record) {
  if (USE_BACKEND || AUTO_CONNECT_JAVA_ITINERARIES) {
    try {
      const response = await fetchWithTimeout(`${API_BASE_URL}/itineraries`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(record),
      });
      if (response.ok) return await response.json();
    } catch {
      if (USE_BACKEND) throw new Error("Failed to save itinerary to Java backend");
    }
  }
  const existing = await getSavedItineraries();
  const updated = [record, ...existing];
  localStorage.setItem(SAVED_TRIPS_KEY, JSON.stringify(updated));
  return record;
}

/**
 * Delete a saved itinerary by ID.
 * Automatically deletes from SQLite via DELETE http://localhost:8080/api/itineraries/:id
 * when ApiServer is running, with graceful localStorage fallback offline.
 */
export async function deleteItinerary(id) {
  if (USE_BACKEND || AUTO_CONNECT_JAVA_ITINERARIES) {
    try {
      const response = await fetchWithTimeout(`${API_BASE_URL}/itineraries/${id}`, {
        method: "DELETE",
      });
      if (response.ok) return true;
    } catch {
      if (USE_BACKEND) throw new Error("Failed to delete itinerary from Java backend");
    }
  }
  const existing = await getSavedItineraries();
  const updated = existing.filter((t) => t.id !== id);
  localStorage.setItem(SAVED_TRIPS_KEY, JSON.stringify(updated));
  return true;
}
