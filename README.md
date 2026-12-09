<div align="center">

# 🌿 NagVenture — Nagcarlan, Laguna Tourist Itinerary Planner

**Mabuhay Nagcarlangin! Parine Na!**  
An interactive, mobile-responsive tourist discovery and custom itinerary web application for **Nagcarlan, Laguna**—built with **React + Tailwind CSS** on the frontend and architected for a **Pure Java OOP + SQLite** backend.

<br />

<img src="./images/nagcarlan-cemetery.jpg" alt="Nagcarlan Underground Cemetery — NagVenture Banner" width="760" style="border-radius: 16px;" />

<br /><br />

![React](https://img.shields.io/badge/React_18-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-38B2AC?style=for-the-badge&logo=tailwind-css&logoColor=white)
![Java](https://img.shields.io/badge/Java_OOP-ED8B00?style=for-the-badge&logo=openjdk&logoColor=white)
![SQLite](https://img.shields.io/badge/SQLite-003B57?style=for-the-badge&logo=sqlite&logoColor=white)
![Google Antigravity](https://img.shields.io/badge/Google_Antigravity-Agentic_IDE-654D3E?style=for-the-badge&logo=googlegemini&logoColor=F5EECD)

</div>

---

## ✨ About NagVenture

Nagcarlan's waterfalls, Spanish-era landmarks, upland coffee shops, local restaurants, and natural cold-spring resorts are scattered across **52 scenic barangays**. **NagVenture** helps visitors explore places by category, preview photo galleries and highlights, collect stops into a custom **Trip Plan**, and generate an origin-based itinerary ordered from the nearest stop along the way (*"pinakamalapit na madadaanan"*).

This project is developed as an **Object-Oriented Programming (OOP)** full-stack school final project by **Carlo Ventocilla**.

---

## 🛠️ Tech Stack

<div align="center">

| Layer | Technology | Visual Logo | Purpose |
| :--- | :--- | :---: | :--- |
| **Frontend** | **React 18** | <img src="https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/react/react-original.svg" width="40" height="40" alt="React" /> | Modular UI components (`HomeTab`, `ExploreTab`, `PlaceDetailModal`, `ItineraryModal`, `Navbar`, `AboutTab`) |
| **Styling** | **Tailwind CSS** | <img src="https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/tailwindcss/tailwindcss-original.svg" width="40" height="40" alt="Tailwind CSS" /> | Responsive Earth & Heritage theme (`#654D3E`, `#8D9059`, `#C5C598`, `#F5EECD`) + Warm Espresso Dark Mode |
| **Web Core** | **HTML5 / CSS3 / JS** | <img src="https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/html5/html5-original.svg" width="32" height="32" alt="HTML5" /> <img src="https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/css3/css3-original.svg" width="32" height="32" alt="CSS3" /> <img src="https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/javascript/javascript-original.svg" width="32" height="32" alt="JavaScript" /> | ES Modules (`placesData.js`, `api.js`), View Transitions API circular dark mode reveal, & custom animations |
| **Backend** | **Java (Pure Java OOP)** | <img src="https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/java/java-original.svg" width="40" height="40" alt="Java" /> | OOP domain hierarchy (`Place` → `TouristSpot`, `CoffeeShops`, `Restaurant`, `Resort`), route planning & HTTP API |
| **Database** | **SQLite (JDBC)** | <img src="https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/sqlite/sqlite-original.svg" width="40" height="40" alt="SQLite" /> | Lightweight persistent relational storage for Nagcarlan destinations and saved tourist itineraries |
| **AI IDE & Workflow** | **Google Antigravity** | <img src="https://img.shields.io/badge/Antigravity-654D3E?style=for-the-badge&logo=googlegemini&logoColor=F5EECD" alt="Google Antigravity" /> | Agentic AI-assisted UI/UX engineering, prototyping, verification, and iterative full-stack development |

</div>

---

## 🌟 Key Features

- **5-Slide Nagcarlan Hero Slideshow**: Auto-advancing Ken Burns slideshow featuring real local photography of *San Bartolome Apostol Parish Church*, *Nagcarlan Underground Cemetery*, *Bunga Twin Falls*, *Lake Yambo*, and *Scenic Mt. Banahaw / Nagcarlan Countryside*, paired with a hover flip-down festive heading (*Mabuhay Nagcarlangin!* → *Parine Na sa Nagcarlan!*), confetti burst, and background anthem music player (*Parine Na sa Nagcarlan*) with autoplay & volume settings.
- **Interactive Town History Carousel**: 6 historical chapters from 1571 to today featuring continuous smooth drift, click-to-focus center lock, Left/Right navigation, era timeline pills, and mobile swipe support.
- **25 Curated Nagcarlan Destinations Across 4 Categories**:
  - **Tourist Spots (4)**: *Landing Point*, *Yambo Lake*, *Bunga Falls*, *Underground Cemetery* (`Historical / Scenic Highlight`)
  - **Coffee Shops (9)**: *D&L Co.*, *Kape ni Bakla*, *Cafe Co*, *Hidden Brew*, *Orihinal*, *Palina Cafe*, *The Brew*, *Brew Houze*, *Mithiraya* (`Signature Drink`)
  - **Restaurants (3)**: *Elad's*, *Ralphjoy's*, *Brewsko Bistro* (`Must-Try Dish`)
  - **Resorts (9)**: *NFR*, *Batis ng Sinipian*, *Lorenza*, *Balai Silangan*, *Royo's Resort*, *Woodland Villa*, *Villa Elena*, *Villa Gregoria*, *Buddha Resort* (`Main Feature`)
- **Scrollable Detail Modal + Interactive Mini Gallery**: Every place opens in a smoothly scrollable detail view (`max-h-[85vh]`) with clickable Mini Gallery thumbnails that preview inside the main image frame.
- **Lanzones-Wrapped Filter Bar & Custom Identity Symbols**: Nagcarlan lanzones garland accents around the sticky frosted filter bar plus category identity icons (*Sun*, *Coffee Bean*, *Food*, *Water*).
- **Warm Espresso Dark Mode + View Transitions API**: Circular reveal animation expanding directly from the Sun/Moon toggle switch (with smooth CSS color transition fallback).
- **Mobile-First Responsive Experience**: Features a bespoke **Lanzones Menu Button** opening a slide-down frosted drawer, horizontal filter & preview carousels, and a viewport-pinned **My Trip Plan** bottom bar & expandable bottom sheet.
- **Backend-Ready Service Layer (`src/services/api.js`)**: Clean `async` API abstraction (`getPlaces()`, `generateItinerary(selectedIds, origin, days)`, `addPlace()`, `deletePlace()`, `saveItinerary()`) ready to connect to your Pure Java + SQLite server on `http://localhost:8080/api`.

---

## 📁 Project Structure

```text
NagVenture/
├── index.html                        # Entry point (Tailwind CDN + React 18 + ES Module loader)
├── styles.css                        # View Transitions, Dark Mode theme, Lanzones & animations
├── README.md                         # Project overview & tech stack documentation
├── images/                           # Real local Nagcarlan landmark photography
│   ├── bunga-falls.jpg
│   ├── nagcarlan-cemetery.jpg
│   ├── nagcarlan-church.jpg
│   ├── nagcarlan-presidencia.jpg
│   ├── nagcarlan-sunset.jpg
│   └── yambo-lake.jpg
├── audio/
│   └── parine-na-nagcarlan.mp3       # Nagcarlan background anthem
├── src/
│   ├── data/
│   │   └── placesData.js             # 25 Nagcarlan places, hero slides, history & origins
│   ├── services/
│   │   └── api.js                    # Backend-ready API adapter (mock now -> Java API ready)
│   ├── components/
│   │   ├── Icons.jsx                 # Category identity symbols & Lanzones SVGs
│   │   ├── Navbar.jsx                # Frosted navbar, Dark Mode switch & mobile Lanzones drawer
│   │   ├── HomeTab.jsx               # 5-slide hero, Town History spin & Traveler Preview
│   │   ├── ExploreTab.jsx            # Lanzones filter bar, cards w/ highlights & Trip Plan
│   │   ├── AboutTab.jsx              # About NagVenture, OOP notes & CRUD place manager
│   │   ├── PlaceDetailModal.jsx      # Scrollable modal + interactive Mini Gallery
│   │   └── ItineraryModal.jsx        # Origin-based nearest-stop multi-day itinerary planner
│   └── App.jsx                       # Root React application & View Transitions theme handler
└── backend/
    └── src/model/                    # Pure Java OOP models (in active development)
        ├── Place.java
        ├── TouristSpot.java
        └── CoffeeShops.java
```

---

## 🚀 How to Run Locally

1. Clone this repository:
   ```bash
   git clone https://github.com/doncardz/NagVenture.git
   cd NagVenture
   ```
2. Open the folder in **VS Code** and launch `index.html` using **Live Server** (`http://127.0.0.1:5500/`).
3. **Connecting the Pure Java + SQLite Backend (when ready)**:
   - Start your Java HTTP Server on `http://localhost:8080`.
   - Open `src/services/api.js` and change `const USE_BACKEND = false;` to `const USE_BACKEND = true;`.

---

## 🎨 Brand Color Palette

| Role | Color Name | Hex |
| :--- | :--- | :--- |
| Primary Dark / Contrast | Deep Earth Brown | `#654D3E` |
| Primary CTA / Highlights | Moss Olive Green | `#8D9059` |
| Borders & Soft Accents | Warm Sage | `#C5C598` |
| Light Canvas & Surfaces | Sunlit Cream | `#F5EECD` |
| Dark Mode Canvas | Warm Espresso | `#1C1613` |

---

<div align="center">
  Built with pride for <strong>Nagcarlan, Laguna</strong> · Created by <strong>Carlo Ventocilla</strong>
</div>
