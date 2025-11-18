# 🏥 Nurse Shift Scheduler - Optimasi Jadwal Perawat

Sistem optimasi jadwal shift perawat berbasis constraint-based scheduling dengan algoritma optimasi untuk distribusi shift yang adil dan efisien.

## 🚀 Features

### ✅ Core Features
- **Constraint-Based Scheduling** - Algoritma optimasi dengan multiple constraints
- **Automatic Shift Generation** - Generate jadwal otomatis untuk periode tertentu
- **Nurse Preference System** - Pertimbangkan preferensi shift dan hari libur perawat
- **Workload Balancing** - Distribusi jam kerja yang adil antar perawat
- **Real-time Validation** - Validasi constraint secara real-time
- **REST API** - Full REST API untuk integrasi dengan sistem lain

### 📊 Optimization Constraints
- ✅ Minimum nurses per shift (sesuai kebutuhan unit)
- ✅ Minimum senior nurses per shift
- ✅ Maximum working hours per month (160-180 jam)
- ✅ Maximum consecutive night shifts (max 2 berturut-turut)
- ✅ Minimum rest hours between shifts (11 jam)
- ✅ Maximum consecutive work days (max 6 hari)
- ✅ Nurse availability and preferences
- ✅ Fair distribution of shifts

## 🛠️ Tech Stack

- **Framework:** Next.js 14 (App Router)
- **Language:** TypeScript
- **Database:** PostgreSQL
- **ORM:** Sequelize
- **Styling:** Tailwind CSS
- **UI Components:** Shadcn/ui
- **Validation:** Zod + React Hook Form
- **Date Handling:** date-fns

## 📋 Prerequisites

- Node.js 18+
- PostgreSQL 14+
- npm or yarn

## 🚀 Quick Start

### 1. Clone Repository

```bash
git clone <repository-url>
cd ai-optimasi-jadwal-perawat
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Setup Environment

```bash
cp .env.example .env
```

Edit `.env` file:

```env
DATABASE_URL=postgresql://postgres:password@localhost:5432/nurse_scheduler_dev
NODE_ENV=development
NEXT_PUBLIC_APP_URL=http://localhost:3000
NEXT_PUBLIC_API_URL=http://localhost:3000/api
```

### 4. Create Database

```bash
# Login to PostgreSQL
psql -U postgres

# Create database
CREATE DATABASE nurse_scheduler_dev;

# Exit
\q
```

### 5. Run Database Setup

```bash
npm run db:setup
```

This command will:
- Run all migrations (create tables, indexes, constraints)
- Seed initial data (shift patterns, units, nurses, preferences)

### 6. Start Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## 📁 Project Structure

```
ai-optimasi-jadwal-perawat/
├── app/                          # Next.js App Router
│   ├── api/                      # API Routes
│   │   ├── nurses/              # Nurses CRUD endpoints
│   │   ├── units/               # Units CRUD endpoints
│   │   ├── shift-patterns/      # Shift patterns endpoints
│   │   └── schedules/           # Schedules + generation endpoints
│   ├── dashboard/               # Dashboard pages
│   ├── layout.tsx               # Root layout
│   ├── page.tsx                 # Home page
│   └── globals.css              # Global styles
├── lib/
│   ├── algorithms/              # Scheduling algorithms
│   │   ├── constraintChecker.ts # Constraint validation
│   │   ├── scoreCalculator.ts   # Schedule scoring
│   │   └── scheduleOptimizer.ts # Main optimization engine
│   ├── db/
│   │   ├── config.js            # Sequelize config
│   │   ├── sequelize.ts         # Sequelize instance
│   │   └── models/              # Sequelize models
│   │       ├── Nurse.ts
│   │       ├── Unit.ts
│   │       ├── ShiftPattern.ts
│   │       ├── NursePreference.ts
│   │       ├── Schedule.ts
│   │       ├── ShiftSwapRequest.ts
│   │       ├── AuditLog.ts
│   │       └── index.ts
│   ├── types/                   # TypeScript types
│   └── utils/                   # Utility functions
│       ├── dateHelpers.ts
│       └── validators.ts
├── database/
│   ├── migrations/              # Database migrations (8 files)
│   └── seeders/                 # Database seeders (5 files)
├── scripts/
│   ├── db-setup.js             # Database setup script
│   ├── db-reset.js             # Database reset script
│   └── generate-sample-data.js # Generate sample data
├── package.json
├── tsconfig.json
├── tailwind.config.ts
└── README.md
```

## 📊 Database Schema

### Tables

1. **Nurses** - Data perawat
2. **Units** - Unit/ruangan rumah sakit
3. **ShiftPatterns** - Pola shift (Pagi, Siang, Malam)
4. **NursePreferences** - Preferensi perawat
5. **Schedules** - Jadwal shift
6. **ShiftSwapRequests** - Request tukar shift
7. **AuditLogs** - Log perubahan

### Entity Relationship

```
Nurses (1) -----> (N) NursePreferences
Nurses (1) -----> (N) Schedules
Units (1) ------> (N) Schedules
ShiftPatterns (1) -> (N) Schedules
Schedules (1) ---> (N) ShiftSwapRequests
```

## 🔌 API Endpoints

### Nurses

```http
GET    /api/nurses              # Get all nurses
POST   /api/nurses              # Create nurse
GET    /api/nurses/:id          # Get nurse by ID
PUT    /api/nurses/:id          # Update nurse
DELETE /api/nurses/:id          # Deactivate nurse
```

### Units

```http
GET    /api/units               # Get all units
POST   /api/units               # Create unit
GET    /api/units/:id           # Get unit by ID
PUT    /api/units/:id           # Update unit
DELETE /api/units/:id           # Deactivate unit
```

### Shift Patterns

```http
GET    /api/shift-patterns      # Get all shift patterns
POST   /api/shift-patterns      # Create shift pattern
```

### Schedules

```http
GET    /api/schedules           # Get schedules (with filters)
POST   /api/schedules           # Create schedule
GET    /api/schedules/:id       # Get schedule by ID
PUT    /api/schedules/:id       # Update schedule
DELETE /api/schedules/:id       # Delete schedule
DELETE /api/schedules           # Bulk delete schedules

