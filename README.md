# OPD (Outpatient Department) Mini-Module

A production-quality Outpatient Department mini-module built with **Spring Boot 3** (Java 17) and **Angular 17** (Standalone components, Angular Material, Reactive Forms, Chart.js).

---

## 🚀 Quick Start Guide

### 1. Prerequisites
- **Java 17+** & **Maven 3.8+**
- **Node.js 18+** & **npm 9+**
- **MySQL 8.0+**

### 2. Database Setup
Create the MySQL database (or let Spring Boot create it automatically):
```sql
CREATE DATABASE IF NOT EXISTS opd_db;
```
Verify or update MySQL credentials in `backend/src/main/resources/application.yml`:
```yaml
spring:
  datasource:
    url: jdbc:mysql://localhost:3306/opd_db?createDatabaseIfNotExist=true&useSSL=false
    username: root
    password: password
```

---

## ⚙️ Running the Backend

```bash
cd backend
mvn clean spring-boot:run
```
- Server starts at: `http://localhost:8080`
- On startup, `DataSeeder` automatically initializes:
  - 4 Users with BCrypt encrypted passwords
  - 5 Sample Patients
  - 3 Today's Appointments

### Testing the Backend:
```bash
# Test health / login endpoint
curl -X POST http://localhost:8080/api/auth/login \
  -H "Content-Type: application/json" \
  -d "{\"username\": \"admin\", \"password\": \"admin123\"}"
```

---

## 💻 Running the Frontend

```bash
cd frontend
npm install
npm start
```
- Client runs at: `http://localhost:4200`
- Opens the responsive Material UI application.

### Testing the Frontend:
1. Open `http://localhost:4200` in the browser.
2. Sign in using any default role credential.
3. Test the reactive forms, debounced search, appointment booking, and consultation flow.

---

## 🔑 Default Credentials

| Role | Username | Password | Permitted Actions |
|---|---|---|---|
| **ADMIN** | `admin` | `admin123` | Patient management, Booking, Doctor list, Reports & Analytics |
| **RECEPTIONIST** | `reception` | `reception123` | Register patients, Search directory, Book & Cancel appointments |
| **DOCTOR** | `dr.sharma` | `doctor123` | View appointment queue, Save consultation drafts, Complete & Lock consultations |
| **DOCTOR** | `dr.verma` | `doctor123` | Specialized Cardiologist consultations |

---

## 📖 Architecture & Workflow Explanation ("How It Works")

### 1. Business Lifecycle Flow
```
[Patient Arrival] ──▶ 1. Receptionist Registers Patient
                          │
                          ▼
                      2. Receptionist Books Appointment (selects doctor + datetime)
                          │
                          ▼
[Doctor's Desk]  ──▶ 3. Doctor Opens Today's Queue & Starts Consultation
                          │
                          ▼
                      4. Doctor Records Vitals (BP, Temp) + Notes (Draft or Final)
                          │
                          ▼
                      5. "Complete Consultation" ──▶ Appointment marked COMPLETED (Read-Only)
                          │
                          ▼
[Admin Dashboard] ─▶ 6. Real-Time Analytics (KPI cards, Doctor workloads, Demographics)
```

### 2. How a Request Travels (Angular ──▶ Database)
1. **User Action (Angular UI)**: A user submits a reactive form (e.g., patient registration). Form validators check client-side constraints.
2. **HTTP Interceptor (`authInterceptor`)**: Intercepts the request and injects `Authorization: Bearer <JWT>` header from localStorage.
3. **CORS & Spring Security (`SecurityConfig`)**: Validates origin (`http://localhost:4200`), extracts JWT in `JwtAuthFilter`, checks user roles (`hasRole('RECEPTIONIST')`), and authenticates context.
4. **Controller Layer (`PatientController`)**: Receives validated DTO (`@Valid @RequestBody PatientDTO`). If invalid, `@RestControllerAdvice` intercepts and returns standardized `{ status: 400, message, fieldErrors }`.
5. **Service Layer (`PatientService`)**: Executes transactional business rules (e.g., duplicate 10-digit phone number check). Throws `ResourceConflictException` (409) or bad request exceptions if violated.
6. **Repository Layer (`PatientRepository`)**: Interacts with MySQL through Spring Data JPA / Hibernate using optimized JPQL queries.
7. **Database Persistence**: MySQL commits the record, and the generated entity is mapped to a response DTO before returning cleanly to Angular.

---

## 📸 Screenshots

> Screenshots will be added after the browser quota resets. Run the app locally at `http://localhost:4200` to see the UI in action.

| Login | Dashboard / Reports |
|---|---|
| ![Login](docs/screenshots/login.png) | ![Dashboard](docs/screenshots/dashboard.png) |
| *Clinical portal login with quick-fill demo credentials* | *Executive KPI cards and analytics charts* |

| Patient Directory | Appointment Booking |
|---|---|
| ![Patients](docs/screenshots/patients.png) | ![Booking](docs/screenshots/booking.png) |
| *Searchable patient registry with quick-view drawer* | *Appointment scheduling with doctor and time slot selection* |

| Today's Appointments | Live Queue Board |
|---|---|
| ![Appointments](docs/screenshots/appointments-list.png) | ![Queue](docs/screenshots/queue.png) |
| *Color-coded status chips: Booked, Completed, Cancelled* | *Real-time token queue per doctor, auto-refreshes every 15s* |

| Clinical Consultation | Executive Reports |
|---|---|
| ![Consultation](docs/screenshots/consultation.png) | ![Reports](docs/screenshots/reports.png) |
| *Vitals with smart clinical badges and 30s autosave draft* | *Doctor workload distribution and gender demographics charts* |

| Dark Mode | Mobile Responsive |
|---|---|
| ![Dark Mode](docs/screenshots/dark-mode.png) | ![Mobile](docs/screenshots/mobile.png) |
| *Full dark theme with one-click toggle, remembered in localStorage* | *Responsive layout at 390×844 (iPhone 14 Pro)* |
