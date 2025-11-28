# CareerCompass – Campus Placement Progress & Tracking System

CareerCompass is a Node.js + Express backend that helps coordinators and students track placement readiness from first year through graduation. All data is stored in JSON files, enabling quick prototyping without a database server.

## Key capabilities

1. **Early-year skill journeys** – yearly modules for foundation, aptitude, technical depth, and placement prep.
2. **Student portal** – username/USN login, skills tracker, learning log, role-based roadmaps, and action recommendations.
3. **Coordinator portal** – username/password login, cohort filters, roadmap assignment, next-action editing, and live KPIs.
4. **Placement readiness repository** – JSON catalogue of readiness stages, pillars, resources, and actionables.
5. **Notification & alert system** – targeted announcements for students or coordinators.
6. **Analytics layer** – skill coverage heatmaps, readiness trends, module completion rates.

## Tech stack

- Node.js (ES modules)
- Express 4
- Static JSON data files (stored under `data/`)
- UUID for notification IDs
- Morgan for HTTP logging

## Project structure

```
careercompass/
├─ data/
│  ├─ modules.json              # Early-year to final-year modules
│  ├─ notifications.json        # Alerts & broadcast messages
│  ├─ readiness.json            # Placement readiness stages & resources
│  └─ students.json             # Student profiles, skills, progress, plans
├─ src/
│  ├─ routes/
│  │  ├─ analytics.routes.js    # /api/analytics endpoints
│  │  ├─ auth.routes.js         # /api/auth/student, /api/auth/coordinator
│  │  ├─ dashboards.routes.js   # /api/dashboards endpoints
│  │  ├─ modules.routes.js      # /api/modules endpoints
│  │  ├─ notifications.routes.js# /api/notifications endpoints
│  │  ├─ readiness.routes.js    # /api/readiness endpoints
│  │  ├─ roadmaps.routes.js     # /api/roadmaps endpoints
│  │  └─ students.routes.js     # /api/students endpoints
│  ├─ services/
│  │  ├─ analytics.service.js
│  │  ├─ dashboards.service.js
│  │  ├─ modules.service.js
│  │  ├─ notifications.service.js
│  │  ├─ readiness.service.js
│  │  ├─ roadmaps.service.js
│  │  ├─ coordinators.service.js
│  │  └─ students.service.js
│  ├─ utils/
│  │  └─ jsonDb.js              # Helper to read/write JSON files
│  ├─ app.js                    # Express app wiring
│  └─ server.js                 # Server bootstrap
├─ package.json
├─ public/
│  ├─ index.html                # Landing overview only
│  ├─ student.html              # Student portal (login + dashboard)
│  ├─ coordinator.html          # Coordinator portal
│  ├─ css/main.css
│  ├─ css/portal.css
│  ├─ js/main.js                # Landing logic
│  ├─ js/student.js             # Student portal interactions
│  └─ js/coordinator.js         # Coordinator portal interactions
└─ README.md
```

## Sample data files

- `data/students.json`: 3 personas (Year 1, 3, 4) with academics, skills, module progress, placement plans, and readiness scores.
- `data/modules.json`: curated modules covering foundation skills, aptitude, technical labs, readiness drills, and company-specific prep.
- `data/readiness.json`: readiness stages mapped to years with pillars, recommended actions, resources, and weightages.
- `data/notifications.json`: alerts for mock interviews, aptitude lag, campus events.

These files can be extended or replaced to simulate larger cohorts.

## API surface

Base URL: `http://localhost:4000`

### Health
- `GET /health`

### Auth (`/api/auth`)
1. `POST /student` – body `{ username, usn }`, returns student identity on success.
2. `POST /coordinator` – body `{ username, password }`, returns coordinator identity.

### Students (`/api/students`)
1. `GET /` – optional `year`, `department` query filters.
2. `GET /:studentId` – full profile + detailed module info.
3. `GET /:studentId/progress` – readiness summary, counts, plan.
4. `PATCH /:studentId/academics` – update CGPA, attendance, backlogs.
5. `PATCH /:studentId/modules/:moduleId` – create/update module progress.
6. `POST /login` – legacy login using `{ username, usn }` (used by API clients).
7. `POST /:studentId/skills` – append a skill entry `{ name, level }`.
8. `PUT /:studentId/skills` – replace entire skills matrix (advanced usage).
9. `PATCH /:studentId/roadmap` – set selected roadmap `{ roadmapId }`.
10. `POST /:studentId/learning-log` – add learning entry `{ topic, description }`.
11. `PATCH /:studentId/plan` – update placement plan fields (e.g., `nextAction`).

### Modules (`/api/modules`)
1. `GET /` – filter by `year` or `category`.
2. `GET /:moduleId` – module metadata.

### Dashboards (`/api/dashboards`)
1. `GET /student/:studentId` – student dashboard snapshot (skills, academics, recommended modules, readiness stage actions).
2. `GET /coordinator` – cohort KPIs with optional filters (`year`, `department`).

### Readiness (`/api/readiness`)
1. `GET /` – list readiness repository.
2. `GET /:stageId` – specific stage.
3. `GET /year/:year` – mapped stage for a year.

### Roadmaps (`/api/roadmaps`)
1. `GET /` – list role-based roadmaps.
2. `GET /:roadmapId` – fetch roadmap details.

### Notifications (`/api/notifications`)
1. `GET /` – query by `audience` (`student`, `coordinator`, `all`) and `target` (student ID or email).
2. `POST /` – create new notification `{ title, message, audience, targets, category, severity, actionUrl }`.

### Analytics (`/api/analytics`)
1. `GET /` – overall analytics (readiness trend, skill coverage, module completion). Accepts same filters as students.
2. `GET /year/:year` – deep dive for a specific year (average CGPA, readiness mix, module completion, skill highlights).

## Running the project

```bash
npm install
npm run dev    # nodemon hot reload
# or
npm start      # production mode
```

The service runs on port **4000** by default. All data persists in JSON files, so edits survive restarts.

## Using the portals

1. Start the backend: `npm start`.
2. Open `http://localhost:4000/` for the landing page.
3. For students, navigate to `/student.html` and log in with sample credentials (e.g., username `aditi`, USN `CCS1001`). Add skills, log learning, and select role-based roadmaps.
4. For coordinators, open `/coordinator.html` and use credentials (e.g., username `placements`, password `compass123`) to review cohorts, filter, assign roadmaps, and update next actions.

## Extending the system

- Add more JSON files (e.g., `companies.json`, `drives.json`) and create new services/routes.
- Replace `jsonDb` helpers with a real database when needed.
- Integrate authentication on top of the existing route structure.