# Generate optimized schedule
POST   /api/schedules/generate
```

### Example: Generate Schedule

```bash
curl -X POST http://localhost:3000/api/schedules/generate \
  -H "Content-Type: application/json" \
  -d '{
    "unit_id": "uuid-here",
    "start_date": "2025-02-01",
    "end_date": "2025-02-28",
    "constraints": {
      "maxConsecutiveNightShifts": 2,
      "minRestHoursBetweenShifts": 11,
      "maxConsecutiveWorkDays": 6
    }
  }'
```

## 🤖 Optimization Algorithm

### Algorithm Overview

Algoritma menggunakan **Greedy Algorithm dengan Constraint Satisfaction** dan **Score-based Selection**.

### Steps:

1. **Initialization**
   - Load unit requirements, nurses, shift patterns, preferences
   - Initialize workload tracking

2. **For each date and shift:**
   - Get available nurses (check constraints)
   - Calculate preference scores for each nurse
   - Prioritize senior nurses (ensure minimum senior requirement)
   - Select best candidates based on:
     - Preference score (60%)
     - Workload balance (40%)

3. **Validation**
   - Check all constraints
   - Calculate fairness score
   - Identify violations

4. **Optimization (Multiple Iterations)**
   - Try multiple attempts
   - Keep best solution (highest score)
   - Stop if score > 95%

### Scoring Metrics

- **Preference Score** (0-100): Match with nurse preferences
- **Fairness Score** (0-100): Shift distribution equality
- **Workload Score** (0-100): Hours distribution balance
- **Overall Score** = (Fairness × 0.4) + (Preference × 0.35) + (Workload × 0.25)

## 💾 Database Commands

```bash
# Run migrations
npm run db:migrate

# Revert last migration
npm run db:migrate:undo

# Revert all migrations
npm run db:migrate:undo:all

# Run all seeders
npm run db:seed

# Revert all seeders
npm run db:seed:undo

# Complete reset (⚠️ deletes all data)
npm run db:reset

# Full setup (migrations + seeders)
npm run db:setup
```

## 📝 Sample Data

After running `npm run db:setup`, you'll have:

- **3 Shift Patterns:** Pagi (07:00-14:00), Siang (14:00-21:00), Malam (21:00-07:00)
- **4 Hospital Units:** ICU, Emergency Room, Pediatric Ward, Maternity Ward
- **17 Nurses:** 2 heads, 5 seniors, 10 juniors
- **Sample Preferences:** For 10 nurses
- **7 Days of Schedules:** Past, current, and future schedules

## 🧪 Testing

### Test API Endpoints

```bash
# Get all nurses
curl http://localhost:3000/api/nurses

# Get all units
curl http://localhost:3000/api/units

# Get shift patterns
curl http://localhost:3000/api/shift-patterns

# Get schedules for a date range
curl "http://localhost:3000/api/schedules?start_date=2025-02-01&end_date=2025-02-28"
```

## 🔧 Development

### Add New Migration

```bash
npx sequelize-cli migration:generate --name your-migration-name
```

### Add New Seeder

```bash
npx sequelize-cli seed:generate --name your-seeder-name
```

## 🚀 Deployment

### Production Build

```bash
npm run build
npm start
```

### Environment Variables for Production

```env
DATABASE_URL=postgresql://user:password@host:5432/dbname
DATABASE_SSL=true
NODE_ENV=production
NEXT_PUBLIC_APP_URL=https://your-domain.com
NEXT_PUBLIC_API_URL=https://your-domain.com/api
```

## 📖 Documentation

### Key Concepts

**Constraint-Based Scheduling:**
- Algoritma yang mempertimbangkan berbagai batasan (constraints)
- Mencari solusi optimal yang memenuhi semua hard constraints
- Memaksimalkan soft constraints (preferensi)

**Score-Based Selection:**
- Setiap assignment diberi score berdasarkan multiple factors
- Higher score = better match
- Helps in finding optimal solution

**Fair Distribution:**
- Menggunakan standard deviation untuk mengukur keadilan
- Lower deviation = more fair distribution
- Balances workload across all nurses

## 🤝 Contributing

Contributions are welcome! Please follow these steps:

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## 📄 License

MIT License

## 👥 Author

Built with ❤️ for optimizing nurse scheduling

## 🐛 Known Issues

- UI pages are minimal (foundation only)
- No authentication system yet
- No real-time updates
- No email notifications

## 🗺️ Roadmap

- [ ] Complete UI/UX implementation
- [ ] Add authentication & authorization
- [ ] Implement shift swap workflow
- [ ] Add real-time notifications
- [ ] Create detailed reports & analytics
- [ ] Export schedules to PDF/Excel
- [ ] Mobile responsive design
- [ ] Dark mode support

## 📞 Support

For issues, questions, or suggestions, please open an issue on GitHub.

---

**Happy Scheduling! 🎉**
