# CareerCompass Project Documentation

## 1. Executive Summary
CareerCompass is a Node.js + Express platform designed to track and guide campus placement readiness across the student lifecycle. It exposes JSON-backed REST APIs that power lightweight student and coordinator portals served from the same Express instance. The system is optimized for rapid prototyping: no database dependency, easy data seeding through JSON, and modular service/route layers that can evolve into production-grade services.

## 2. Audience & Use Cases
| Stakeholder   | Goals |
|---------------|-------|
| Placement coordinators | Monitor readiness KPIs, assign role-based roadmaps, broadcast announcements, log next actions |
| Students | Review skills and academics, follow curated learning modules, log learning, receive nudges |
| Engineering team | Extend modules, integrate real databases, add analytics, or ship frontend iterations |

Primary scenarios:
1. Student onboarding and roadmap assignment per academic year.
2. Ongoing readiness tracking (skills, modules, learning log, plan next steps).
3. Coordinator insights through dashboards & analytics APIs.
4. Rapid experimentation with placement journeys by editing JSON data files.

## 3. System Architecture
```
Browser (student/coordinator portals)
    ↓ REST (JSON over HTTP)
Express App (src/app.js)
    ├── Routes (src/routes/**/*)
    │     Map endpoints to services and handle validation / HTTP concerns
    ├── Services (src/services/**/*)
    │     Contain domain logic & call into data helpers
    └── jsonDb utility (src/utils/jsonDb.js)
           Read/write JSON files under /data
Data layer: data/*.json (students, modules, readiness, notifications, etc.)
```
Key characteristics:
- **Stateless API**: All state resides in JSON files; restart safe.
- **Separation of concerns**: Routes delegate to services; services isolate domain logic.
- **Extensible data model**: Adding a file + service instantly exposes new resources.

## 4. Modules & Responsibilities
| Area | Files | Responsibilities |
|------|-------|------------------|
| Authentication | `src/routes/auth.routes.js`, `src/services/coordinators.service.js`, `src/services/students.service.js` | Student USN login, coordinator credentials |
| Student lifecycle | `src/routes/students.routes.js`, `src/services/students.service.js` | Profile CRUD, skills, learning log, module progress, roadmap selection |
| Modules catalog | `src/routes/modules.routes.js`, `src/services/modules.service.js` | Year/category filtering, module metadata |
| Readiness repository | `src/routes/readiness.routes.js`, `src/services/readiness.service.js` | Stage definitions, year mappings |
| Roadmaps | `src/routes/roadmaps.routes.js`, `src/services/roadmaps.service.js` | Role-based paths, recommendations |
| Notifications | `src/routes/notifications.routes.js`, `src/services/notifications.service.js` | Audience-targeted alerts |
| Analytics | `src/routes/analytics.routes.js`, `src/services/analytics.service.js` | Trend snapshots, heatmaps, cohort KPIs |
| Dashboards | `src/routes/dashboards.routes.js`, `src/services/dashboards.service.js` | Student/coordinator dashboard compositions |

## 5. Data Contracts
All payloads are plain JSON. Representative schema snippets:
- **Student**
```json
{
  "id": "stu-001",
  "name": "Aditi",
  "year": 3,
  "department": "CSE",
  "academics": { "cgpa": 8.5, "attendance": 92, "backlogs": 0 },
  "skills": [ { "name": "DSA", "level": "intermediate" } ],
  "modules": [ { "moduleId": "apt-yr3", "status": "in-progress", "completion": 40 } ],
  "learningLog": [ { "topic": "SQL Joins", "description": "Revised advanced queries" } ],
  "roadmapId": "backend-core",
  "plan": { "targetRole": "SDE", "nextAction": "Mock interview" }
}
```
- **Notification**
```json
{
  "id": "noti-001",
  "title": "Mock Interviews Week",
  "message": "Register slots by Friday",
  "audience": "student",
  "targets": ["stu-001"],
  "severity": "medium",
  "category": "interview",
  "actionUrl": "https://forms.gle/..."
}
```

## 6. Developer Workflows
1. **Install & run**
   ```bash
   npm install
   npm run dev   # nodemon
   npm start     # prod
   ```
2. **Add new dataset**
   - Create `data/<resource>.json`.
   - Build service under `src/services/<resource>.service.js` using `jsonDb` helper.
   - Register route in `src/routes` and mount in `src/app.js`.
3. **Extend portals**
   - Update `public/js/*.js` for client logic.
   - Adjust templates in `public/*.html` and styles in `public/css/*`.
4. **Testing via HTTP clients**
   - Use REST client (Postman, Thunder Client) against `http://localhost:4000`.
   - Exercise CRUD endpoints listed in README to simulate journeys.

## 7. Non-Functional Considerations
- **Security**: Currently minimal; add proper auth/session layers before production.
- **Persistence**: JSON file writes are synchronous; consider replacing with a real DB for concurrent workloads.
- **Scalability**: Suitable for prototypes & demos; not tuned for multi-node deployments.
- **Observability**: Morgan logs HTTP requests; integrate Winston/Elastic for richer telemetry if needed.

## 8. Future Enhancements
1. Replace JSON persistence with MongoDB/PostgreSQL and ORM.
2. Integrate real authentication & authorization (JWT, role policies).
3. Add analytics visualizations (charts) and scheduled digests.
4. Build company & drive management modules for end-to-end placement orchestration.
5. Deploy to cloud (Render/Heroku/Azure) with CI/CD.

## 9. Glossary
- **Roadmap**: Role-specific sequence of modules and skills.
- **Readiness stage**: Canonical maturity level derived from skills, academics, activity.
- **Learning log**: Chronological record of self-learning sessions logged by students.
- **KPIs**: Key performance indicators like readiness mix, module completion, skill coverage.
