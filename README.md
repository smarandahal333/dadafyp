# Sajilo — Verifiable Doorstep Vehicle Servicing (Kathmandu Valley)

Final Year Project (6CS007) — Herald College Kathmandu / University of Wolverhampton  
Student: **Smaran Dahal** (ID: `2551528`)

## Repository Structure

- `dadafinalyear/` — React + Vite + TypeScript PWA (Customer, Provider, and Admin interfaces + Sprint 1 Geolocation/Camera spike)
- `server/` — Node.js + Express + TypeScript REST API (Controller → Service → Repository layering, Zod validation, JWT + rotating `httpOnly` cookie auth)
- `docs/` — Architecture, MongoDB ER & Collection design, and STRIDE Threat Model
- `.github/workflows/ci.yml` — Automated lint, build, and test pipeline

## Documentation

- [System Architecture](docs/architecture.md)
- [MongoDB Collections & ER Diagram](docs/er-and-collections.md)
- [STRIDE Threat Model](docs/stride-threat-model.md)

## Quick Start

1. Copy `.env.example` to `server/.env` and adjust values as needed.
2. **Backend API (`server/`):**
   ```bash
   cd server
   npm install
   npm run dev
   ```
3. **Frontend Web App (`dadafinalyear/`):**
   ```bash
   cd dadafinalyear
   npm install
   npm run dev
   ```
4. **Tests (`server/`):**
   ```bash
   cd server
   npm test
   ```
