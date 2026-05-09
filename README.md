# 🌍 GeoPulse: Global City Insights Map

A professional-grade, real-time world map dashboard displaying live weather, air quality (AQI), population, and currency insights for 10 global cities.

## 🚀 Features
- **Interactive Map**: 2D Leaflet map with custom emoji markers and AQI pulse animations.
- **Real-Time Data**: Polls backend every 30 seconds for live updates.
- **Detailed Insights**: Click markers to see Temperature gauges, AQI indicators, and full data tables.
- **Historical Trends**: View 7-15 day historical graphs for temperature, humidity, AQI, and exchange rates.
- **Currency Comparison**: Live conversion of city currency to Indian Rupee (INR).
- **Responsive Design**: Premium dark-mode UI with glassmorphism, optimized for desktop and mobile.

## 🛠️ Technology Stack
- **Frontend**: Vite, React, Leaflet.js, Chart.js, Framer Motion, Lucide.
- **Backend**: Node.js, Express, MongoDB Atlas (Mongoose).
- **APIs**:
  - OpenWeatherMap (Weather & AQI)
  - GeoDB Cities (Population fallback)
  - ExchangeRate-API (Currency)

## 📂 Folder Structure
```text
GeoPulse/
├── client/              # Vite + React Frontend
│   ├── src/
│   │   ├── components/  # Map, Modal, Gauge, Sidebar, etc.
│   │   ├── hooks/       # useCityData (Polling logic)
│   │   ├── utils/       # Helpers and Constants
│   │   └── index.css    # Premium CSS Design System
├── server/              # Node.js + Express Backend
│   ├── src/
│   │   ├── config/      # DB Connection
│   │   ├── models/      # Mongoose Schemas
│   │   ├── routes/      # REST Endpoints
│   │   ├── services/    # API Integrations & Background Sync
│   │   └── index.js     # Entry point
└── .env                 # Environment Variables
```

## ⚙️ Setup Instructions

### 1. Backend Setup
1. Navigate to `server/`
2. Create/edit `.env` file and add your API keys and Firebase credentials:
   ```env
   PORT=5000
   FIREBASE_PROJECT_ID=your-project-id
   FIREBASE_CLIENT_EMAIL=your-client-email
   FIREBASE_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\n...\n"
   OPENWEATHER_API_KEY=your_key
   GEODB_API_KEY=your_key
   EXCHANGERATE_API_KEY=your_key
   ```
3. Start the server:
   ```bash
   npm run dev
   ```

### 📈 Database Strategy (Firebase Firestore)
- **Collection**: `snapshots`
- **Historical Tracking**: A background job syncs city data every hour.
- **Index Note**: Firestore may require you to create a composite index for the historical trends query (`cityId` ASC, `fetchedAt` ASC). The API will provide a link in the console logs if an index is missing.
