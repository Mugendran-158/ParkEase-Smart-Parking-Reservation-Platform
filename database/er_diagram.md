# ParkEase – Entity Relationship Diagram (ERD)

This document visualizes the normalized relational database structure of **ParkEase** (`parkease_db`), explaining the entities, relationships, cardinality, and constraints.

```mermaid
erDiagram
    USERS ||--o{ VEHICLES : "owns"
    USERS ||--o{ BOOKINGS : "places"
    PARKING_LOCATIONS ||--|{ PARKING_SLOTS : "contains"
    PARKING_SLOTS ||--o{ BOOKINGS : "reserved_in"
    VEHICLES ||--o{ BOOKINGS : "used_in"
    BOOKINGS ||--o| PAYMENTS : "paid_via"

    USERS {
        bigint id PK
        varchar full_name
        varchar email UK "Unique index"
        varchar phone
        varchar password "BCrypt Hash"
        varchar role "ROLE_CUSTOMER or ROLE_ADMIN"
        boolean active
        timestamp created_at
        timestamp updated_at
    }

    VEHICLES {
        bigint id PK
        bigint user_id FK
        varchar vehicle_number
        varchar vehicle_type "CAR, SUV, MOTORCYCLE, ELECTRIC"
        timestamp created_at
    }

    PARKING_LOCATIONS {
        bigint id PK
        varchar name
        varchar address
        varchar city "Indexed for search"
        text description
        varchar contact_number
        varchar facilities "CSV tags"
        boolean active
        timestamp created_at
        timestamp updated_at
    }

    PARKING_SLOTS {
        bigint id PK
        bigint location_id FK
        varchar slot_number "Unique per location"
        varchar vehicle_type
        decimal price_per_hour
        boolean active
        timestamp created_at
    }

    BOOKINGS {
        bigint id PK
        varchar booking_reference UK "Unique UUID/Ref"
        bigint user_id FK
        bigint slot_id FK
        bigint vehicle_id FK
        datetime start_time "Composite interval index"
        datetime end_time "Composite interval index"
        int total_hours
        decimal total_amount
        varchar booking_status "CONFIRMED, CANCELLED, COMPLETED"
        timestamp created_at
        timestamp updated_at
    }

    PAYMENTS {
        bigint id PK
        bigint booking_id FK
        varchar payment_reference UK
        decimal amount
        varchar payment_method
        varchar payment_status "PENDING, COMPLETED, FAILED"
        timestamp payment_date
    }
```

## Key Relational Design Principles

1. **User - Vehicle (1:N)**: A customer can register multiple vehicles (e.g. Car and Bike).
2. **Location - Slot (1:N)**: Each parking location has multiple physical bays/slots with custom slot numbers and hourly rates.
3. **Slot - Booking (1:N)**: A slot can have multiple sequential bookings across different dates and times.
4. **Non-destructive Cascades**: Bookings use `ON DELETE RESTRICT` on locations, slots, and users so audit history and financial records are never accidentally destroyed.
5. **Conflict Prevention Indexing**: `(slot_id, start_time, end_time)` is indexed for fast overlap range queries: `start_time < requestedEnd AND end_time > requestedStart`.
