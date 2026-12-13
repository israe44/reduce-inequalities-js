# Moubadara — Community Initiatives Management Platform

**Moubadara** is a lightweight web application designed to help citizens and local associations in Morocco discover, organize, and track community initiatives across cities such as Casablanca, Rabat, Marrakech, Fès, Tangier, and Agadir.

---

## Features

### Dashboard & Visualizations
- **6 Live KPI Cards**: Total Initiatives, Active Initiatives, Completed Initiatives, Total Participants, Total Organizers, and Total Donations (`MAD`).
- **5 Chart.js Visualizations**:
  - **Pie Chart** — Initiatives by Category
  - **Donut Chart** — Initiatives by Status
  - **Bar Chart** — Initiatives & Participants by Moroccan City
  - **Line Chart** — Initiatives & Registrations Trend
  - **Area Chart** — Completed Donation Volume (`MAD`) Over Time
- **Dynamic Filters**: Filter metrics and charts by time range (`Day`, `Week`, `Month`, `Year`) and by initiative category.

### Full CRUD Management (5 Entities)
Consistent listing, form, and modal experience across:
1. **Initiatives** — Title, Description, Category, City, Date, Status, Organizer
2. **Participants** — Full Name, Email, City, Phone, Registration Date
3. **Organizers** — Name, Email, Organization, City, Computed Number of Initiatives
4. **Donations** — Donor, Initiative, Amount (`MAD`), Date, Payment Status
5. **Categories** — Category Name, Description, Computed Number of Initiatives

Each entity supports:
- Real-time search and 2 attribute filters
- Clickable column sorting (chronological, numeric, alphabetical)
- Pagination (`10`, `25`, `50` items per page)
- Details modal (including linked initiatives for Organizers and Categories)
- Create and pre-filled Edit modals with client-side validation
- Delete confirmation modal with referential integrity checks
- UTF-8 BOM CSV export (Arabic and French accent compatible)
- Toast notifications

### Multilingual & RTL Support
- **French** (default), **Arabic** (full `dir="rtl"` layout), and **English**
- Language preference saved in `localStorage`

### Hybrid Data Strategy
- Seeds realistic Moroccan sample data from `data/seed.json` via `fetch()` (with an offline fallback) and fetches live Casablanca weather context from the Open-Meteo API.
- Persists all CRUD changes in `localStorage` and includes a **Reset Data** action to restore the initial dataset.

---

## Tech Stack

- **HTML5**
- **Tailwind CSS** (Play CDN with custom theme configuration)
- **Vanilla JavaScript (ES6+)** (modular classes & closures, no build step or backend required)
- **Chart.js**
- **LocalStorage**

---

## Project Structure

```text
.
├── index.html          # Application shell, login view, modals, and CDN setup
├── README.md           # Project documentation
├── .gitignore
├── css/
│   └── styles.css      # RTL/LTR typography rules and table scrollbar polish
├── data/
│   └── seed.json       # Initial Moroccan sample dataset
└── js/
    ├── config.js       # Storage keys, demo accounts, cities, statuses, fallback seed
    ├── i18n.js         # FR / AR / EN dictionaries, RTL switching, formatters
    ├── auth.js         # Demo login, session persistence, logout
    ├── storage.js      # DataStore class (fetch, LocalStorage CRUD, integrity checks)
    ├── ui.js           # Toasts, modals, status badges, mobile drawer toggle
    ├── crud.js         # CrudManager class (tables, filters, sorting, pagination, CSV)
    ├── dashboard.js    # DashboardManager class (KPIs, filters, 5 Chart.js charts)
    └── app.js          # App initialization, navigation routing, event wiring
```

---

## Getting Started

Because browsers restrict `fetch()` requests to local JSON files over `file://`, serve the project using a local static server:

1. **Clone the repository**
   ```bash
   git clone https://github.com/israe44/JAVASCRIPT-PROJECT-.git
   cd JAVASCRIPT-PROJECT-
   ```

2. **Start a local server**
   - Using Python:
     ```bash
     python -m http.server 8080
     ```
   - Or open the folder in VS Code and launch **Live Server**.

3. **Open in your browser**
   Visit `http://localhost:8080`.

---

## Demo Accounts

| Role | Email | Password |
| :--- | :--- | :--- |
| **Admin** | `admin@app.com` | `admin123` |
| **User** | `user@app.com` | `user123` |
