<div align="center">

# 🌿 NagVenture — Nagcarlan, Laguna Tourist Discovery & Itinerary Planner

**Mabuhay Nagcarlangin! Parine Na!**  
An interactive, mobile-responsive tourist discovery and custom itinerary web application for **Nagcarlan, Laguna**—built with **HTML5, Tailwind CSS, and React 18** on the frontend and powered by a **Pure Java OOP (`HttpServer`) + SQLite (`JDBC`)** backend.

<br />

<img src="./images/nagcarlan-cemetery.jpg" alt="Nagcarlan Underground Cemetery — NagVenture Banner" width="760" style="border-radius: 16px;" />

<br /><br />

![React](https://img.shields.io/badge/React_18-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-38B2AC?style=for-the-badge&logo=tailwind-css&logoColor=white)
![Java](https://img.shields.io/badge/Pure_Java_OOP-ED8B00?style=for-the-badge&logo=openjdk&logoColor=white)
![SQLite](https://img.shields.io/badge/SQLite_JDBC-003B57?style=for-the-badge&logo=sqlite&logoColor=white)
![Google Antigravity](https://img.shields.io/badge/Google_Antigravity-Agentic_IDE-654D3E?style=for-the-badge&logo=googlegemini&logoColor=F5EECD)

</div>

---

## ✨ About NagVenture

Nagcarlan's historic Spanish-era landmarks, crater lakes, waterfalls, upland coffee shops, local restaurants, and natural cold-spring resorts are spread across **52 scenic barangays**. **NagVenture** provides an easy and simple trip-planning system paired directly with the destinations themselves—letting travelers browse real photo galleries, check best visiting hours and seasons, read honest *What to Expect* notes, spin a category roulette when indecisive, and generate an origin-based day schedule ordered from the nearest stop along the way (*"pinakamalapit na madadaanan"*).

### 👥 Project Team — STI College San Pablo (2nd-Year BSIT)
Proudly built by **pure Nagcarlangins together with one teammate from Dolores**:
- **Lead Developer:** John Carlo Ventocilla
- **Co-Developers:** Jhanelle Bisco, Sharen Kim Coronado, Charl Vincent Valdez, Mark Ahron Arbhizo

---

## 🛠️ Tech Stack

<div align="center">

| Layer | Technology | Visual Logo | Purpose |
| :--- | :--- | :---: | :--- |
| **Frontend** | **React 18** | <img src="https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/react/react-original.svg" width="38" height="38" alt="React" /> | Modular UI components (`HomeTab`, `RouletteSection`, `ExploreTab`, `PlaceDetailModal`, `ItineraryModal`, `Navbar`, `AboutTab`) |
| **Styling** | **Tailwind CSS** | <img src="https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/tailwindcss/tailwindcss-original.svg" width="38" height="38" alt="Tailwind CSS" /> | Sunlit Heritage Light Mode (`#654D3E`, `#8D9059`, `#C5C598`, `#F5EECD`, `#FFFFFF`) + Warm Espresso Dark Mode (`#1C1613`) |
| **Web Core** | **HTML5 / CSS3 / JS** | <img src="https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/html5/html5-original.svg" width="30" height="30" alt="HTML5" /> <img src="https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/css3/css3-original.svg" width="30" height="30" alt="CSS3" /> <img src="https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/javascript/javascript-original.svg" width="30" height="30" alt="JavaScript" /> | ES Modules (`placesData.js`, `api.js`), View Transitions API circular reveal, scroll-story & mobile animations |
| **Backend** | **Pure Java OOP (`HttpServer`)** | <img src="https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/java/java-original.svg" width="38" height="38" alt="Java" /> | OOP domain hierarchy (`Place` → `TouristSpot`, `CoffeeShops`, `Restaurant`, `Resort`) + REST API on port `8080` |
| **Database** | **SQLite (JDBC)** | <img src="https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/sqlite/sqlite-original.svg" width="38" height="38" alt="SQLite" /> | Single-file persistent relational database (`backend/nagventure.db`) with `PreparedStatement` CRUD |
| **AI IDE** | **Google Antigravity** | <img src="https://img.shields.io/badge/Antigravity-654D3E?style=for-the-badge&logo=googlegemini&logoColor=F5EECD" alt="Google Antigravity" /> | Agentic AI-assisted UI/UX engineering, verification, documentation, and full-stack mentorship |

</div>

---

## 🌟 Key Features

- **4-Section Home Scroll Story**:
  1. **5-Slide Welcome Hero**: Ken Burns slideshow (*San Bartolome Apostol Parish Church*, *Nagcarlan Underground Cemetery*, *Bunga Twin Falls*, *Lake Yambo*, *Mt. Banahaw Countryside*), festive Banderitas, hover/tap 3D flip greeting (*"Mabuhay Nagcarlangin!"* → *"Parine Na sa Nagcarlan!"*) with confetti, and *"Parine Na!"* background music player.
  2. **Town History Carousel**: 6 historical chapters from 1571 to today with smooth continuous drift, click-to-focus center lock, timeline pills, and swipe support.
  3. **Traveler Preview**: Visual expectation cards with direct jumps into Explore categories.
  4. **“Saan Tayo?” Roulette**: Locals' per-category spinning wheel using strictly curated NagVenture places—spin and automatically open the winning destination's detail card.
- **26 Curated Nagcarlan Destinations Across 4 Categories + Top 3 Rankings**:
  - **Tourist Spots (4)**: *Nagcarlan Underground Cemetery* (#1), *Landing Point (Mount Cristobal)* (#2), *Yambo Lake* (#3), *Bunga Twin Falls*
  - **Coffee Shops (10)**: *Hidden Brew* (#1), *Orihinal* (#2), *Earthians 8823 Cafe* (#3), *D&L co.*, *Kape ni Bakla*, *Cafe Co*, *Palina Cafe*, *The Brew*, *Brew Houze*, *Mithiraya*
  - **Restaurants (3)**: *Ralphjoy's* (#1), *Elad's* (#2), *Brewsko Bistro* (#3)
  - **Resorts (9)**: *Nagcarlan Forest Resort (NFR)* (#1), *Villa Elena* (#2), *Buddha Resort* (#3), *Batis ng Sinipian*, *Lorenza*, *Balai Silangan*, *Royo's Resort*, *Woodland Villa*, *Villa Gregoria*
- **Scrollable Detail Modal + Interactive Mini Gallery**: Displays Description, Scenic Highlight, Best Time, Best Month, numbered *What to Expect* checklist, and clickable multi-photo Mini Gallery thumbnails.
- **3-Step Custom Tourist Itinerary Planner**: Starts cleanly cleared (`0 stops`) on load; supports any starting origin, **Smart Time Schedule** vs. **Nearest Route First**, 1–3 day itineraries, **Copy for Messenger**, **Print / Save PDF**, and **SQLite-persisted Saved Trips**.
- **Sunlit Heritage Light Mode & Warm Espresso Dark Mode**: Smooth circular reveal via the **View Transitions API** plus mobile-optimized animations and bespoke **Lanzones** navigation drawer.
- **Complete Project Documentation**: Included directly as [NagVenture_Project_Documentation.docx](./NagVenture_Project_Documentation.docx).

---

## 📁 Project Structure

```text
NagVenture/
├── index.html                            # Entry point (Tailwind CDN + React 18 + ES Module loader)
├── styles.css                            # Sunlit Light Mode, Warm Espresso Dark Mode & mobile animations
├── README.md                             # Project overview & setup guide
├── NagVenture_Project_Documentation.docx # Full Word project documentation (with screenshots & OOP guide)
├── images/                               # 57+ real Nagcarlan destination photos, logos, favicon & loader
├── audio/
│   └── parine-na-nagcarlan.mp3           # Nagcarlan background anthem
├── src/
│   ├── data/placesData.js                # 26 curated places, 5 hero slides & Town History chapters
│   ├── services/api.js                   # Auto-connecting Java API client + origin-based itinerary planner
│   ├── components/
│   │   ├── Icons.jsx                     # Category SVG icons, trophy badges, Banderitas & Lanzones
│   │   ├── Navbar.jsx                    # Frosted navbar, Dark Mode switch & mobile Lanzones drawer
│   │   ├── HomeTab.jsx                   # 4-section Home scroll story
│   │   ├── RouletteSection.jsx           # "Saan Tayo?" per-category roulette wheel
│   │   ├── ExploreTab.jsx                # Top 3 shelves, Lanzones filter bar & My Trip Plan sidebar
│   │   ├── PlaceDetailModal.jsx          # Scrollable place guide + interactive Mini Gallery
│   │   ├── ItineraryModal.jsx            # 3-step Custom Tourist Itinerary Planner
│   │   └── AboutTab.jsx                  # Project story, STI San Pablo BSIT team & Saved Itineraries
│   └── App.jsx                           # Root React app, audio controller & theme transitions
└── backend/
    ├── start-backend.bat                 # 1-click Windows compiler & server launcher
    ├── nagventure.db                     # Persistent SQLite database
    └── src/
        ├── model/                        # Place (abstract), TouristSpot, CoffeeShops, Restaurant, Resort
        ├── db/DatabaseManager.java       # SQLite JDBC connection, table init, OOP seeding & CRUD
        └── server/ApiServer.java         # Pure Java HttpServer on port 8080 (/api/health, /api/itineraries)
```

---

## 🚀 How to Run Locally

1. **Clone this repository:**
   ```bash
   git clone https://github.com/doncardz/NagVenture.git
   cd NagVenture
   ```
2. **Start the Pure Java + SQLite Backend (optional — frontend auto-connects when running!):**
   - Double-click **`backend\start-backend.bat`**, or run in PowerShell:
     ```powershell
     cd backend
     javac -cp ".;lib\sqlite-jdbc.jar" src\model\*.java src\db\DatabaseManager.java src\server\ApiServer.java
     java --enable-native-access=ALL-UNNAMED -cp ".;lib\sqlite-jdbc.jar" src.server.ApiServer
     ```
   - Verify live server: `http://localhost:8080/api/health`
3. **Launch the Frontend:**
   - Open `index.html` using **VS Code Live Server**, or run `java -m jdk.httpserver -b 127.0.0.1 -p 5501` and visit `http://127.0.0.1:5501/`.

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
  Built with pride for <strong>Nagcarlan, Laguna</strong> · <strong>STI College San Pablo — 2nd-Year BSIT</strong><br />
  Lead Dev: <strong>John Carlo Ventocilla</strong> · Co-Devs: Jhanelle Bisco, Sharen Kim Coronado, Charl Vincent Valdez, Mark Ahron Arbhizo
</div>
