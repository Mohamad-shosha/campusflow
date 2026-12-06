# 🎓 FBSU Smart Campus & ALPR Smart Parking Platform
### 🏛️ University Enterprise SaaS — Modular Monolith Architecture, Interactive Design System & Live Applications

---

<p align="center">
  <img src="docs/assets/branding/fbsu-logo.png" alt="Fahad Bin Sultan University Logo" width="165" />
</p>

<p align="center">
  <strong>Fahad Bin Sultan University (FBSU) — Tabuk, Kingdom of Saudi Arabia</strong><br>
  <em>An all-in-one smart campus ecosystem orchestrating AI-powered parking management, eco-shuttle transit, peer-to-peer student economic empowerment, and automated academic resource reservation.</em>
</p>

<p align="center">
  <!-- Build & CI Status -->
  <a href="https://github.com/Mohamad-shosha/campusflow/actions/workflows/ci.yml">
    <img src="https://github.com/Mohamad-shosha/campusflow/actions/workflows/ci.yml/badge.svg" alt="CI Pipeline Status" />
  </a>
  <!-- Core Technology Badges -->
  <a href="#8-technology-stack">
    <img src="https://img.shields.io/badge/Java-21%20LTS-ED8B00?style=for-the-badge&logo=openjdk&logoColor=white" alt="Java 21 LTS" />
  </a>
  <a href="#8-technology-stack">
    <img src="https://img.shields.io/badge/Spring%20Boot-3.5.16-6DB33F?style=for-the-badge&logo=springboot&logoColor=white" alt="Spring Boot 3.5.16" />
  </a>
  <a href="#8-technology-stack">
    <img src="https://img.shields.io/badge/React-19-61DAFB?style=for-the-badge&logo=react&logoColor=black" alt="React 19" />
  </a>
  <a href="#8-technology-stack">
    <img src="https://img.shields.io/badge/TypeScript-5.8-3178C6?style=for-the-badge&logo=typescript&logoColor=white" alt="TypeScript 5.8" />
  </a>
  <a href="#8-technology-stack">
    <img src="https://img.shields.io/badge/PostgreSQL-15-4169E1?style=for-the-badge&logo=postgresql&logoColor=white" alt="PostgreSQL 15" />
  </a>
  <a href="#18-testing">
    <img src="https://img.shields.io/badge/Playwright-E2E%20Verified-2EAD33?style=for-the-badge&logo=playwright&logoColor=white" alt="Playwright E2E Verified" />
  </a>
  <a href="#15-docker-setup">
    <img src="https://img.shields.io/badge/Docker-Compose%20Ready-2496ED?style=for-the-badge&logo=docker&logoColor=white" alt="Docker Ready" />
  </a>
  <a href="#21-security">
    <img src="https://img.shields.io/badge/Saudi%20Vision-2030%20Aligned-006C35?style=for-the-badge" alt="Saudi Vision 2030" />
  </a>
</p>

---

## 📑 Table of Contents

