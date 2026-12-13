# Finderr

Finderr is a frontend web application for discovering, organizing, and managing social initiatives, volunteering opportunities, and community activities.

## Tech Stack

- HTML5
- Vanilla JavaScript (ES6+ Modules)
- Tailwind CSS
- Chart.js
- Lucide Icons
- Vite

## Getting Started

```bash
npm install
npm run dev
```

To build for production:

```bash
npm run build
npm run preview
```

## Demo Accounts

- **Administrator:** `admin@app.com` / `admin123`
- **Volunteer:** `user@app.com` / `user123`

> Note: Authentication and persistence use LocalStorage for demonstration purposes only.

## Project Structure

- `public/data/initial-data.json`: Initial dataset loaded via `fetch()`
- `src/js/entities/`: ES6 entity classes (`Initiative`, `Opportunity`, `Application`, `Volunteer`, `Category`)
- `src/js/services/`: `storage.js`, `dataService.js`, `authService.js`
- `src/js/components/`: Reusable UI components (`sidebar`, `navbar`, `modal`, `notification`, `table`, `pagination`, `crudLayout`, `badges`, `icons`)
- `src/js/pages/`: Application views (Login, Dashboard, Home, Explore, Nearby, Initiative Details, My Applications, Volunteers, Opportunities, Applications, Categories, Community, Profile, Settings)
- `src/js/i18n/`: French (default), English, and Arabic (RTL) translations
- `src/js/utils/`: Validation, CSV export, and helper functions
