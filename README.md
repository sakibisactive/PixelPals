# 👾 PixelPals - Virtual Pet Simulator

![PixelPals Banner](https://img.shields.io/badge/Stack-MERN%20%7C%20Redis%20%7C%20Tailwind-indigo)
![Node Cron](https://img.shields.io/badge/Background-Node--Cron-emerald)
![License](https://img.shields.io/badge/License-MIT-blue)

PixelPals is a Tamagotchi-style virtual pet simulator developed with the MERN stack (MongoDB, Express, React, Node.js), Upstash Redis caching, real-time stat decay background tasks, 8-bit sound synthesis, and deployment configurations for Vercel and Render.

---

## 🌟 Key Features

- **5 Unique Pet Species**: Cats, Dogs, Dragons, Unicorns, and Robots with distinct visual pixel representations and stat decay/gain traits.
- **Real-Time Stat Decay & Cron**: Node.js `node-cron` background scheduler running every 5 minutes with per-second exact time math.
- **Upstash Redis Caching**: Status cached (`pet:status:${petId}`) with 30s TTL and automatic invalidation on care actions.
- **Interactive Care Actions**: Feed (regular, premium, treat), Play (fetch, tug-of-war, puzzle, minigame), Clean, Sleep, and Heal with 5-second cooldown overlay.
- **Web Audio API Synthesizer**: Built-in 8-bit sound effects for eating, playing, sleeping, healing, and leveling up.
- **Target-Clicker Minigame**: Earn virtual coins and boost pet happiness in a fast-paced 15-second minigame.
- **Admin & Instructor Dashboard**: Protected with master password (`PixelMaster2026!`), analytics breakdown, pet resurrection, stat override controls, and CSV export.
- **PWA Capable**: Service worker caching and web application manifest.

---

## 📂 Project Structure

```
PixelPals/
├── server/               # Node.js + Express backend
│   ├── config/           # DB, Redis & Logger configuration
│   ├── controllers/      # Pet, Auth, Shop, Admin & Leaderboard controllers
│   ├── models/           # Mongoose schemas (Pet, User, PetAction, ErrorLog)
│   ├── routes/           # Express API endpoints
│   ├── seeds/            # Database seeder (seedPets.js)
│   └── services/         # Stat decay logic & node-cron background scheduler
├── client/               # React + Vite frontend
│   ├── src/
│   │   ├── components/   # PetDisplay, StatBars, ActionButtons, AdoptionCenter, etc.
│   │   ├── hooks/        # Custom hooks (usePetStatus, usePetActions)
│   │   ├── services/     # Web Audio synthesizer & Axios API client
│   │   └── store/        # Redux Toolkit store + redux-persist
│   └── vercel.json       # Deployment proxy rewrite configuration
├── PROJECT_SUMMARY.md    # Credentials, website summary & detailed documentation
└── README.md
```

---

## 🚀 Quick Start

1. Configure environment variables in `server/.env`:
   ```env
   PORT=5000
   MONGODB_URI=your_mongodb_atlas_uri
   ADMIN_MASTER_PASSWORD=PixelMaster2026!
   ```

2. Start the Express Backend:
   ```bash
   cd server
   npm install
   npm run dev
   ```

3. Seed initial database (after setting MONGODB_URI):
   ```bash
   cd server
   npm run seed
   ```

4. Start the React Frontend:
   ```bash
   cd client
   npm install
   npm run dev
   ```
   Access application at `http://localhost:5173`.
