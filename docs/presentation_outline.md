# CareerCompass Pitch Deck Outline

## Slide 1 – Title & Tagline
- Logo / Product name: **CareerCompass**
- Tagline: "Guiding every student to placement readiness"
- Presenter info & date

## Slide 2 – Problem
- Fragmented visibility into student readiness across years
- Coordinators rely on spreadsheets/manual nudges
- Students lack personalized learning journeys
- Consequences: missed intervention windows, low placement confidence

## Slide 3 – Solution Overview
- Single Express backend + lightweight portals
- JSON-driven journeys for rapid iteration
- Role-based roadmaps, readiness KPIs, targeted notifications

## Slide 4 – Key Features
1. Student portal: skills tracker, learning log, roadmap selection
2. Coordinator portal: cohort filters, roadmap assignments, next-action edits
3. Readiness repository & analytics: heatmaps, stage distribution, module completion
4. Notification engine: targeted nudges (students/coordinators)

## Slide 5 – Architecture Snapshot
- Diagram (REST clients → Express routes → services → JSON data layer)
- Highlights: modular services, zero-DB dependency, quick prototyping

## Slide 6 – Data & APIs
- Data files: students, modules, readiness, notifications, roadmaps
- REST endpoints grouped by domain (Auth, Students, Modules, Dashboards, Analytics)
- Mention extensibility via jsonDb helper

## Slide 7 – User Journey
- Student enrolls → selects roadmap → tracks modules & skills → receives nudges → logs learning
- Coordinator monitors dashboards → assigns actions → broadcasts announcements

## Slide 8 – Implementation Roadmap
- Phase 1: Prototype (current JSON backend, portals)
- Phase 2: Production-readiness (DB integration, auth hardening, telemetry)
- Phase 3: Expansion (companies/drives, analytics visualizations, cloud deployment)

## Slide 9 – Impact & Metrics
- KPIs: readiness mix per cohort, module completion %, skill coverage, notification engagement
- Benefits: faster interventions, transparent journeys, data-backed decisions

## Slide 10 – Call to Action
- Next steps for stakeholders (adopt pilot, contribute modules, integrate with LMS)
- Contact info / repo link
