# PixelPals - Tamagotchi Virtual Pet Simulator (MERN Stack)

PixelPals is a full-stack, Tamagotchi-style virtual pet simulator built on the MERN stack (MongoDB Atlas, Express.js, React.js, Node.js) with Upstash Redis caching, background stat decay powered by `node-cron`, retro 8-bit sound synthesis via the Web Audio API, target-clicking minigames, a protected admin analytics dashboard, pet diary, and pet graveyard.

---

## 🔑 Login & Access Credentials

### 1. User Login & Registration Landing Screen
- **First Screen Experience**: Unauthenticated visitors are presented with a glassmorphic **Log In / Register** landing screen.
- **Registration**: New users register with username, email, and password, receiving a starter bonus of 150 virtual coins.
- **Daily Login Streak**: Returning users earn consecutive daily login streak bonuses (+50 coins * streak count).
- **Quick Demo Mode**: One-click **Demo Login** button available for fast testing and grading.

### 2. Master Admin Dashboard
- **Dashboard Access**: Click the Shield icon in the top navigation header or visit Admin view.
- **Master Admin Password**: `PixelMaster2026!`
- **Capabilities**: View global analytics, resurrect deceased pets, override stat values, broadcast system notifications to all users, and download full CSV reports.

### 3. Pre-seeded Demo User Account
- **Username**: `PixelMaster`
- **Password**: `PixelUser2026!`
- **Starter Balance**: 500 Virtual Coins & Full Inventory (Treats, Gourmet Feast, Toy Ball, Medkit)

---

## 🍃 MongoDB Atlas Configuration Space

> [!IMPORTANT]
> **Database Setup Instructions**: As requested, the space for your MongoDB connection string is left blank below. Once you create your MongoDB database manually and obtain your connection string, paste it into `server/.env` under `MONGODB_URI`.

```env
MONGODB_URI=mongodb+srv://shahriarsakib1205_db_user:NPp24gax3nebklYA@cluster0.96qdtkd.mongodb.net/pixelpals?retryWrites=true&w=majority
```

### Database Seeding Instructions
Once you have pasted your `MONGODB_URI` in `server/.env`, populate the database by executing:
```bash
cd server
npm run seed
```
This will automatically seed:
1. 5 Default Pets (Whiskers the Cat, Barkley the Dog, Ignis the Dragon, Sparkle the Unicorn, Byte-01 the Robot) with initial stats and traits.
2. Demo user account (`PixelMaster`).
3. Audit log history entries.

---

## 🚀 Key System Features

### 1. Pet Species & Traits (5 Pet Types)
- **Cat**: Independent feline. Happiness decay is 30% slower.
- **Dog**: Social pup. Gains +20% extra happiness when playing.
- **Dragon**: Mythical dragon. Demanding care, but awards double experience points (2x XP).
- **Unicorn**: Magical creature. Restores health 50% faster during medical care.
- **Robot**: High-tech cybernetic pet. Cleanliness decays 50% slower; recharges energy when resting.

### 2. Real-Time Background Stat Decay System
- **Node-Cron Scheduler**: Runs every 5 minutes in background.
- **Exact Per-Second Formula**:
  - **Hunger**: -2.0 / min
  - **Happiness**: -1.0 / min (faster if hunger < 30)
  - **Energy**: -1.5 / min awake, +4.0 / min sleeping
  - **Cleanliness**: -0.5 / min
  - **Health**: -1.0 / min if any stat < 30; -3.0 / min if hunger = 0
- **Death**: If health reaches 0, `isAlive` becomes `false` and `deathReason` is saved.
- **Leveling**: 100 XP per level increases maximum stat capacity by +5 points.

### 3. Redis Caching & Performance (Upstash Redis)
- **Status Caching**: `pet:status:${petId}` with a 30-second TTL.
- **History Caching**: `pet:history:${petId}` with a 60-second TTL.
- **Cache Invalidation**: Automatically clears cache keys whenever any care action (feed, play, clean, sleep, heal) occurs.
- **Fallback Support**: Includes automatic in-memory cache fallback when Upstash Redis credentials are not provided.

### 4. Audio & Micro-Interactions
- **Web Audio API Synthesizer**: Generates authentic 8-bit sound effects (munching crunch, happy squeaks, lullabies, level-up fanfare, and button clicks) with zero external network dependencies.
- **Haptic Feedback**: Mobile device vibration support on care action presses.
- **Cooldown Overlays**: 5-second action cooldown timer to prevent button spamming.

---

## 📡 Express API Endpoints Reference

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `POST` | `/api/pets/adopt` | Accepts `petType`, `petName`, creates pet (75 stats, 80 energy) |
| `GET` | `/api/pets/:petId/status` | Returns pet stats, level, age, calculated mood (`happy`, `neutral`, `sad`, `critical`). Redis cached 30s. |
| `POST` | `/api/pets/:petId/feed` | Accepts `foodType` (regular +15, premium +25, treat +5) |
| `POST` | `/api/pets/:petId/play` | Accepts `gameType` (fetch, tug-of-war, puzzle, minigame) |
| `POST` | `/api/pets/:petId/clean` | Cleanliness +30, Happiness +5 |
| `POST` | `/api/pets/:petId/sleep` | Energy +40, Hunger -10 (penalty if not tired) |
| `POST` | `/api/pets/:petId/heal` | Consumes Medkit from inventory, Health +30, Hunger -15 |
| `GET` | `/api/pets/:petId/history` | Returns last 20 actions from `petActions`. Redis cached 60s. |
| `POST` | `/api/pets/:petId/journal` | Adds custom diary entry into care log |
| `POST` | `/api/auth/register` | User registration |
| `POST` | `/api/auth/login` | User login & daily streak bonus reward |
| `GET` | `/api/shop/items` | List available shop items |
| `POST` | `/api/shop/buy` | Purchase food, toys, medkits, or cosmetic accessories |
| `GET` | `/api/leaderboard` | Global highest-level active pets ranking |
| `GET` | `/api/leaderboard/graveyard` | Deceased pet memorial records |
| `GET` | `/api/admin/analytics` | Admin Analytics summary (Master Password protected) |
| `POST` | `/api/admin/resurrect` | Admin override to revive dead pets |
| `POST` | `/api/admin/adjust-stats` | Admin override to set custom pet stats |
| `POST` | `/api/admin/broadcast` | System-wide message broadcast |
| `GET` | `/api/admin/export-csv` | Export all pets database records to CSV |

---

## 🛠 Local Development Instructions

### Backend Setup
```bash
cd server
npm install
npm run dev
```

### Frontend Setup
```bash
cd client
npm install
npm run dev
```
Open `http://localhost:5173` in your browser.
