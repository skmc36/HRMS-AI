# HRMSai — AI-Powered HR Platform

A complete, production-grade React HRMS application with 20+ pages, live AI assistant (Claude), real Recharts charts, working modals, and a full dark-theme design system.

## What's New in v2

- **Live AI Assistant** — powered by Anthropic Claude API. Click "✦ Ask AI" in the topbar.
- **Real Charts** — Recharts Area, Bar, Line, Donut charts on Dashboard, Payroll, AI Analytics
- **Working Modals** — Add Employee, Post Job, Create Task, New Submission (all with form validation)
- **Notifications Panel** — real-time notification drawer with dismiss and mark-all-read
- **Settings Page** — profile, notifications, integrations, appearance
- **Approve/Reject Submissions** — inline action buttons that update live state
- **Move Tasks** — kanban cards have a Move button to advance stages
- **Live Clock** — Check In/Out page has a real ticking clock

## Tech Stack

| Layer | Library |
|---|---|
| Framework | React 18 + Vite |
| Routing | React Router v6 |
| Charts | Recharts 2 |
| Icons | Lucide React |
| AI | Anthropic Claude API |
| Styling | Custom CSS design system |

## Project Structure

```
hrms-ai/
├── src/
│   ├── App.jsx                       # Root + all 22 routes
│   ├── main.jsx
│   ├── styles/globals.css            # Full dark-theme design system
│   ├── context/AppContext.jsx        # Global state
│   ├── data/mockData.js              # All mock data
│   ├── components/
│   │   ├── layout/
│   │   │   ├── Sidebar.jsx           # Navigation (22 links)
│   │   │   └── Topbar.jsx            # Search, AI btn, Notifications
│   │   ├── ui/index.jsx              # StatCard, Badge, AIInsight, Avatar…
│   │   ├── Charts.jsx                # HRAreaChart, HRBarChart, HRLineChart, HRDonutChart
│   │   ├── AIAssistant.jsx           # Claude-powered chat panel
│   │   ├── Modal.jsx                 # Base modal + FormField helpers
│   │   ├── AddEmployeeModal.jsx      # Add employee form
│   │   ├── FormModals.jsx            # AddTask, AddJob, AddSubmission
│   │   └── NotificationsPanel.jsx    # Notification drawer
│   └── pages/
│       ├── Dashboard.jsx             # Charts + stats + table
│       ├── Settings.jsx              # Profile, notifications, integrations
│       └── index.jsx                 # All 20 other page components
├── index.html
├── vite.config.js
└── package.json
```

## Quick Start

```bash
# 1. Install
npm install

# 2. Set API key (optional — AI chat requires it)
echo "VITE_ANTHROPIC_KEY=sk-ant-..." > .env

# 3. Run UI + Jobs API
npm run dev
# Open http://localhost:3000
```

## Job Board MySQL Integration

The Recruit -> Job Board `+ Post Job` action is connected to MySQL through a local API.

1. Create the database:

```sql
CREATE DATABASE IF NOT EXISTS hrms_system;
```

2. Ensure `.env.local` includes:

```env
DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=Dheeraj24
DB_NAME=hrms_system
API_PORT=4000
```

3. Start the app:

```bash
npm run dev
```

On startup, the API auto-creates `job_posts` and seeds default job rows once. Posting a new job updates both UI and database.

## Database Setup For Team Members

For colleague onboarding on a fresh machine:

- SQL schema + seed script: `database/hrms_system_schema.sql`
- End-to-end setup guide: `docs/database-setup-first-principles.md`

The schema covers all three UI-to-DB integrations:

- `job_posts` (Recruit -> Job Board)
- `interview_links` (Recruit -> F2F Interview -> Schedule & Links)
- `resume_scores` (Recruit -> Resume Scoring)

Quick import command:

```bash
mysql -u root -p < database/hrms_system_schema.sql
```

> **Note:** The AI assistant calls `https://api.anthropic.com/v1/messages` directly from the browser.
> For production, proxy through your backend to keep the key secret.

## API Key Setup

1. Get your key from [console.anthropic.com](https://console.anthropic.com)
2. Create `.env` in the project root:
   ```
   VITE_ANTHROPIC_KEY=sk-ant-api03-...
   ```
3. In `src/components/AIAssistant.jsx`, update the fetch headers:
   ```js
   headers: {
     'Content-Type': 'application/json',
     'x-api-key': import.meta.env.VITE_ANTHROPIC_KEY,
     'anthropic-version': '2023-06-01',
     'anthropic-dangerous-direct-browser-access': 'true',
   }
   ```

## Deploy

**Netlify (30 sec):**
```bash
npm run build
# Drag dist/ to netlify.com/drop
```

**Vercel:**
```bash
npm i -g vercel && vercel
```

**Docker:**
```dockerfile
FROM node:20-alpine
WORKDIR /app
COPY . .
RUN npm ci && npm run build
FROM nginx:alpine
COPY --from=0 /app/dist /usr/share/nginx/html
```

## Pages Reference

| Route | Page |
|---|---|
| `/` | Dashboard (charts, stats, team) |
| `/payroll/run` | Payroll Run + charts |
| `/payroll/employer-record` | Employer of Record |
| `/payroll/contractor-record` | Contractor of Record |
| `/payroll/contractor-mgmt` | Contractor Management |
| `/payroll/peo` | PEO |
| `/hr/hris` | HRIS — employee directory |
| `/hr/perform` | Performance reviews + OKRs |
| `/hr/benefits` | Benefits plans + claims |
| `/hr/surveys` | Engagement surveys + AI sentiment |
| `/hr/compensation` | Coming soon |
| `/recruit` | Recruit pipeline kanban |
| `/recruit/job-board` | Job Board |
| `/recruit/sourcing` | Sourcing + AI match |
| `/recruit/ats` | Coming soon |
| `/employees/attendance` | Attendance + charts |
| `/employees/checkin` | Check In/Out (live clock) |
| `/employees/tasks` | Task Tracker kanban |
| `/employees/submissions` | Work Submissions + approve/reject |
| `/employees/leave` | Leave Management |
| `/ai-analytics` | AI Analytics + Recharts |
| `/settings` | Settings + integrations |
