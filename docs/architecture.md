# System Architecture — Sajilo (Verifiable Doorstep Vehicle Servicing)

## 1. Overview

**Sajilo** is a MERN-stack (MongoDB, Express, React, Node.js) Progressive Web Application (PWA) written in TypeScript end-to-end. It supports three user roles—**Customer**, **Service Provider (Mechanic)**, and **Admin**—and separates supporting booking infrastructure from the two core research engines (**Dispatch & Matching** and **Job Verification**).

```mermaid
flowchart LR
  subgraph Client["Client (React + Vite + TypeScript PWA)"]
    C["Customer & Provider Web App\n(Geolocation, Camera, IndexedDB)"]
    A["Admin Operations Dashboard"]
  end

  subgraph API["Node.js + Express REST API (TypeScript)"]
    MW["Helmet, CORS, Rate Limit,\nJWT Cookie Auth, Role Guard, Zod"]
    CTRL["Controllers (HTTP only)"]
    SVC["Service Layer\n(Auth, Booking, Dispatch, Verification)"]
    REPO["Repository Layer (Mongoose)"]
    WS["Socket.IO (Live Tracking)"]
    BG["Agenda Worker\n(Offer Timeouts, Reminders, Checks)"]
  end

  subgraph Data["Data & External Services"]
    DB[("MongoDB Atlas\n(2dsphere + Replica Set)")]
    CLD["Cloudinary\n(Before/After/Extra Photos)"]
    PAY["Khalti / eSewa Sandbox\n& Cash Records"]
  end

  C -->|HTTPS + Cookies| MW
  A -->|HTTPS + Cookies| MW
  C <-->|WebSocket| WS
  MW --> CTRL --> SVC --> REPO --> DB
  SVC --> CLD
  SVC --> PAY
  BG --> DB
```

## 2. Six Main Subsystems (Proposal Section 8)

| # | Subsystem | Responsibility | Contribution |
|---|---|---|---|
| 1 | **Customer & Provider Web App** | Booking, live tracking, browser camera capture, one-time arrival codes, extra-work approval, invoices | Supporting |
| 2 | **REST API with Auth & Roles** | Phone/password login, JWT + rotating refresh tokens, vehicles, catalogue, bookings, live updates | Supporting |
| 3 | **Dispatch & Matching Engine** | Nearest-first baseline and multi-factor scoring (detour factor, skill, rating, workload, acceptance, daily cap) + atomic assignment | **Core (Own Code)** |
| 4 | **Job-Verification Engine** | Design guarantees (quote lock, extra-work approval, live camera photos, TOTP-style arrival code, HMAC-SHA256 hash-chained log) + threshold-calibrated evidence checks | **Core (Own Code)** |
| 5 | **Payments, Invoicing & Notifications** | Itemised invoices, Khalti/eSewa sandbox & cash records, Web Push & reminders | Supporting |
| 6 | **Admin Dashboard** | Provider KYC approval, service catalogue, flagged job review, complaints, audit log | Supporting |

## 3. API Layering Convention

- **Routes & Middleware (`routes/`, `middleware/`)**: Request parsing, Zod schema validation, rate limiting, `httpOnly` cookie JWT verification, and role checks (`customer`, `provider`, `admin`).
- **Controllers (`controllers/`)**: HTTP request/response handling only; no business logic or direct DB calls.
- **Services (`services/`)**: Domain logic, dispatch scoring, verification rules, hash-chain signing.
- **Repositories (`repositories/`)**: All Mongoose queries, `2dsphere` geospatial queries, and multi-document transactions.
- **Error Handling & Logging**: Global error handler (no stack traces leaked in production) and structured `pino` logging with redaction for `password`, `token`, and `phone`.
