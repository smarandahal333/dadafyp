# MongoDB Collections & ER Diagram

## 1. Entity-Relationship Overview

```mermaid
erDiagram
  USERS ||--o{ VEHICLES : owns
  USERS ||--o| PROVIDERS : "extends (role=provider)"
  USERS ||--o{ BOOKINGS : "books (customer)"
  PROVIDERS ||--o{ BOOKINGS : "assigned (provider)"
  USERS ||--o{ REFRESH_TOKENS : holds
  BOOKINGS ||--o{ COMPLAINTS : "may have"

  USERS {
    ObjectId _id PK
    string phone UK
    string name
    string role "customer | provider | admin"
    string passwordHash
    boolean phoneVerified
    datetime createdAt
  }

  PROVIDERS {
    ObjectId _id PK
    ObjectId userId FK
    string approvalStatus "pending | approved | suspended"
    GeoJSONPoint currentLocation "2dsphere"
    number serviceRadiusKm
    string[] skills
    number ratingAvg
    number ratingCount
    number acceptanceRate
    number dailyJobCap
    boolean isOnline
  }

  VEHICLES {
    ObjectId _id PK
    ObjectId ownerId FK
    string type "motorcycle | scooter | ev_scooter | car"
    string brand
    string model
    number year
    string plateNumber UK
    number odometerKm
    date documentExpiry
  }

  SERVICE_CATALOGUE {
    ObjectId _id PK
    string name
    string vehicleType
    number basePriceNpr
    number estimatedMinutes
    object[] defaultParts
    boolean active
  }

  BOOKINGS {
    ObjectId _id PK
    string jobCode UK "e.g. SV-2048"
    ObjectId customerId FK
    ObjectId providerId FK
    ObjectId vehicleId FK
    object serviceLocation "address + GeoJSONPoint"
    object scheduledSlot
    object lockedQuote "items + total + sha256Hash"
    object[] extraWorkRequests "photo + price + status"
    object arrivalCode "hash + expiresAt + usedAt"
    object[] photos "before/after + pHash + exifTime"
    object[] eventLog "status + prevHash + hmacSha256"
    object verificationResult "status + reasons[]"
    object invoice "lines + total + paymentMethod + status"
    string status
  }

  REFRESH_TOKENS {
    ObjectId _id PK
    ObjectId userId FK
    string tokenHash UK
    datetime expiresAt
    datetime revokedAt
  }
```

## 2. Document Design Rationale (Proposal Section 9)

- **Embedded in `bookings`**: `lockedQuote`, `extraWorkRequests`, `arrivalCode`, `photos`, `eventLog`, and `invoice` are read and written atomically with the booking, so embedding them preserves single-document consistency and supports tamper-evident hash-chaining.
- **Referenced by `ObjectId`**: `users`, `providers`, `vehicles`, and `service_catalogue` are shared across bookings and updated independently.
- **Indexes & Integrity**:
  - `users`: unique index on `phone`.
  - `providers`: `2dsphere` index on `currentLocation` for fast nearest-provider geospatial queries; index on `(approvalStatus, isOnline)`.
  - `vehicles`: unique partial index on `plateNumber`.
  - `bookings`: unique index on `jobCode`; compound indexes on `(customerId, createdAt)` and `(providerId, status)`.
  - `refresh_tokens`: unique index on `tokenHash`, TTL index on `expiresAt`.
  - Multi-document Atlas replica-set transaction when claiming a job so two providers cannot accept the same offer concurrently.
