# ParkEase – Smart Parking Reservation Platform

[![Java 17+](https://img.shields.io/badge/Java-17%2B-blue.svg)](https://www.oracle.com/java/)
[![Spring Boot 3.x](https://img.shields.io/badge/Spring%20Boot-3.2.10-green.svg)](https://spring.io/projects/spring-boot)
[![React](https://img.shields.io/badge/React-18.3-61dafb.svg)](https://react.dev/)
[![Vite](https://img.shields.io/badge/Vite-5.4-purple.svg)](https://vitejs.dev/)
[![MySQL](https://img.shields.io/badge/MySQL-8.0%2B-orange.svg)](https://www.mysql.com/)
[![License](https://img.shields.io/badge/License-MIT-green.svg)](LICENSE)

**ParkEase** is an enterprise-grade, full-stack smart parking reservation web platform. It connects urban drivers with guaranteed parking spaces, provides real-time time-based slot availability, and offers administrators comprehensive management over locations, parking bays, reservations, and revenue analytics.

Built strictly according to production standards with a **Spring Boot 3.x REST API** backend, **MySQL 8+** normalized database with pessimistic locking concurrency protection, and a **React 18 + Vite** responsive SaaS frontend.

---

## Table of Contents
1. [Problem Statement & Objectives](#problem-statement--objectives)
2. [Key Features](#key-features)
3. [Technology Stack](#technology-stack)
4. [System Architecture](#system-architecture)
5. [The Core: Double-Booking Conflict Prevention](#the-core-double-booking-conflict-prevention)
6. [Database Schema & ER Diagram](#database-schema--er-diagram)
7. [Project Structure](#project-structure)
8. [Installation & Setup](#installation--setup)
9. [REST API Documentation](#rest-api-documentation)
10. [Security & Authentication](#security--authentication)
11. [Testing & Verification](#testing--verification)
12. [Future Roadmap](#future-roadmap)

---

## 1. Problem Statement & Objectives

### The Problem
In modern metropolitan centers, drivers spend an average of 15 to 20 minutes circling blocks searching for parking, causing severe traffic congestion, excessive fuel consumption, and urban pollution. Traditional parking setups rely on static "Full / Empty" boards with no ability to pre-book, leading to arrival uncertainty and scheduling chaos.

### Objectives of ParkEase
- **Guaranteed Parking**: Allow customers to discover and reserve an exact bay before leaving their home or office.
- **Double-Booking Prevention**: Guarantee that two concurrent users cannot reserve the same parking slot for overlapping time intervals.
- **Dynamic Time-Based Availability**: Calculate availability in real-time based on existing reservation intervals rather than a single static flag.
- **Transparent Backend Pricing**: Ensure all rates and durations are calculated strictly on the server side to eliminate tampering.
- **Administrative Transparency**: Equip facility managers with live occupancy meters, revenue analytics, and slot management tools.

---

## 2. Key Features

### Customer Portal
- **Modern Landing Experience**: Clean SaaS homepage with quick location discovery, interactive features walkthrough, and process explanation.
- **Secure Authentication**: User registration with automatic vehicle profiling, BCrypt password hashing, and stateless JWT sessions.
- **Intelligent Parking Discovery**: Search by city, facility name, address keywords, vehicle type, and exact reservation time window.
- **Bay Selection Grid**: Interactive bay visualizer displaying live available slots (green) versus booked slots (greyed out) for the selected interval.
- **Reservation & Demo Payment**: Seamless checkout with vehicle auto-fill, server-validated duration pricing, and simulated payment confirmation.
- **Self-Service Bookings**: View active and historical bookings, complete with unique references (`BK-XXXXXXXX`) and instant pre-commencement cancellation.
- **User Profile Management**: Update profile details, register multiple vehicles, and securely change passwords.

### Admin Portal
- **Executive Analytics Dashboard**: Live metrics for Total Revenue, Active Customers, Facilities, Total Slots, and Booking distribution (Confirmed, Completed, Cancelled).
- **Occupancy Meter**: Real-time percentage occupancy bars for every facility over the current operational window.
- **Location Management**: Create, view, update, and gracefully deactivate parking locations (preserving historical audit trails).
- **Slot Configuration**: Manage slot bays, set vehicle types (Car, SUV, EV, Motorcycle), and configure hourly tariffs.
- **Global Reservation Auditing**: Inspect and filter platform-wide bookings by reference, customer name, email, facility, or status.
- **Customer Directory**: View customer profiles, associated vehicles, and toggle account activation status.

---

## 3. Technology Stack

| Layer | Technologies |
|---|---|
| **Frontend** | React 18, Vite 5, JavaScript (ES6+), React Router DOM v6, Axios, Lucide React Icons, Context API |
| **Backend** | Java 17+, Spring Boot 3.2.10, Spring Web, Spring Data JPA, Spring Security 6, Hibernate 6 |
| **Database** | MySQL 8.0+, InnoDB Engine with Foreign Keys, Unique Indexes, and Pessimistic Row Locking |
| **Authentication** | JSON Web Tokens (JJWT 0.12.5, HMAC-SHA256), BCrypt Password Hashing (10 rounds) |
| **Testing** | JUnit 5, Mockito, Spring Boot Test, H2 In-Memory (Test Profile) |
| **Build & Tools** | Maven 3.9+, Node.js 20+, Postman, VS Code, IntelliJ IDEA / Eclipse |

---

## 4. System Architecture

ParkEase follows a clean layered enterprise architecture:

```
[React 18 + Vite SPA Client]
         │  (HTTP + JSON, Bearer JWT)
         ▼
[Spring Boot 3 REST Controllers] ──> [JwtAuthenticationFilter & SecurityConfig]
         │
         ▼
[Service Layer (Business Logic)]
  ├── BookingServiceImpl (Pessimistic Concurrency Lock & Interval Conflict Engine)
  ├── ParkingLocationServiceImpl (Dynamic Slot Availability Calculator)
  ├── ParkingSlotServiceImpl
  └── AuthServiceImpl (BCrypt & JWT generation)
         │
         ▼
[Spring Data JPA Repositories]
         │  (Hibernate 6 / JDBC)
         ▼
[MySQL 8+ Database (parkease_db)]
  ├── users, vehicles, parking_locations, parking_slots, bookings, payments
```

---

## 5. The Core: Double-Booking Conflict Prevention

This is the most critical algorithmic component of ParkEase.

### Overlap Detection Mathematical Formula
Given a requested booking interval `[requestedStart, requestedEnd]`, an existing confirmed reservation `[existingStart, existingEnd]` overlaps if and only if:

$$\text{existingStart} < \text{requestedEnd} \quad \text{AND} \quad \text{existingEnd} > \text{requestedStart}$$

```
Requested:         [-----------------]
Existing 1:  [----------]                 --> OVERLAP (existingStart < reqEnd AND existingEnd > reqStart)
Existing 2:                 [----------]  --> OVERLAP (existingStart < reqEnd AND existingEnd > reqStart)
Existing 3:      [------------]           --> OVERLAP (Enclosed)
Existing 4:  [-------------------------]  --> OVERLAP (Encloses)
No Conflict: [----]                       --> NO OVERLAP (Ends before requestedStart)
No Conflict:                         [--] --> NO OVERLAP (Starts after requestedEnd)
```

Cancelled bookings (`booking_status = 'CANCELLED'`) are automatically excluded from the query, instantly freeing up slots.

### Concurrency Control & Pessimistic Locking
To prevent race conditions where two customers attempt to book the exact same slot at the exact same millisecond:

1. **Transaction Boundary**: The reservation logic runs inside a `@Transactional(isolation = Isolation.READ_COMMITTED)` method.
2. **Pessimistic Write Lock**: The service queries the slot using `@Lock(LockModeType.PESSIMISTIC_WRITE)`:
   ```java
   @Lock(LockModeType.PESSIMISTIC_WRITE)
   @Query("SELECT s FROM ParkingSlot s WHERE s.id = :id")
   Optional<ParkingSlot> findByIdWithLock(@Param("id") Long id);
   ```
   In MySQL InnoDB, this issues a `SELECT ... FOR UPDATE` row lock.
3. **Serialized Verification**: The second transaction must wait until the first transaction commits. Upon acquiring the lock, it re-evaluates the overlap count. Finding `conflictCount > 0`, it immediately aborts and throws `SlotUnavailableException`, guaranteeing zero double-bookings.

---

## 6. Database Schema & ER Diagram

```mermaid
erDiagram
    USERS ||--o{ VEHICLES : "registers"
    USERS ||--o{ BOOKINGS : "places"
    PARKING_LOCATIONS ||--|{ PARKING_SLOTS : "contains"
    PARKING_SLOTS ||--o{ BOOKINGS : "reserved_in"
    VEHICLES ||--o{ BOOKINGS : "associated_with"
    BOOKINGS ||--o| PAYMENTS : "paid_via"

    USERS {
        bigint id PK
        varchar full_name
        varchar email UK
        varchar phone
        varchar password "BCrypt Hash"
        varchar role "ROLE_CUSTOMER, ROLE_ADMIN"
        boolean active
        timestamp created_at
    }

    VEHICLES {
        bigint id PK
        bigint user_id FK
        varchar vehicle_number
        varchar vehicle_type
    }

    PARKING_LOCATIONS {
        bigint id PK
        varchar name
        varchar address
        varchar city
        text description
        varchar contact_number
        varchar facilities
        boolean active
    }

    PARKING_SLOTS {
        bigint id PK
        bigint location_id FK
        varchar slot_number
        varchar vehicle_type
        decimal price_per_hour
        boolean active
    }

    BOOKINGS {
        bigint id PK
        varchar booking_reference UK
        bigint user_id FK
        bigint slot_id FK
        bigint vehicle_id FK
        datetime start_time
        datetime end_time
        int total_hours
        decimal total_amount
        varchar booking_status "CONFIRMED, CANCELLED, COMPLETED"
    }

    PAYMENTS {
        bigint id PK
        bigint booking_id FK
        varchar payment_reference UK
        decimal amount
        varchar payment_method
        varchar payment_status
    }
```

---

## 7. Project Structure

```
d:/project/ParkEase/
├── database/
│   ├── schema.sql                     # Complete MySQL DDL schema
│   ├── seed.sql                       # Seed data for dev testing
│   └── er_diagram.md                  # Entity Relationship documentation
├── docs/
│   └── ParkEase_API_Collection.postman_collection.json  # Postman test suite
├── parkease-backend/
│   ├── pom.xml                        # Maven dependencies & build config
│   ├── src/main/java/com/parkease/
│   │   ├── ParkEaseApplication.java   # Spring Boot Main Entrypoint
│   │   ├── config/                    # DataInitializer & App configurations
│   │   ├── controller/                # REST Controllers (Auth, Locations, Slots, Bookings, Admin)
│   │   ├── dto/                       # Request & Response Data Transfer Objects
│   │   ├── entity/                    # JPA Entities (User, Vehicle, Location, Slot, Booking, Payment)
│   │   ├── exception/                 # GlobalExceptionHandler & custom exceptions
│   │   ├── repository/                # Spring Data JPA Repositories with custom JPQL queries
│   │   ├── security/                  # JWT Utils, UserDetails, SecurityConfig
│   │   ├── service/                   # Business Service Interfaces
│   │   └── service/impl/              # Business Service Implementations
│   └── src/test/java/com/parkease/    # JUnit 5 & Concurrency Integration Tests
├── parkease-frontend/
│   ├── package.json                   # Node dependencies (React, Vite, Axios, Lucide)
│   ├── vite.config.js                 # Vite dev proxy configuration
│   ├── index.html                     # HTML5 entrypoint
│   └── src/
│       ├── components/                # Reusable UI (Navbar, Sidebar, Footer, Modal, StatCard, etc.)
│       ├── context/                   # AuthContext (JWT session state management)
│       ├── pages/                     # Public, Auth, Customer, and Admin Views
│       ├── services/                  # Centralized Axios API client with Bearer interceptors
│       └── styles/                    # Modern Navy + White SaaS Design System
├── .env.example                       # Environment template
├── .gitignore                         # Git exclusion rules
└── README.md                          # Comprehensive documentation
```

---

## 8. Installation & Setup

### Prerequisites
- **Java 17 or later** (`java -version`)
- **Maven 3.8+** (`mvn -version`)
- **Node.js 18+ & npm** (`node -v`, `npm -v`)
- **MySQL 8.0+** running on port 3306

---

### Step 1: Database Setup
Open **MySQL Workbench** or your MySQL command line client and execute:

```sql
-- Create database
CREATE DATABASE IF NOT EXISTS parkease_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- Run schema and seed scripts
SOURCE d:/project/ParkEase/database/schema.sql;
SOURCE d:/project/ParkEase/database/seed.sql;
```

---

### Step 2: Configure Backend Environment
Edit `parkease-backend/src/main/resources/application.properties` (or set environment variables):

```properties
spring.datasource.url=jdbc:mysql://localhost:3306/parkease_db?createDatabaseIfNotExist=true&useSSL=false&serverTimezone=UTC&allowPublicKeyRetrieval=true
spring.datasource.username=root
spring.datasource.password=YOUR_MYSQL_PASSWORD

# JWT Secret (256-bit Hex)
app.jwt.secret=404E635266556A586E3272357538782F413F4428472B4B6250645367566B5970
app.jwt.expiration-ms=86400000
```

---

### Step 3: Run Backend Tests & Start Server
Open terminal in `parkease-backend/`:

```powershell
# Run automated tests
mvn clean test

# Start the Spring Boot backend
mvn spring-boot:run
```
The backend starts at `http://localhost:8080`.

---

### Step 4: Run Frontend Development Server
Open a second terminal in `parkease-frontend/`:

```powershell
# Install npm dependencies (first time only)
npm install

# Start Vite dev server
npm run dev
```
Open your browser and navigate to: **`http://localhost:5173`**

---

### Default Seed Demo Accounts
| Role | Email | Password |
|---|---|---|
| **System Admin** | `admin@parkease.com` | `Admin@123` |
| **Customer** | `john.doe@example.com` | `Customer@123` |

*(You can also click the One-Click Demo Credentials button on the login screen to auto-fill these credentials).*

---

## 9. REST API Documentation

### Authentication (`/api/auth`)
| Method | Endpoint | Access | Description |
|---|---|---|---|
| `POST` | `/api/auth/register` | Public | Register new customer with vehicle |
| `POST` | `/api/auth/login` | Public | Login with email & password, returns JWT |
| `GET` | `/api/auth/me` | Authenticated | Fetch current user session details |

### Locations & Slots (`/api/locations`, `/api/slots`)
| Method | Endpoint | Access | Description |
|---|---|---|---|
| `GET` | `/api/locations` | Public | Browse locations with live slot availability |
| `GET` | `/api/locations/{id}` | Public | Location details & facilities |
| `POST` | `/api/admin/locations` | Admin | Create new parking facility |
| `PUT` | `/api/admin/locations/{id}` | Admin | Update facility details |
| `DELETE` | `/api/admin/locations/{id}` | Admin | Deactivate facility |
| `GET` | `/api/locations/{id}/slots` | Public | Slot bay list with interval availability |
| `GET` | `/api/slots/{id}/availability` | Public | Check specific slot availability for window |
| `POST` | `/api/admin/locations/{id}/slots` | Admin | Add new bay to facility |
| `PUT` | `/api/admin/slots/{id}` | Admin | Update bay price or vehicle type |
| `DELETE` | `/api/admin/slots/{id}` | Admin | Deactivate bay |

### Bookings (`/api/bookings`)
| Method | Endpoint | Access | Description |
|---|---|---|---|
| `POST` | `/api/bookings` | Customer | Reserve slot with pessimistic locking |
| `GET` | `/api/bookings/my` | Customer | View personal booking history |
| `GET` | `/api/bookings/{id}` | Owner / Admin | View specific booking with ownership check |
| `PATCH` | `/api/bookings/{id}/cancel` | Owner | Cancel eligible upcoming booking |

### Admin Dashboard & Management (`/api/admin`)
| Method | Endpoint | Access | Description |
|---|---|---|---|
| `GET` | `/api/admin/dashboard/stats` | Admin | Platform revenue & occupancy analytics |
| `GET` | `/api/admin/bookings` | Admin | Search all platform reservations |
| `GET` | `/api/admin/customers` | Admin | Customer directory |
| `PATCH` | `/api/admin/customers/{id}/status` | Admin | Activate or suspend customer account |

---

## 10. Security & Authentication

- **Stateless Session Management**: Authentication is fully stateless using `SessionCreationPolicy.STATELESS`.
- **JWT Authorization**: Requests pass through `JwtAuthenticationFilter`, verifying cryptographic signature and extracting user claims into Spring's `SecurityContextHolder`.
- **BCrypt Password Encryption**: Passwords are never stored in plain text. Stored hashes use standard BCrypt with 10 salt rounds.
- **Role-Based Authorization**: Endpoints are locked with `@PreAuthorize("hasAuthority('ROLE_ADMIN')")` or SecurityFilterChain URL patterns.
- **Resource Ownership Verification**: When a customer requests or cancels a booking, the service verifies that `booking.getUser().getEmail()` matches the authenticated user's email, preventing IDOR (Insecure Direct Object Reference) vulnerabilities.

---

## 11. Testing & Verification

Automated test suite located in `parkease-backend/src/test/java/com/parkease/`:

```powershell
mvn test
```

### Verified Test Results:
- **`AuthServiceTest`**: Customer registration, duplicate email rejection, BCrypt encoding, credential authentication, invalid login handling.
- **`BookingConflictTest`**: Slot interval availability check, price calculation accuracy, overlapping reservation conflict rejection (HTTP 409), cancellation restrictions.
- **`BookingConcurrencyIntegrationTest`**: Real multi-threaded integration test (`ExecutorService` with simultaneous threads) attempting to reserve the exact same slot interval concurrently; proves that exactly 1 booking succeeds and the other fails safely with `SlotUnavailableException`.
- **`ParkEaseApplicationTests`**: Spring Boot application context load verification.

---

## 12. Future Roadmap

The modular architecture is designed to support seamless addition of:
1. **QR Code Check-In / Check-Out**: Dynamic QR code generation for boom barrier scanners.
2. **WebSocket Live Availability**: Real-time slot status updates broadcast via STOMP/WebSocket.
3. **Payment Gateway Integration**: Direct Stripe / Razorpay Webhook integration replacing the demo payment simulation.
4. **IoT Sensor & License Plate Recognition (ANPR)**: Automatic vehicle barrier opening via camera feeds.
5. **Google Maps Geolocation**: Distance-based nearby parking recommendations.

---

## License
This project is open-source and available under the [MIT License](LICENSE).