1. [Project Banner](#1-project-banner)
2. [Project Overview](#2-project-overview)
3. [About CampusFlow](#3-about-campusflow)
4. [Problem Statement](#4-problem-statement)
5. [Key Features](#5-key-features)
6. [User Roles](#6-user-roles)
7. [Screenshots and Demo](#7-screenshots-and-demo)
8. [Technology Stack](#8-technology-stack)
9. [System Architecture](#9-system-architecture)
10. [Database Architecture](#10-database-architecture)
11. [Project Structure](#11-project-structure)
12. [Getting Started](#12-getting-started)
13. [Prerequisites](#13-prerequisites)
14. [Environment Variables](#14-environment-variables)
15. [Docker Setup](#15-docker-setup)
16. [Local Development Setup](#16-local-development-setup)
17. [API Documentation](#17-api-documentation)
18. [Testing](#18-testing)
19. [CI/CD Pipeline](#19-cicd-pipeline)
20. [Git Workflow](#20-git-workflow)
21. [Security](#21-security)
22. [Contribution Guidelines](#22-contribution-guidelines)
23. [Roadmap](#23-roadmap)
24. [Known Limitations](#24-known-limitations)
25. [License](#25-license)
26. [Contact and Support](#26-contact-and-support)

---

## 1. Project Banner

<p align="center">
  <img src="docs/assets/branding/fbsu-campus.jpg" alt="CampusFlow Banner — Fahad Bin Sultan University Campus" width="100%" />
</p>

CampusFlow transforms Fahad Bin Sultan University into an autonomous, cashless, and academically integrated smart campus. The platform harmonizes computer vision gate inspection, dynamic parking spot re-allocation, honors peer tutoring compensation, and dean-level advising under a unified digital identity.

---

## 2. Project Overview

**CampusFlow** is an enterprise-grade university operating system architected as a clean **Modular Monolith** in **Java 21 LTS** and **Spring Boot 3.5.16**, paired with a reactive **React 19 + TypeScript** single-page application.

| Metric | Target Specification | Live Status |
| :--- | :--- | :--- |
| **Institutional Affiliation** | Fahad Bin Sultan University (FBSU) | Tabuk, Saudi Arabia |
| **System Architecture** | Domain-Driven Modular Monolith | 10 autonomous business modules |
| **Database Engine** | PostgreSQL 15 with 21 Flyway Migrations (`V1`–`V21`) | Versioned relational schema |
| **Parking Capacity** | 40 live IoT bays across 5 campus zones (A–E) | Real-time sensor telemetry & top-down UI |
| **Eco-Shuttle Transit** | 3 pure-electric campus shuttles across 3 routes | Live ETA, occupancy & QR boarding passes |
| **Gate Ingress Engine** | Saudi ALPR optical plate recognition & history | Live database validation & access logs |
| **Peer Tutoring Economy** | 70.00 SAR / hour standardized rate | Escrow-backed wallet transfer & reviews |
| **Concurrency Safeguard** | GiST exclusion constraints (`tstzrange`) | Zero overlapping reservations |

---

## 3. About CampusFlow

Designed in direct alignment with the digital modernization mandates of **Saudi Vision 2030**, CampusFlow addresses the friction points of modern university campuses. Rather than deploying disconnected third-party software for parking gates, student billing, and academic advising, CampusFlow provides:

* **Unified Campus ID & Single Sign-On:** Seamless credentialing for students, professors, department chairs, and campus security officers.
* **Cashless Campus Economy:** A double-entry accounting ledger allowing students to earn credit through academic tutoring and apply earnings directly toward tuition fee reduction.
* **Smart Resource Stewardship:** Elimination of vacant faculty parking spots via an automated peer-to-peer exchange pool (**Flex-Share**).
* **Bilingual Native Experience:** Zero-runtime CSS design tokens with full bidirectional support for Arabic (`RTL`) and English (`LTR`), alongside instant Dark/Light mode switching.

---

## 4. Problem Statement

Prior to the deployment of CampusFlow, campus logistics and resource distribution faced critical operational bottlenecks:

1. **Gate Congestion & Parking Scarcity:** Students and faculty wasted 15–25 minutes during peak morning intervals searching for empty parking spots, leading to gate tailbacks and physical ticket degradation.
2. **Underutilized Reserved Real Estate:** Designated faculty parking stalls remained idle during teaching breaks and research days, while student parking lots experienced 100% saturation.
3. **Fragmented Academic Advising:** Booking office hours with deans and department chairs depended on ad-hoc emails, WhatsApp threads, and paper sign-up sheets outside office doors.
4. **Informal Tutoring Vulnerabilities:** Peer tutoring operated informally without attendance tracking, fixed pricing, or secure financial settlements.
5. **Lack of Auditability & Telemetry:** Campus administration lacked real-time visibility into campus occupancy rates, carbon emission trends, or audit trails of administrative policy changes.

---

## 5. Key Features

```
┌──────────────────────────────────────────────────────────────────────────────────────────────────────────┐
│                                 CAMPUSFLOW CORE FUNCTIONAL PILLARS                                       │
├──────────────────────┬──────────────────────┬──────────────────────┬──────────────────────┬──────────────┤
│  🚗 SMART PARKING    │  🚌 ECO-SHUTTLE      │  🎓 PEER TUTORING    │  👨‍🏫 OFFICE HOURS &   │  💳 WALLET & │
│  & ALPR GATE         │  CAMPUS TRANSIT      │  & STUDENT ECONOMY   │  SMART STUDY LABS    │  GOVERNANCE  │
├──────────────────────┼──────────────────────┼──────────────────────┼──────────────────────┼──────────────┤
│ • 40-Bay / 5-Zone UI │ • 100% EV Fleet      │ • 70 SAR / Hour      │ • Dean Advising Hub  │ • Ledger     │
│ • Saudi ALPR Scanner │ • 3 Campus Routes    │ • Tuition Offset     │ • 10 Labs & Pods     │ • ZATCA QR   │
│ • AI Flex-Share Pool │ • QR Boarding Passes │ • Verified Reviews   │ • Live Timelines     │ • Audit Logs │
└──────────────────────┴──────────────────────┴──────────────────────┴──────────────────────┴──────────────┘
```

* **📷 Computer Vision ALPR Gate:** Real-time optical character recognition for official Saudi license plates (Arabic characters and digits) with automated barrier simulation and persistent access event logs.
* **🅿️ 40-Bay Multi-Zone Parking Grid:** Realistic top-down visual telemetry tracking occupancy across 5 zones — Zone A (Computing & Engineering), Zone B (Business & Medicine), Zone C (Faculty VIP), Zone D (EV & Accessible), and Zone E (Central Gate & Administration).
* **🔄 AI Flex-Share Marketplace:** Bay holders can temporarily release reserved stalls during class breaks in exchange for campus wallet cashback credits while preserving return certainty.
* **🚌 100% Electric Eco-Shuttle Transit:** Live fleet tracking (battery state-of-charge, next stop ETA, seat occupancy) across 3 zero-emission campus routes with instant encrypted QR boarding passes and full admin fleet management.
* **📚 Certified Peer Tutoring Network:** High-performing honors students deliver structured tutoring in STEM courses at 70 SAR/hr, backed by automatic wallet escrow, verified student star ratings, and tuition offset transfers.
* **🗓️ Academic Leadership Office Hours:** Direct bilingual calendar scheduling with the College Dean, department chairs, and capstone coordinators.
* **🔬 Smart Study Pods & Computer Labs:** 10 reservable laboratories and collaborative pods with PostgreSQL GiST exclusion locks, live daily schedule timelines, utilization bars, and evacuation countdown clocks.
* **🧾 ZATCA-Compliant Tuition & Double-Entry Wallet:** Official semester tuition invoices, electronic payment receipts with verification QR codes, and a double-entry ledger with `CHECK (balance >= 0)` overdraft protection.
* **📊 Live Campus Analytics & Immutable Admin Audit Trail:** Real-time 7-day gate load, financial revenue breakdowns, lab utilization metrics, and tamper-proof JSONB administrative audit logs.

---

## 6. User Roles

CampusFlow enforces strict Role-Based Access Control (**RBAC**) across five distinct institutional personas:

| Role | Target Persona | Primary Permissions & Capabilities |
| :--- | :--- | :--- |
| **`STUDENT`** | Undergraduate & Graduate Students | Reserve parking bays, scan ALPR gate, book study rooms, enroll in peer tutoring, offer tutoring (if GPA eligible), pay tuition via campus wallet. |
| **`FACULTY`** | Professors & Lecturers | Access reserved faculty stalls, list unused stalls on **Flex-Share**, publish office hours slots, confirm student advising appointments. |
| **`DEPARTMENT_CHAIR`** | Department Heads & Deans | High-priority office hours dispatch, capstone supervision scheduling, departmental facility reservation overrides. |
| **`SECURITY_OFFICER`** | Campus Gate & Safety Staff | Real-time ALPR gate monitor, license plate manual lookup, emergency barrier actuation, parking violation recording. |
| **`CAMPUS_ADMIN`** | Institutional Systems Administrators | Modify parking spot tariffs, toggle maintenance modes, manage user account statuses, inspect immutable security audit logs. |

---

## 7. Screenshots and Demo

All screenshots below are captured directly from the live **CampusFlow** production stack (`React 19 + Spring Boot 3.5 + PostgreSQL 15`) with real backend API data.

### 🌐 Native Bilingual Experience — Dark (`LTR` English) & Light (`RTL` Arabic)

<table>
  <tr>
    <td width="50%" align="center">
      <strong>English · Dark Mode (LTR)</strong><br><br>
      <img src="docs/assets/screenshots/01_home_hero_en_dark.png" alt="CampusFlow Home Hero — English Dark Mode" width="100%" />
    </td>
    <td width="50%" align="center">
      <strong>العربية · الوضع الفاتح (RTL)</strong><br><br>
      <img src="docs/assets/screenshots/02_home_hero_ar_light.png" alt="CampusFlow Home Hero — Arabic Light Mode RTL" width="100%" />
    </td>
  </tr>
</table>

---

### 🚗 Smart Parking Suite & ALPR Computer Vision

#### Interactive 40-Bay Smart Parking Map (5 Campus Zones)
*Realistic top-down vehicle rendering, real-time bay occupancy across Zones A–E, Faculty VIP lanes, and one-click AI Flex-Share break swaps.*

<p align="center">
  <img src="docs/assets/screenshots/03_parking_map_40_bays.png" alt="Interactive 40-Bay Smart Parking Map" width="96%" />
</p>

<table>
  <tr>
    <td width="50%" align="center">
      <strong>Advance Booking Wizard & Live Pass Receipt</strong><br>
      <sub>Schedule-synced reservation with hourly/daily cap tariff calculation.</sub><br><br>
      <img src="docs/assets/screenshots/04_booking_wizard.png" alt="Smart Parking Booking Wizard" width="100%" />
    </td>
    <td width="50%" align="center">
      <strong>AI Flex-Share Peer Parking Exchange</strong><br>
      <sub>Share occupied bays during class breaks and earn automatic wallet cashback.</sub><br><br>
      <img src="docs/assets/screenshots/06_flex_share.png" alt="AI Flex-Share Parking Exchange" width="100%" />
    </td>
  </tr>
</table>

#### Automated ALPR Optical Plate Recognition & Barrier Console
*Saudi alphanumeric license plate parsing (`Arabic + Latin`), live database permit verification, barrier actuation, and persistent gate event logs.*

<p align="center">
  <img src="docs/assets/screenshots/05_alpr_gate.png" alt="Automated ALPR Gate Scanner" width="96%" />
</p>

---

### 🚌 Electric Eco-Shuttle Transit & Smart Campus Hub

#### 100% Electric Campus Eco-Shuttle Fleet
*Real-time battery state-of-charge, next-station ETA, seat availability across 3 campus routes, and instant encrypted QR boarding passes.*

<p align="center">
  <img src="docs/assets/screenshots/10_eco_transit.png" alt="Campus Electric Eco-Shuttle Transit Portal" width="96%" />
</p>

<table>
  <tr>
    <td width="50%" align="center">
      <strong>Smart Labs, Study Pods & Schedule Timelines</strong><br>
      <sub>10 campus facilities with real-time slot timelines, filters & GiST locks.</sub><br><br>
      <img src="docs/assets/screenshots/07_study_rooms.png" alt="Smart Study Rooms and Computer Labs" width="100%" />
    </td>
    <td width="50%" align="center">
      <strong>Certified Peer Tutoring Network (70 SAR/hr)</strong><br>
      <sub>Honors STEM sessions with escrow wallet settlement & tuition offset.</sub><br><br>
      <img src="docs/assets/screenshots/08_peer_tutoring.png" alt="Peer Tutoring Marketplace" width="100%" />
    </td>
  </tr>
</table>

#### Academic Leadership & Faculty Office Hours Hub
*Direct advising appointments with the College Dean, Department Chairpersons, and Capstone Coordinators with instant notifications.*

<p align="center">
  <img src="docs/assets/screenshots/09_office_hours.png" alt="Faculty Office Hours Directory" width="96%" />
</p>

---

### 💳 Campus Finance, Live Analytics & Admin Governance

#### Cashless Campus Wallet & Double-Entry Accounting Ledger
*Immutable credit/debit ledger tracking peer tutoring payouts, parking fees, Flex-Share cashback, and direct ZATCA tuition settlements.*

<p align="center">
  <img src="docs/assets/screenshots/11_wallet_tuition.png" alt="Campus Digital Wallet and Double-Entry Ledger" width="96%" />
</p>

#### Live Campus Analytics & Operational KPIs
*Real-time 7-day gate admittance load, per-zone occupancy gauges, study room utilization, and financial revenue metrics.*

<p align="center">
  <img src="docs/assets/screenshots/12_analytics_dashboard.png" alt="Live Campus Analytics Dashboard" width="96%" />
</p>

#### Campus Governance & Admin Control Center
*RBAC-protected administrative console managing all 40 bays, tariffs, labs, eco-shuttles, users, gate logs, and tamper-proof JSONB audit trails.*

<p align="center">
  <img src="docs/assets/screenshots/13_admin_console.png" alt="Campus Governance and Admin Control Center" width="96%" />
</p>

---

### 📱 Mobile-First Responsive Experience
*Zero horizontal overflow tested across 360px–390px mobile viewports in both Arabic (`RTL`) and English (`LTR`).*

<p align="center">
  <img src="docs/assets/screenshots/14_mobile_responsive.png" alt="CampusFlow Mobile Responsive View" width="340" />
</p>

---

## 8. Technology Stack

Every technology listed below is actively utilized in the production repository:

| Tier | Technology | Version | Engineering Role & Selection Rationale |
| :--- | :--- | :---: | :--- |
| **Backend Runtime** | Java OpenJDK | 21 LTS | High-throughput virtual threads (Project Loom), pattern matching, and memory efficiency. |
| **Backend Framework** | Spring Boot | 3.5.16 | Modular Monolith architecture, enterprise dependency injection, and production actuators. |
| **Security & Auth** | Spring Security / JJWT | 6.3 / 0.12.6 | Stateless JWT authorization (15-min access + 7-day rotating refresh tokens) with BCrypt-12. |
| **Database Engine** | PostgreSQL | 15 Alpine | ACID transactions, `NUMERIC(12,2)` monetary math, and `tstzrange` exclusion constraints. |
| **Database Migrations** | Flyway | 10.x | Version-controlled, reproducible SQL database migrations (`V1` through `V21`). |
| **Architecture Tests** | ArchUnit | 1.3.0 | Automated unit tests enforcing package encapsulation and preventing cross-module leakage. |
| **Frontend Framework** | React | 19.1.0 | Declarative UI components, high-speed reconciliation, and pure functional composition. |
| **Programming Language**| TypeScript | 5.8.2 | Strict compile-time typing (`noImplicitAny`, strict null checks) across all client modules. |
| **Frontend Bundler** | Vite | 6.2.1 | Instant Hot Module Replacement (HMR) and optimized rollup production distribution. |
| **Icons & Media** | Lucide React | 1.16.0 | Clean, accessible SVG icon library embedded throughout the component hierarchy. |
| **Forms & Validation** | React Hook Form + Zod | 7.91 / 4.6 | Schema-driven client-side input validation and resilient form state management. |
| **Internationalization** | i18next | 26.7.2 | Bidirectional localization supporting native Arabic (`RTL`) and English (`LTR`). |
| **Web Reverse Proxy** | Nginx Alpine | 1.31+ | High-performance static asset hosting, gzip compression, and API proxy routing. |
| **Containerization** | Docker & Compose | 24+ / 2.x | Multi-stage isolated container orchestration with automated healthchecks. |

---

## 9. System Architecture

The backend is engineered as a clean **Modular Monolith** adhering to Domain-Driven Design (DDD) principles. Business modules communicate through typed application services and decoupled asynchronous Spring domain events, eliminating distributed network overhead while guaranteeing strict boundary isolation:

```mermaid
flowchart TD
    subgraph ClientTier ["Client Presentation Tier (Browser / Mobile)"]
        SPA["⚛️ React 19 + TypeScript SPA"]
        I18n["🌐 i18next (Arabic RTL / English LTR)"]
        AxiosClient["📡 Axios API Client (/api/v1 Interceptors)"]
        SPA --> I18n
        SPA --> AxiosClient
    end

    subgraph EdgeTier ["Edge Ingress & Reverse Proxy"]
        NginxServer["🌐 Nginx Web Server (Port 80)"]
    end

    subgraph MonolithCore ["Spring Boot 3.5.16 Modular Monolith (Java 21)"]
        SecurityGateway["🔐 Spring Security 6 (Stateless JWT + RBAC)"]
        
        subgraph DomainModules ["Isolated Business Modules"]
            M_Identity["👤 identity\n(Users, Roles, Vehicles, Auth)"]
            M_Wallet["💳 wallet\n(Double-Entry Ledger, Escrow)"]
            M_Tuition["🧾 tuition\n(Invoicing, Receipts, Tax QR)"]
            M_Parking["🚗 parking\n(40 Bays, Tariffs, Flex-Share, ALPR)"]
            M_Transit["🚌 transit\n(EV Shuttles, Routes, QR Passes)"]
            M_Rooms["🔬 rooms\n(Study Pods, Schedule Timelines)"]
            M_Tutoring["🎓 tutoring\n(70 SAR/hr, Sessions, Reviews)"]
            M_OfficeHours["👨‍🏫 officehours\n(Faculty Profiles, Advising)"]
            M_Analytics["📊 analytics\n(7-Day Gate Load, Revenue KPIs)"]
            M_Notifications["🔔 notifications\n(In-App Bell Drawer, Dispatch)"]
            M_Admin["🛡️ admin\n(Tariffs, Transit, Overrides, Audit Log)"]
        end

        EventBus["📢 Spring Domain Event Bus (Async Decoupling)"]
        ArchUnitShield["🛡️ ArchUnit Governance (Module Isolation Enforcer)"]
        
        SecurityGateway --> DomainModules
        DomainModules --> EventBus
        EventBus --> M_Notifications
        M_Admin -->|Audits System State| DomainModules
        DomainModules -.-> ArchUnitShield
    end

    subgraph StorageTier ["Data Persistence Tier"]
        PostgresDB[("🐘 PostgreSQL 15 Database")]
        FlywayEngine["✈️ Flyway Migration Engine (V1..V21)"]
    end

    AxiosClient -->|HTTPS / REST API| NginxServer
    NginxServer -->|Proxy Pass :8080| SecurityGateway
    MonolithCore --> FlywayEngine
    FlywayEngine --> PostgresDB
    DomainModules -->|Spring Data JPA / Hibernate| PostgresDB
```

---

## 10. Database Architecture

The data tier is backed by **PostgreSQL 15** and governed by **21 Flyway migrations (`V1`–`V21`)**, engineered for financial consistency, bilingual metadata, transit fleet tracking, and mathematical booking isolation:

```mermaid
erDiagram
    university ||--o{ college : contains
    college ||--o{ building : houses
    app_user ||--o{ user_role : possesses
    app_user ||--o{ vehicle : owns
    app_user ||--o| wallet : maintains
    wallet ||--o{ ledger_entry : records
    app_user ||--o{ tuition_invoice : billed_to
    tuition_invoice ||--o| tuition_receipt : settles
    parking_zone ||--o{ parking_spot : groups
    parking_spot ||--o{ parking_booking : reserves
    app_user ||--o{ parking_booking : initiates
    app_user ||--o{ flex_offer : offers
    app_user ||--o{ tutoring_session : tutors
    tutoring_session ||--o{ tutoring_enrollment : enrolls
    app_user ||--o{ faculty_office_profile : manages
    faculty_office_profile ||--o{ office_hour_slot : publishes
    office_hour_slot ||--o{ office_hour_appointment : books
    study_room ||--o{ room_booking : schedules
    app_user ||--o{ campus_notification : receives
    app_user ||--o{ admin_audit_log : performs
```

### Database Migration Inventory:

| Migration | Script Name | Managed Tables | Purpose & Integrity Constraints |
| :---: | :--- | :--- | :--- |
| `V1` | `V1__baseline.sql` | `schema_baseline_info` | Database baseline initialization and `pgcrypto` UUID extension setup. |
| `V2` | `V2__campus.sql` | `university`, `college`, `building`, `academic_term` | University administrative hierarchy and academic calendar terms. |
| `V3` | `V3__identity.sql` | `app_user`, `user_role`, `vehicle`, `refresh_token` | User credentials, RBAC roles, vehicle registration, and JWT token rotation. |
| `V4` | `V4__wallet.sql` | `wallet`, `ledger_entry` | Double-entry accounting ledger with `CHECK (balance >= 0)` constraint. |
| `V5` | `V5__tuition.sql` | `tuition_invoice`, `tuition_receipt` | Official semester fee billing and cryptographically verified tax receipts. |
| `V6` | `V6__parking.sql` | `parking_zone`, `parking_spot`, `parking_tariff`, `spot_assignment` | 30 parking stalls, tariff configurations, and designated faculty spots. |
| `V7` | `V7__booking.sql` | `parking_booking` | Active spot bookings, QR pass codes, and parking interval tracking. |
| `V8` | `V8__flex_share.sql` | `flex_offer` | Peer-to-peer parking spot handoff offers during faculty break hours. |
| `V9` | `V9__gate_logs.sql` | `gate_event_log` | High-frequency telemetry log for ALPR license plate recognition events. |
| `V10`| `V10__tutoring.sql`| `tutoring_session`, `tutoring_enrollment` | Peer tutoring catalog, hourly rates (70 SAR/hr), and seat rosters. |
| `V11`| `V11__office_hours.sql`| `faculty_office_profile`, `office_hour_slot`, `office_hour_appointment` | Professor advising calendars and appointment status workflows. |
| `V12`| `V12__rooms.sql` | `study_room`, `room_booking` | Study pods, computer laboratories, and evacuation countdown timers. |
| `V13`| `V13__notifications.sql`| `campus_notification` | Multi-channel user notifications and read/unread receipt states. |
| `V14`| `V14__admin_audit_log.sql`| `admin_audit_log` | Tamper-evident administrative audit log with JSONB state snapshots. |
| `V15`| `V15__transit_system.sql` | `transit_route`, `transit_stop`, `shuttle_bus`, `boarding_pass` | Campus electric eco-shuttle routes, stops, live fleet, and QR boarding passes. |
| `V16`| `V16__transit_provenance_and_retire_demo.sql` | `transit_route`, `shuttle_bus` | ADR-0004 provenance tracking (`source`) and production demo-data retirement. |
| `V17`| `V17__room_requirements_and_tutoring_reviews.sql` | `study_room`, `tutoring_review` | Bilingual room safety requirements and verified student tutoring ratings. |
| `V18`| `V18__clean_flex_status_text.sql` | `parking_spot` | Normalized Flex-Share status text invariants. |
| `V19`| `V19__ledger_parking_reward_type.sql` | `ledger_entry` | Dedicated ledger entry classification for Flex-Share cashback rewards. |
| `V20`| `V20__bilingual_bay_status.sql` | `parking_spot` | Full Arabic & English localization columns for live parking bay status labels. |
| `V21`| `V21__bilingual_office_profile.sql` | `faculty_office_profile` | Bilingual faculty titles, departments, and office hours metadata. |

---

## 11. Project Structure

CampusFlow is organized as an enterprise Monorepo separating client, backend, and documentation assets:

```text
campusflow/
├── .github/
│   ├── dependabot.yml              # Automated security and dependency updates
│   └── workflows/
│       ├── ci.yml                  # Comprehensive GitHub Actions CI Pipeline
│       └── deploy.yml              # GitHub Pages live documentation deployment
├── backend/                        # ☕ Java 21 LTS / Spring Boot 3.5.16 Modular Monolith
│   ├── Dockerfile                  # Multi-stage container build (Temurin JRE 21)
│   ├── pom.xml                     # Maven dependency tree and build plugin configuration
│   └── src/
│       ├── main/java/sa/edu/fbsu/campus/
│       │   ├── FbsuCampusApplication.java
│       │   ├── analytics/          # Live 7-day gate load, occupancy & revenue KPIs
│       │   ├── common/             # Global error handlers, security filters, seeders, OpenAPI
│       │   ├── identity/           # User authentication, RBAC, vehicles, JWT services
│       │   ├── notifications/      # System event listener and in-app alert dispatcher
│       │   ├── officehours/        # Faculty profiles, office hours slots, appointments
│       │   ├── parking/            # 40-bay grid, tariffs, bookings, Flex-Share, ALPR engine
│       │   ├── rooms/              # Study pods, schedule timelines, evacuation timers
│       │   ├── transit/            # Electric eco-shuttle fleet, routes, QR passes & admin API
│       │   ├── tutoring/           # 70 SAR/hr honors peer tutoring network & verified reviews
│       │   └── wallet/             # Digital wallet, double-entry ledger, tuition settlement
│       ├── main/resources/
│       │   ├── application.yml     # Spring configuration profiles (dev, prod, test)
│       │   └── db/migration/       # 21 Flyway SQL migration scripts (V1 through V21)
│       └── test/java/sa/edu/fbsu/campus/  # ArchUnit architecture tests & integration test suites
├── frontend/                       # ⚛️ React 19 / TypeScript 5.8 / Vite 6.2 SPA
│   ├── Dockerfile                  # Multi-stage production build (Node 20 -> Nginx Alpine)
│   ├── nginx.conf                  # Nginx reverse proxy configuration & API routing
│   ├── package.json                # Frontend package dependencies & scripts
│   ├── tsconfig.json               # Strict TypeScript compiler options
│   ├── vite.config.ts              # Vite bundling, path aliases, and build settings
│   ├── e2e/                        # Playwright end-to-end browser journeys (desktop & mobile)
│   ├── public/                     # Static assets served at root
│   │   └── assets/                 # High-resolution logos, slides, and campus photography
│   └── src/
│       ├── app/                    # Root App component, global state, layout shell
│       ├── features/               # Feature-driven slices (auth, parking, transit, wallet, ...)
│       └── shared/                 # Reusable UI kit (Buttons, Modals, SaudiPlate, Badges)
├── docs/                           # 📚 Technical Documentation & Visual Assets
│   ├── architecture/               # System architecture and database ERD specifications
│   ├── assets/
│   │   ├── branding/               # Official FBSU logo and university campus banner
│   │   └── screenshots/            # 14 High-resolution live application screenshots
│   ├── decisions/                  # Architecture Decision Records (ADRs 0001 - 0004)
│   ├── discovery/                  # Initial audits, UI inventory, and scope analysis
│   ├── planning/                   # Sprint roadmaps, backlogs, and completed work logs
│   ├── product/                    # Feature catalog, user journeys, and priority matrix
│   ├── quality/                    # Feature acceptance criteria and DoD standards
│   └── tasks/                      # 53 Granular implementation tasks & PDF packages
├── legacy/                         # 🎨 Prototype Showcase & Executive Pitch Deck
│   ├── showcase.html               # 18-Section interactive Figma HTML design system
│   └── presentation.html           # 16:9 Widescreen executive pitch deck
├── docker-compose.yml              # Full-stack multi-container orchestration configuration
├── package.json                    # Root monorepo orchestration scripts
├── vercel.json                     # Vercel deployment configuration & SPA rewrites
└── README.md                       # Master project documentation
```

---

## 12. Getting Started

Follow the instructions below to clone, configure, and launch the complete CampusFlow ecosystem on your local workstation.

```bash
# 1. Clone the repository
git clone https://github.com/Mohamad-shosha/campusflow.git
cd campusflow

# 2. Configure environment variables from template
cp .env.example .env

# 3. Launch full stack via Docker Compose
docker compose up --build -d

# 4. Verify running container health
docker compose ps
```

Once running, access the services:
* **Frontend Application:** [`http://localhost`](http://localhost) (Port 80)
* **Backend REST API:** [`http://localhost:8080/api/v1`](http://localhost:8080/api/v1)
* **Interactive Swagger UI:** [`http://localhost:8080/swagger-ui/index.html`](http://localhost:8080/swagger-ui/index.html)
* **OpenAPI 3.0 JSON Spec:** [`http://localhost:8080/v3/api-docs`](http://localhost:8080/v3/api-docs)
* **Spring Boot Actuator Health:** [`http://localhost:8080/actuator/health`](http://localhost:8080/actuator/health)

---

## 13. Prerequisites

For containerized execution, only **Docker** and **Docker Compose** are required:
* **Docker Desktop:** v24.0+ / Docker Compose v2.20+

For native local development without containers, ensure the following runtimes are installed:
* **Node.js:** v20.12.0 LTS or higher (`node -v`)
* **npm:** v10.0.0 or higher (`npm -v`)
* **Java Development Kit (JDK):** Version 21 LTS (`java -version`)
* **Apache Maven:** v3.9+ (`mvn -version`)
* **PostgreSQL:** v15+ running on port `5432`

---

## 14. Environment Variables

All services are configured through environment variables defined in `.env` (derived from [`.env.example`](.env.example)):

| Variable | Default Value | Description & Purpose |
| :--- | :--- | :--- |
| `POSTGRES_DB` | `fbsu_campus_db` | PostgreSQL database name. |
| `POSTGRES_USER` | `fbsu_admin` | Database administrative username. |
| `POSTGRES_PASSWORD` | `fbsu_secret_password_2026` | Database administrative password. |
| `POSTGRES_PORT` | `5432` | Exposed PostgreSQL host port (can map to `5434` if 5432 is occupied). |
| `SPRING_PROFILES_ACTIVE`| `dev` | Active Spring profile (`dev`, `prod`, `test`). |
| `BACKEND_PORT` | `8080` | Host port mapped to the Spring Boot REST API. |
| `JWT_SECRET` | *64-character hex key* | Cryptographic secret for signing HS512 JWT access tokens. |
| `FRONTEND_PORT` | `80` | Host port mapped to the Nginx frontend reverse proxy. |

---

## 15. Docker Setup

The full system is orchestrated using [`docker-compose.yml`](docker-compose.yml) comprising three health-checked containers connected over the `fbsu-campus-network` bridge:

```bash
# Build and start all three containers in detached mode
docker compose up --build -d

# View real-time color-coded logs across all services
docker compose logs -f

# Inspect container operational health
docker compose ps
```

Expected container states:
```text
NAME            IMAGE                        STATUS                    PORTS
fbsu-postgres   postgres:15-alpine           Up (healthy)              0.0.0.0:5432->5432/tcp
fbsu-backend    campusflow-backend:latest    Up (healthy)              0.0.0.0:8080->8080/tcp
fbsu-frontend   campusflow-frontend:latest   Up (healthy)              0.0.0.0:80->80/tcp
```

To stop and remove all containers while preserving database volume data:
```bash
docker compose down
```

To purge all containers along with the persistent PostgreSQL volume:
```bash
docker compose down -v
```

---

## 16. Local Development Setup

If you prefer developing outside of Docker containers:

### 1. Database Initialization
Start a local PostgreSQL instance and create the database:
```sql
CREATE DATABASE fbsu_campus_db;
CREATE USER fbsu_admin WITH ENCRYPTED PASSWORD 'fbsu_secret_password_2026';
GRANT ALL PRIVILEGES ON DATABASE fbsu_campus_db TO fbsu_admin;
```

### 2. Backend Service (Spring Boot 3)
```bash
cd backend

# Execute Flyway migrations and boot the backend server
./mvnw spring-boot:run
```
*The backend will automatically apply migrations `V1` through `V21` and seed dev demo users.*

### 3. Frontend Client (React 19 + Vite)
```bash
cd frontend

# Install exact dependencies
npm ci

# Launch Vite development server with Hot Module Replacement
npm run dev
```
*The client dev server will start at: `http://localhost:5173/`.*

---

## 17. API Documentation

CampusFlow provides automated, fully interactive OpenAPI 3.0 documentation via **SpringDoc OpenAPI**:

* **Interactive Swagger UI:** [`http://localhost:8080/swagger-ui/index.html`](http://localhost:8080/swagger-ui/index.html)
* **Raw OpenAPI 3.0 JSON Specification:** [`http://localhost:8080/v3/api-docs`](http://localhost:8080/v3/api-docs)

### Primary API Endpoint Slices:

| Domain | Method & Endpoint | Access Role | Description |
| :--- | :--- | :---: | :--- |
| **Identity** | `POST /api/v1/auth/register` | Public | Register student or faculty with optional Saudi vehicle. |
| **Identity** | `POST /api/v1/auth/login` | Public | Authenticate with university ID and issue JWT tokens. |
| **Identity** | `POST /api/v1/auth/refresh` | Public | Rotate refresh token and issue new 15-min access token. |
| **Identity** | `GET /api/v1/auth/me` | Authenticated | Retrieve authenticated user profile, roles, and vehicle. |
| **Parking** | `GET /api/v1/parking/spots` | Public | List all 40 parking bays with real-time occupancy and zone metadata. |
| **Parking** | `POST /api/v1/parking/bookings` | `STUDENT`, `FACULTY` | Reserve a parking bay and receive an encrypted QR pass. |
| **Parking** | `POST /api/v1/parking/gate/scan` | Security / Admin | Ingest ALPR plate scan and return gate open/denied decision. |
| **Parking** | `GET /api/v1/parking/gate/events` | Security / Admin | Query persisted ALPR gate scan history and decisions. |
| **Flex-Share**| `POST /api/v1/parking/flex-share/offer`| Authenticated | Offer reserved bay to pool during break hours for cashback rewards. |
| **Transit** | `GET /api/v1/transit/overview` | Public | Retrieve live electric shuttle fleet, campus routes, and stop ETAs. |
| **Transit** | `POST /api/v1/transit/boarding-passes` | Authenticated | Issue an encrypted QR shuttle boarding pass for a student or staff trip. |
| **Wallet** | `GET /api/v1/wallet/me` | Authenticated | Retrieve current wallet balance and recent double-entry ledger entries. |
| **Tuition** | `GET /api/v1/tuition/invoices` | `STUDENT` | View current semester tuition invoices and payment status. |
| **Tutoring** | `GET /api/v1/tutoring/sessions` | Public / Auth | Browse available honors peer tutoring sessions and ratings. |
| **Tutoring** | `POST /api/v1/tutoring/sessions/{id}/reviews`| `STUDENT` | Submit verified star ratings and reviews for completed sessions. |
| **Office Hours**| `GET /api/v1/office-hours/faculty`| Public / Auth | View faculty office hours profiles and available booking slots. |
| **Rooms** | `GET /api/v1/rooms` | Public / Auth | List 10 smart labs and study pods with live schedule timelines. |
| **Analytics** | `GET /api/v1/analytics/overview` | Public / Auth | Retrieve 7-day gate admittance load, utilization, and revenue KPIs. |
| **Admin** | `GET /api/v1/admin/audit-logs` | `CAMPUS_ADMIN` | Query immutable system audit log with actor and JSON diffs. |

### Pre-Seeded Development Credentials (`dev` profile):

| Role | Persona | University ID | Password |
| :--- | :--- | :--- | :--- |
| **Student** | Eyad Al-Harbi | `20210045` | `FbsuDev2026!` |
| **Student** | Rakan Al-Mutairi | `20220088` | `FbsuDev2026!` |
| **Faculty** | Dr. Raghad Al-Nefaie | `FAC-8821` | `FbsuDev2026!` |
| **Admin** | System Administrator | `ADM-1001` | `FbsuDev2026!` |

---

## 18. Testing

Quality assurance is enforced across all tiers with strict automated gates:

```bash
# 1. Run all Frontend Unit & Component Tests (Vitest)
npm --prefix frontend test

# 2. Run Frontend Strict TypeScript Typecheck
npm --prefix frontend run typecheck

# 3. Run Frontend ESLint
npm --prefix frontend run lint

# 4. Run Backend ArchUnit & Integration Tests (Maven)
cd backend && ./mvnw test

# 5. Run the end-to-end suite (Playwright) on a throwaway stack
npx --prefix frontend playwright install chromium   # first time only
npm --prefix frontend run e2e        # starts docker-compose.e2e.yml (own containers, fresh DB,
                                     # port 8090), runs the suite, then deletes the stack
npm --prefix frontend run e2e -- --keep              # keep the stack up afterwards to debug
npm --prefix frontend run e2e:report                 # open the last HTML report (CI runs)
```

### Testing Capabilities:
* **Frontend Vitest Suite:** 34 test files containing 136 unit and integration tests verifying modal flows, wallet balance calculations, booking wizards, Saudi license plate parsing, and RTL direction toggles.
* **End-to-End Suite (Playwright, `frontend/e2e/`):** real-browser user journeys through nginx, the Spring Boot API and PostgreSQL, each in Arabic/light and English/dark: every page on desktop and a 360px phone (no console errors, no horizontal scroll, no broken values), sign-in/sign-out, wallet top-up and tuition payment with exact amounts, parking booking and full refund, Flex-Share offer, claim and cashback (and the ownership rules), study rooms, tutoring, office hours, shuttle passes, and role rules for students, security officers, faculty and admins. Every test registers its own users, so runs are independent. It never touches the development database: locally it runs on its own disposable stack (`docker-compose.e2e.yml`), and in CI after the Docker smoke test.
* **Accessibility (axe-core, `frontend/e2e/a11y*.spec.ts`):** every page, dialog, form and admin tab is scanned against WCAG 2.1 AA at 1280px, 768px and 360px in both languages and themes; any critical or serious violation fails the build. Keyboard tests check that bay cards and the booking wizard work with Tab/Enter/Space, and that dialogs keep focus inside, close with Escape (only the top one) and return focus to the control that opened them.
* **ArchUnit Architecture Governance:** Compile-time assertions verifying that business modules do not directly access another module's internal repositories or entities without going through public application services.
* **Database Isolation Tests:** Testcontainers PostgreSQL integration tests verifying that concurrent parking and study room reservations cannot produce overlapping temporal ranges.

---

## 19. CI/CD Pipeline

The repository includes a comprehensive, multi-stage **GitHub Actions CI Pipeline** ([`.github/workflows/ci.yml`](.github/workflows/ci.yml)) executing on every pull request and push to `main`:

```mermaid
flowchart LR
    PushEvent["Push / Pull Request"] --> CI_Runner

    subgraph CI_Runner ["GitHub Actions CI Matrix"]
        direction TB
        Job1["1. Frontend CI\n(ESLint + TypeScript + Vitest + Vite Build)"]
        Job2["2. Backend CI\n(Java 21 + ArchUnit + JUnit 5 + Maven Build)"]
        Job3["3. Docker Smoke Test\n(Compose Build + Startup Healthcheck)"]
    end

    Job1 --> MergeCheck{"All Checks\nPassing?"}
    Job2 --> MergeCheck
    Job3 --> MergeCheck
    MergeCheck -->|Yes| VercelDeploy["🚀 Automatic Vercel / GitHub Pages Deploy"]
    MergeCheck -->|No| BlockPR["❌ Merge Blocked"]
```

---

## 20. Git Workflow

To maintain code quality and production stability, the repository follows a strict branch and commit policy:

* **Protected Trunk (`main`):** Direct pushes to `main` are restricted. All changes require an approved Pull Request with all green CI checks.
* **Branch Naming Standard:**
  * Feature Branches: `feature/P<Phase>-<TaskID>-short-title` (e.g., `feature/P6-01-tutoring-api`)
  * Documentation: `docs/<topic>-description` (e.g., `docs/professional-readme-redesign`)
  * Bug Fixes: `fix/<issue>-short-title`
* **Conventional Commits:** Commit messages must follow the Angular / Conventional Commits convention:
  ```text
  feat(parking): implement sub-2s ALPR optical plate verification
  fix(wallet): resolve optimistic locking retry on concurrent escrow deduction
  docs(readme): redesign system architecture and database documentation
  test(rooms): add GiST exclusion constraint collision test
  ```

---

## 21. Security

CampusFlow adheres to modern application security and financial compliance standards:

1. **Cryptographic Storage:** Passwords are hashed using **BCrypt (Cost Factor 12)** with unique salt per user. No plain-text passwords or API secrets are stored in version control.
2. **Stateless JWT Rotation:** 15-minute expiration access tokens paired with single-use rotating refresh tokens stored with SHA-256 digests in PostgreSQL.
3. **Double-Entry Financial Invariants:** Wallet balances are strictly derived from immutable credit/debit ledger entries and protected by a hard database constraint (`CHECK (balance >= 0)`). Overdrafting is physically impossible.
4. **Collision-Free Scheduling:** Room and spot bookings utilize PostgreSQL GiST indexes and `tstzrange` temporal range exclusion locks, preventing race conditions even under high concurrency.
5. **Immutable Audit Logging:** All administrative policy overrides (tariff alterations, spot maintenance, user account bans) write permanent, non-deletable records to `admin_audit_log` with JSONB before/after state diffs.
6. **Regulatory Compliance:** Tax invoicing structures are modeled in compliance with the **Zakat, Tax and Customs Authority (ZATCA)** electronic invoicing standards.

---

## 22. Contribution Guidelines

We welcome institutional contributions and peer review. To contribute:

1. Review the full guidelines in [`CONTRIBUTING.md`](CONTRIBUTING.md).
2. Fork the repository and create a feature branch following the naming policy (`feature/...`).
3. Verify that your code adheres to ESLint, Prettier, and ArchUnit architectural boundary standards.
4. Ensure all unit and integration tests pass cleanly:
   ```bash
   npm --prefix frontend test
   cd backend && ./mvnw test
   ```
5. Submit a descriptive Pull Request referencing the corresponding task ID in [`TASKS.md`](TASKS.md).

---

## 23. Roadmap

Development progress is tracked live in [`docs/planning/SPRINT_ROADMAP.md`](docs/planning/SPRINT_ROADMAP.md) and [`TASKS.md`](TASKS.md):

* [x] **Phase 0: Discovery & Architecture Blueprint** (Requirements audit, data dictionary, PRDs).
* [x] **Phase 1: DevOps & Monorepo Foundation** (Docker Compose, Spring Boot 3 skeleton, React 19 scaffold).
* [x] **Phase 2: Identity & Campus Core** (User schema, RBAC, Saudi vehicle registry, JWT auth).
* [x] **Phase 3: Frontend Foundation & Design System** (Tokens, themes, layout shell, i18n RTL/LTR).
* [x] **Phase 4: Wallet & Tuition Accounting** (Double-entry ledger, invoice settlement, ZATCA tax receipts).
* [x] **Phase 5: Smart Parking & ALPR Gate** (30-spot IoT grid, tariffs, bookings, Flex-Share market, gate engine).
* [x] **Phase 6: Campus Collaborative Services** (70 SAR/hr peer tutoring, faculty office hours, study pods).
* [x] **Phase 7: Administration & Central Governance** (Admin console, spot tariff overrides, immutable audit log).
* [ ] **Phase 8: Production Hardening & Scale** *(In Progress)* (Performance profiling, accessibility WCAG 2.1 AA).
* [ ] **Phase 9: Enterprise Release v1.0** *(Planned)* (High-availability deployment, staging drills, failover runbooks).

---

## 24. Known Limitations

In the interest of full technical transparency, the following areas currently operate under software simulation or are targeted for subsequent releases:

* **Hardware Camera Ingress:** The ALPR optical recognition engine currently processes simulated video streams and test plate triggers. Ingress integration with physical Hikvision/Dahua LPR camera RTSP streams is scheduled for Phase 9 hardware deployment.
* **Physical Ultrasonic Hardware:** The 30 parking spots stream real-time distance and occupancy telemetry through the built-in sensor simulator rather than physical LoRaWAN / MQTT microcontroller gateways.
* **SMS Gateway Integration:** Notifications are currently dispatched in-app and logged via standard telemetry channels; production SMS dispatch via Saudi STC / Mobily SMS gateways is pending institutional telecom binding.
* **ZATCA Phase 2 Cloud Clearance:** Tuition receipts generate compliant cryptographic QR codes and XML data structures; direct cloud API submission to the ZATCA Fatoora portal requires live production cryptographic stamp certificates (CSID).

---

## 25. License

CampusFlow is an institutional software property developed for **Fahad Bin Sultan University (FBSU)**.

* **License:** Proprietary Institutional License.
* **Terms:** All rights reserved. Unauthorized reproduction, distribution, or commercial exploitation without prior written consent from Fahad Bin Sultan University is strictly prohibited.

---

## 26. Contact and Support

For architecture reviews, academic partnerships, or institutional deployment inquiries:

* **Institution:** Fahad Bin Sultan University (FBSU) — College of Computing
* **Location:** King Abdullah Road, Tabuk 71454, Kingdom of Saudi Arabia
* **Technical Lead / Author:** Mohamed Shosha ([@Mohamad-shosha](https://github.com/Mohamad-shosha))
* **Email Support:** `contact@fbsu.edu.sa` / `moshosha267@gmail.com`
* **Official Website:** [https://www.fbsu.edu.sa](https://www.fbsu.edu.sa)

---

<p align="center">
  <strong>© 2026 Fahad Bin Sultan University (FBSU). All Rights Reserved.</strong><br>
  <em>Designed and engineered with pride for the digital future of higher education in the Kingdom of Saudi Arabia.</em>
</p>
