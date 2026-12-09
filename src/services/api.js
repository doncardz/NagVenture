/* ==========================================================================
   NagVenture — Backend-Ready API Service Layer (Frontend-Only Mock for Now)
   --------------------------------------------------------------------------
   WHEN YOUR PURE JAVA + SQLITE BACKEND IS READY:
   1. Start your Java HttpServer at http://localhost:8080
   2. Flip `USE_BACKEND = true` below
   3. Your Java endpoints (/api/places, /api/itinerary/generate, /api/itineraries)
      will seamlessly take over with ZERO changes needed in React components!
   ========================================================================== */

import { PLACES_DATA, ORIGINS } from "../data/placesData.js";

const USE_BACKEND  = false;
const API_BASE_URL = "http://localhost:8080/api";

// In-memory working copy while running frontend-only
let localPlaces = [...PLACES_DATA];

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

/**
 * Fetch all Nagcarlan destinations (Tourist Spots, Coffee Shops, Restaurants, Resorts).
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

/**
 * Generate a nearest-stop custom itinerary grouped by day(s) from the visitor's origin.
 * Backend hook: POST http://localhost:8080/api/itinerary/generate
 *
 * @param {number[]} selectedIds - IDs of places in the user's Trip Plan
 * @param {string} originCode - Origin point code ("SAN_PABLO", "LILIW", etc.)
 * @param {number} days - Number of trip days (1, 2, or 3)
 */
export async function generateItinerary(selectedIds, originCode = "SAN_PABLO", days = 1) {
  if (USE_BACKEND) {
    const response = await fetch(`${API_BASE_URL}/itinerary/generate`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ selectedIds, origin: originCode, days }),
    });
    if (!response.ok) throw new Error("Failed to generate itinerary");
    return response.json();
  }

  // Local Nearest-Stop Route Planner (Mirrors Java RoutePlanner.planNearestFirst())
  const origin = ORIGINS.find((o) => o.code === originCode) || ORIGINS[0];
  const remaining = selectedIds
    .map((id) => localPlaces.find((p) => p.id === id))
    .filter(Boolean);

  let curLat = origin.lat;
  let curLng = origin.lng;
  let prevName = origin.label;
  let totalKm = 0;
  let totalMins = 0;
  const orderedStops = [];

  while (remaining.length > 0) {
    let bestIdx = 0;
    let bestDist = Infinity;
    remaining.forEach((place, idx) => {
      const dist = haversineKm(curLat, curLng, place.latitude, place.longitude) * 1.28;
      if (dist < bestDist) {
        bestDist = dist;
        bestIdx = idx;
      }
    });

    const chosen = remaining.splice(bestIdx, 1)[0];
    const km = Math.round(bestDist * 10) / 10;
    const mins = Math.max(4, Math.round((km / 28) * 60));

    orderedStops.push({
      step: orderedStops.length + 1,
      place: chosen,
      distanceFromPreviousKm: km,
      estimatedDriveMinutes: mins,
      directionHint: `From ${prevName} → ${chosen.name} (${chosen.barangay})`,
    });

    totalKm += km;
    totalMins += mins;
    curLat = chosen.latitude;
    curLng = chosen.longitude;
    prevName = chosen.name;
  }

  // Group stops cleanly across the selected number of days
  const safeDays = Math.max(1, Math.min(3, Number(days) || 1));
  const perDay = Math.max(1, Math.ceil(orderedStops.length / safeDays));
  const dayGroups = [];
  for (let d = 0; d < safeDays; d++) {
    const slice = orderedStops.slice(d * perDay, (d + 1) * perDay);
    if (slice.length > 0) {
      dayGroups.push({ day: d + 1, stops: slice });
    }
  }

  return {
    origin,
    days: safeDays,
    legs: orderedStops,
    dayGroups,
    totalDistanceKm: Math.round(totalKm * 10) / 10,
    totalDriveMinutes: totalMins,
  };
}

/**
 * Load saved custom itineraries.
 * Backend hook: GET http://localhost:8080/api/itineraries
 */
export async function getSavedItineraries() {
  if (USE_BACKEND) {
    const response = await fetch(`${API_BASE_URL}/itineraries`);
    if (!response.ok) throw new Error("Failed to load itineraries");
    return response.json();
  }
  return JSON.parse(localStorage.getItem("nagventure_saved_trips") || "[]");
}

/**
 * Save a custom itinerary.
 * Backend hook: POST http://localhost:8080/api/itineraries
 */
export async function saveItinerary(record) {
  if (USE_BACKEND) {
    const response = await fetch(`${API_BASE_URL}/itineraries`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(record),
    });
    if (!response.ok) throw new Error("Failed to save itinerary");
    return response.json();
  }
  const existing = JSON.parse(localStorage.getItem("nagventure_saved_trips") || "[]");
  const updated = [record, ...existing];
  localStorage.setItem("nagventure_saved_trips", JSON.stringify(updated));
  return record;
}
