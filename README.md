<div align="center">

# 🌐 CampusSphere

### Enterprise-Grade Higher Education ERP & Campus Operating System

[![React 18](https://img.shields.io/badge/React-18.2.0-61DAFB?style=for-the-badge&logo=react&logoColor=black)](https://reactjs.org/)
[![Vite](https://img.shields.io/badge/Vite-5.1.6-646CFF?style=for-the-badge&logo=vite&logoColor=white)](https://vitejs.dev/)
[![Node.js](https://img.shields.io/badge/Node.js-18+-339933?style=for-the-badge&logo=node.js&logoColor=white)](https://nodejs.org/)
[![Express](https://img.shields.io/badge/Express-4.19.2-000000?style=for-the-badge&logo=express&logoColor=white)](https://expressjs.com/)
[![MongoDB](https://img.shields.io/badge/MongoDB-8.2.1-47A248?style=for-the-badge&logo=mongodb&logoColor=white)](https://www.mongodb.com/)
[![Material UI](https://img.shields.io/badge/Material--UI-v5-007FFF?style=for-the-badge&logo=mui&logoColor=white)](https://mui.com/)
[![TanStack Query](https://img.shields.io/badge/React_Query-v5-FF4154?style=for-the-badge&logo=react-query&logoColor=white)](https://tanstack.com/query)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg?style=for-the-badge)](https://opensource.org/licenses/MIT)

<p align="center">
  <strong>A unified, mission-critical digital ecosystem engineered for engineering universities and higher education institutions.</strong><br>
  Harmonizes students, faculty, department chairs, and executive administration with real-time academic workflows, automated fee clearance, examination desks, and luxury modern interfaces.
</p>

[Explore Features](#-features-at-a-glance) • [Architecture](#-system-architecture) • [Design System](#-luxury-design-system--aesthetics) • [Quickstart Guide](#-quickstart-guide) • [Security](#-enterprise-security--auditability)

---

</div>

## 📑 Table of Contents

- [✨ Features at a Glance](#-features-at-a-glance)
- [🏛️ Role-Based Operating Matrix](#️-role-based-operating-matrix)
- [🎨 Luxury Design System & Aesthetics](#-luxury-design-system--aesthetics)
- [🏗️ System Architecture](#️-system-architecture)
- [🛠️ Tech Stack & Technologies](#️-tech-stack--technologies)
- [🚀 Quickstart Guide](#-quickstart-guide)
  - [Prerequisites](#prerequisites)
  - [Installation & Setup](#installation--setup)
  - [Environment Configuration](#environment-configuration)
  - [Database Seeding](#database-seeding)
  - [Running the Application](#running-the-application)
- [📂 Project Directory Structure](#-project-directory-structure)
- [🔒 Enterprise Security & Auditability](#-enterprise-security--auditability)
- [🧪 Testing & Quality Engineering](#-testing--quality-engineering)
- [📄 License & Credits](#-license--credits)

---

## ✨ Features at a Glance

<table>
  <tr>
    <td width="50%">
      <h3>🎓 Academic & Student Lifecycle</h3>
      <ul>
        <li><strong>Session Rollover Engine</strong>: Seamless Odd/Even term transitions with student promotion workflows.</li>
        <li><strong>Historical Archival View</strong>: Read-only access to browse past cleared semesters without data pollution.</li>
        <li><strong>Automated PDF Generation</strong>: Instant cryptographic Hall Tickets, ID Cards, and Degree/Bonafide Certificates via PDFKit.</li>
        <li><strong>Examination Desk</strong>: Marks entry, grading thresholds, and institutional GPA/CGPA computation.</li>
      </ul>
    </td>
    <td width="50%">
      <h3>💼 Campus Operations & Finance</h3>
      <ul>
        <li><strong>Fee Clearance Hub</strong>: Real-time fee tracking, ledger adjustments, receipts, and clearance barriers.</li>
        <li><strong>Faculty Allocation & Timetable</strong>: Departmental subject assignments, shift hours, and vacancy tracking.</li>
        <li><strong>Campus Notice Board</strong>: Broadcast announcements with urgent priority flags and category tagging.</li>
        <li><strong>Placement Portal</strong>: Drive management, student eligibility shortlisting, and placement statistics.</li>
      </ul>
    </td>
  </tr>
  <tr>
    <td width="50%">
      <h3>⚡ Command & Productivity</h3>
      <ul>
        <li><strong>Command Palette (<code>Ctrl + K</code>)</strong>: Global instant search across pages, actions, and entities.</li>
        <li><strong>Real-Time Data Sync</strong>: TanStack Query v5 with optimistic updates and cache invalidation.</li>
        <li><strong>Notification Center</strong>: Persistent notification bell with interactive dropdown panel.</li>
        <li><strong>Mobile First Navigation</strong>: Responsive collapsible drawer with quick-action app bar.</li>
      </ul>
    </td>
    <td width="50%">
      <h3>🛡️ Security & Auditing</h3>
      <ul>
        <li><strong>Role-Based Access Control (RBAC)</strong>: Multi-tier authorization guards (Super Admin, Admin, HOD, Faculty, Student).</li>
        <li><strong>Immutable Audit Log Stream</strong>: Real-time tracing of all critical administrative actions with before/after state diffs.</li>
        <li><strong>Defense-in-Depth</strong>: HTTP-only cookies, JWT verification, rate limiting, and MongoDB sanitization.</li>
        <li><strong>Strict Schema Validation</strong>: Dual-layer validation with Zod schemas across client and server.</li>
      </ul>
    </td>
  </tr>
</table>

---

## 🏛️ Role-Based Operating Matrix

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                             CAMPUSSPHERE ROLES                              │
├──────────────┬──────────────┬──────────────┬──────────────┬─────────────────┤
│ SUPER ADMIN  │    ADMIN     │     HOD      │   FACULTY    │     STUDENT     │
├──────────────┼──────────────┼──────────────┼──────────────┼─────────────────┤
│ • College    │ • User       │ • Subject    │ • Daily      │ • Profile &     │
│   Profile    │   Roster     │   Allocation │   Attendance │   Credentials   │
│ • System     │ • Fee        │ • Department │ • Assignment │ • Hall Ticket   │
│   Settings   │   Clearance  │   Faculty    │   Grading    │ • Marks & CGPA  │
│ • Database   │ • Academic   │ • Vacant     │ • Marks      │ • Fee Receipts  │
│   Rollover   │   Calendar   │   Subjects   │   Submission │ • Placement     │
│ • Global     │ • Audit Log  │ • Results    │ • Study      │   Drives        │
│   Audit Logs │   Monitoring │   Desk       │   Resources  │ • Grievance Hub │
└──────────────┴──────────────┴──────────────┴──────────────┴─────────────────┘
```

---

## 🎨 Luxury Design System & Aesthetics

CampusSphere sets a benchmark in educational software with high-aesthetic visual engineering:

### 1. 🌌 The 3D Orbital Gyroscope Loader (`CampusLoader.jsx`)
Full-page transitional loader featuring 3 concentric counter-spinning orbital rings, volumetric glow, and dynamic status tickers. Engineered for zero page jitter during initial hydration.

### 2. 🔮 The Quantum Constellation Matrix (`CampusSpinner.jsx`)
Signature micro-loader representing the interconnected triad of CampusSphere:
- 🎓 **Student Node** (*Neon Cyan*)
- 👨‍🏫 **Faculty Node** (*Celestial Indigo*)
- 🛡️ **Admin Node** (*Royal Amethyst*)
Orbiting around an energetic pearl knowledge core with dynamic laser dash filaments.

### 3. 🎨 Appearance Studio (`AppearanceStudio.jsx`)
Slide-out customizer drawer with a real-time UI sandbox:
- **Display Modes**: Adaptive Light & High-Contrast Dark Theme
- **5 Curated Color Presets**:
  - 🌌 **Celestial Indigo** (`#6366f1`) — *Default Executive*
  - 🌿 **Sovereign Emerald** (`#10b981`) — *Balanced & Fresh*
  - 🍷 **Crimson Velvet** (`#e11d48`) — *Prestige & Authority*
  - ☀️ **Imperial Amber** (`#f59e0b`) — *Warm & Energetic*
  - 🔮 **Royal Violet** (`#8b5cf6`) — *Visionary & Bold*

### 4. 🪟 3D Glassmorphism & Aurora Physics
- **Glass Stat Cards** (`GlassStatCard.jsx`): Multi-layered backdrop blurs (`backdrop-filter: blur(16px)`), luminous corner halo gradients, and spring hover lifts.
- **Aurora Command Banner** (`CampusCommandBanner.jsx`): Drifting mesh gradients, real-time institutional clock, gateway 99.9% uptime beacon, and role-aware launchpad.

---

## 🏗️ System Architecture

```mermaid
graph TD
    subgraph Client ["Client Layer (React 18 + Vite)"]
        UI[MUI v5 Design System]
        Store[TanStack React Query v5]
        Router[React Router DOM v6]
        Theme[ThemeContext + Appearance Studio]
    end

    subgraph Gateway ["Network & Security Layer"]
        CORS[CORS Policy]
        RateLimit[Express Rate Limit]
        Helmet[Helmet Security Headers]
        Sanitize[Mongo Sanitize]
    end

    subgraph Server ["Server Layer (Express.js)"]
        AuthMid[JWT & Cookie Auth Guard]
        RBAC[Role-Based Authorization]
        API[RESTful API Controllers]
        ZodV[Zod Input Validation]
        PDF[PDFKit Document Engine]
        Logger[Winston Logger Stream]
    end

    subgraph Database ["Data & Persistence Layer (MongoDB)"]
        Users[(Users & Credentials)]
        Academics[(Sessions, Courses, Subjects)]
        Records[(Attendance & Marks)]
        Finance[(Fees & Transactions)]
        Audit[(Immutable Audit Logs)]
    end

    UI --> Store
    Store --> Router
    Router --> Gateway
    Gateway --> AuthMid
    AuthMid --> RBAC
    RBAC --> ZodV
    ZodV --> API
    API --> PDF
    API --> Logger
    API --> Database
```

---

## 🛠️ Tech Stack & Technologies

### Frontend
- **Framework**: [React 18.2](https://reactjs.org/) with [Vite 5.1](https://vitejs.dev/)
- **Component System**: [Material UI (MUI v5)](https://mui.com/) & Emotion Styled Components
- **State & Server Sync**: [TanStack React Query v5](https://tanstack.com/query)
- **Forms & Validation**: [React Hook Form](https://react-hook-form.com/) with [Zod](https://zod.dev/)
- **Data Visualization**: [Recharts](https://recharts.org/)
- **Testing**: [Vitest](https://vitest.dev/) & [React Testing Library](https://testing-library.com/)

### Backend
- **Runtime**: [Node.js](https://nodejs.org/) (ES Modules & CommonJS)
- **Server Framework**: [Express.js 4.19](https://expressjs.com/)
- **Database**: [MongoDB](https://www.mongodb.com/) via [Mongoose ODM 8.2](https://mongoosejs.com/)
- **Authentication**: JSON Web Tokens (`jsonwebtoken`), `bcryptjs`, and secure `HttpOnly` cookies
- **Document Generation**: [PDFKit](https://pdfkit.org/) for automated cryptographic PDF issuance
- **Documentation**: [Swagger / OpenAPI](https://swagger.io/) with Swagger UI Express
- **Testing**: [Jest](https://jestjs.io/) & [Supertest](https://github.com/ladjs/supertest)

---

## 🚀 Quickstart Guide

### Prerequisites
- **Node.js**: v18.0.0 or higher
- **npm**: v9.0.0 or higher
- **MongoDB**: Local MongoDB instance (`mongodb://localhost:27017`) or MongoDB Atlas URI

---

### Installation & Setup

1. **Clone the repository**:
   ```bash
   git clone https://github.com/Khush155/Campus-Sphere.git
   cd Campus-Sphere
   ```

2. **Install all dependencies (Root, Client & Server)**:
   ```bash
   npm run install:all
   ```

---

### Environment Configuration

Create a `.env` file in the `server/` directory:

```env
# server/.env
NODE_ENV=development
PORT=5000
MONGODB_URI=mongodb://localhost:27017/campussphere
JWT_SECRET=your_super_secret_jwt_key_at_least_32_characters_long
CLIENT_URL=http://localhost:5173
```

Create a `.env` file in the `client/` directory:

```env
# client/.env
VITE_API_URL=http://localhost:5000/api/v1
```

---

### Database Seeding

Populate the database with sample departments, courses, faculty, students, and demo credentials:

```bash
cd server
npm run seed
```

> **Default Seed Credentials**:
> - **Admin**: `admin@college.edu` / `Admin@123`
> - **Faculty**: `faculty@college.edu` / `Faculty@123`
> - **Student**: `student@college.edu` / `Student@123`

---

### Running the Application

From the project root directory, launch both backend and frontend concurrently:

```bash
npm run dev
```

- 🖥️ **Client Application**: [http://localhost:5173](http://localhost:5173)
- ⚙️ **API Gateway**: [http://localhost:5000](http://localhost:5000)
- 📚 **Swagger API Docs**: [http://localhost:5000/api/docs](http://localhost:5000/api/docs)

---

## 📂 Project Directory Structure

```
Campus-Sphere/
├── client/                          # React + Vite Frontend
│   ├── src/
│   │   ├── components/common/       # Luxury UI Components (CampusLoader, CampusSpinner, etc.)
│   │   ├── contexts/                # AuthContext, ThemeContext, StudentSessionContext
│   │   ├── layouts/                 # AppLayout (Responsive Shell & Drawer)
│   │   ├── pages/                   # Admin, HOD, Faculty, Student, Auth, Home
│   │   ├── queries/                 # TanStack Query hooks
│   │   ├── services/                # Axios HTTP client endpoints
│   │   └── theme/                   # Custom Theme Engine & Global MUI Overrides
│   └── tests/                       # Vitest component & integration suites
├── server/                          # Express.js + Node.js Backend
│   ├── src/
│   │   ├── config/                  # DB connection, Swagger configuration
│   │   ├── controllers/             # Request handlers for all domain modules
│   │   ├── middleware/              # Auth, RBAC, error handlers, rate limiters
│   │   ├── models/                  # Mongoose domain schemas
│   │   ├── routes/                  # Express route routers
│   │   ├── services/                # PDF generation, seed scripts, audit logger
│   │   └── utils/                   # Zod schemas, helper functions
│   └── tests/                       # Jest & Supertest integration test suite
├── .husky/                          # Git pre-commit linting hooks
├── package.json                     # Monorepo management scripts
└── README.md                        # Master Project Documentation
```

---

## 🔒 Enterprise Security & Auditability

CampusSphere is architected around enterprise safety guarantees:

- **Immutable Audit Logging**: Every administrative action (role changes, HOD shifts, session rollovers, deactivations) generates an immutable timestamped log capturing the actor, IP, action, and JSON diffs of previous vs. updated attributes.
- **Session Protection**: JWTs are transmitted exclusively via secure `HttpOnly` and `SameSite` cookies, neutralizing XSS credential theft.
- **Injection Sanitization**: Incoming requests are scrubbed with `express-mongo-sanitize` to stop NoSQL operator injections.
- **Hardened HTTP Headers**: Comprehensive `helmet` configurations enforcing strict Content Security Policies (CSP) and frameguards.

---

## 🧪 Testing & Quality Engineering

Both client and server include comprehensive test suites and automated git pre-commit checks:

```bash
# Run all client unit & component tests
npm run test:client

# Run all backend API & database tests
npm run test:server

# Run global test suites across the monorepo
npm test

# Run ESLint validation (0 warnings allowed)
npm run lint
```

- **Client Tests**: [Vitest](https://vitest.dev/) with JSDOM and `@testing-library/react`
- **Server Tests**: [Jest](https://jestjs.io/) with `mongodb-memory-server` and `supertest`
- **Git Hooks**: Pre-commit hooks managed by [Husky](https://typicode.github.io/husky/) and [lint-staged](https://github.com/okonet/lint-staged)

---

## 📄 License & Credits

Distributed under the **MIT License**. See `LICENSE` for more information.

Developed with ❤️ by the **CampusSphere Engineering Team**.
For questions, contributions, or enterprise support, open an issue on the repository.

<div align="center">
  <sub>CampusSphere · Unified Educational Intelligence</sub>
</div>
