# loKr
 
**An offline-first, privacy-focused password manager.**
 
---
 
## 1. Project Name & Overview
 
**Project Name:** loKr
 
**Overview:**
loKr is an offline-first password manager designed to securely store, retrieve, and manage user credentials entirely on the user's local device. Unlike mainstream password managers, loKr has **no cloud synchronization, no internet dependency, and no external servers**. All credential data is encrypted and stored locally, giving users complete ownership and control over their sensitive information.
 
The name *loKr* reflects the core idea of the product: a **lo**cked vau**lt**/lo**ck**er that stays under the user's own **k**eys — nothing leaves the device, nothing is trusted to a third party.
 
loKr is being built as a software engineering project, with the target platform currently under evaluation between:
-  A full-stack local web application (React + TypeScript, Node.js + Express, SQLite/PostgreSQL, Docker) running entirely on `localhost`.

---
 
## 2. Problem It Solves
 
Most popular password managers rely on cloud storage and third-party servers to sync credentials across devices. While convenient, this introduces several risks and pain points:
 
- **Privacy exposure:** User credentials are stored on servers the user does not control, creating a target for data breaches.
- **Trust dependency:** Users must trust a third-party provider's infrastructure, encryption practices, and business continuity.
- **Internet dependency:** Cloud-based managers often require an active internet connection to unlock or sync the vault.
- **Data ownership concerns:** Users don't always have full, transparent control over how and where their data is stored.
- **Subscription lock-in:** Many providers gate core features behind recurring subscriptions.
loKr solves this by removing the cloud entirely. Credentials are encrypted and stored **only** on the user's own device, eliminating server-side breach risk, removing internet dependency, and giving users full, permanent ownership of their data.
 
---
 
## 3. Target Users (Personas)
 
**Persona 1: The Privacy-Conscious Individual**
- Wants full control over personal data and distrusts cloud-based storage of sensitive information.
- Manages a moderate number of accounts (20–100 credentials) and values simplicity over multi-device sync.
**Persona 2: The Security-Aware Professional**
- A developer, IT professional, or student who understands encryption and wants a tool that reflects strong security practices (AES-256, Argon2/bcrypt).
- May want to inspect, audit, or extend the codebase since it is offline and self-contained.
**Persona 3: The Offline/Air-Gapped User**
- Works in environments with limited or restricted internet access (e.g., secure facilities, travel, personal offline machines).
- Needs a reliable local vault that works with zero network dependency.
**Persona 4: The Minimalist User**
- Prefers lightweight, single-purpose tools over feature-heavy suites.
- Wants a straightforward way to generate, store, and retrieve strong passwords without unnecessary complexity.
---
 
## 4. Vision Statement
 
> To give individuals complete ownership and control over their credential data through a secure, lightweight, and fully offline password vault — free from cloud dependency, third-party servers, and external trust requirements.
 
loKr aims to be the go-to solution for users who value privacy and self-reliance over convenience-driven cloud sync, proving that strong security and a clean user experience are not mutually exclusive with staying entirely offline.
 
---
 
## 5. Key Features / Goals
 
### Authentication
- Master Password setup
- Login / Logout
- Auto-lock after inactivity
- Change Master Password
### Vault Management
- Add, edit, delete, and view credentials
- Search credentials
- Mark credentials as favorites
- Unsaved changes detection to prevent accidental data loss
### Credential Information
Each stored item includes:
- Website/App Name
- Website URL
- Username
- Email
- Password
- Category
- Notes
- Created Date
- Last Modified Date
### Security
- Local encryption (AES-256 planned)
- Master password hashing (Argon2/bcrypt)
- **Cryptographic Health & Vulnerability Audit**: Real-time engine that detects weak, reused, or missing 2FA credentials.
- Show/Hide password toggle
- Copy password to clipboard
- Auto-lock on inactivity
- Optional clipboard auto-clear
- Secure deletion (planned for a future version)
### Password Generator
- Adjustable password length
- Toggle uppercase, lowercase, numbers, symbols
- Real-time password strength indicator
### Organization
- Vault Partitions (e.g., Personal, Work)
- Categories
- Search
- Filters
- Favorites
### Backup & Restore
- Export encrypted vault
- Import encrypted vault
### Settings
- Dark mode
- Auto-lock timer configuration
- Clipboard timeout configuration
- Change master password
- Entropy Telemetry display toggle
- Zero Telemetry enforcement toggle
- Sound Feedback configuration
### Explicitly Excluded (Current Version)
To keep the initial scope focused and fully offline, the following are **out of scope** for this version:
- Cloud synchronization
- Browser extensions
- Mobile application
- Team/password sharing
- Online accounts
- OTP/email-based authentication
- External APIs
---
 
## 6. Success Metrics
 
- **Security correctness:** All stored credentials are encrypted at rest (AES-256) and the master password is never stored in plaintext (hashed via Argon2/bcrypt).
- **Zero network calls:** The application makes no external network requests during normal operation, verifiable via network monitoring.
- **Core functionality coverage:** Users can successfully create a vault, add/edit/delete/search credentials, and generate strong passwords without errors.
- **Auto-lock reliability:** Vault locks automatically after a configurable inactivity period, 100% of the time in testing.
- **Backup integrity:** Exported vaults can be re-imported without data loss or corruption.
- **Usability:** A new user can set up a master password and add their first credential within a short, guided first-use flow.
- **Academic deliverables:** All assignment artifacts (Vision Document, 25 GitHub User Stories, MoSCoW Prioritization, 6 Figma Wireframes, Draw.io Architecture Diagram, Docker setup, README, setup screenshots) are complete and demonstrable.
---
 
## 7. Assumptions & Constraints
 
### Assumptions
- Users operate on a single device and do not require multi-device synchronization for this version.
- Users are responsible for remembering their master password; there is no password recovery mechanism (by design, since there is no server).
- The target environment has Node.js/Docker (Option 3) or an Electron-compatible OS (Option 5) available for running the application.
### Constraints
- **No cloud/server dependency:** All features must function without internet access.
- **No external APIs:** The application cannot rely on third-party services for core functionality.
- **Platform decision pending:** Final architecture (local web app via Option 3 vs. Electron desktop app via Option 5) is still under evaluation. Option 3 is currently recommended for meeting course/assignment requirements; Option 5 is considered the preferred long-term product architecture.
- **Data recovery limitation:** Since there is no server-side backup, losing the master password or local vault file without an exported backup results in permanent data loss.
- **Scope limitation:** Features such as cloud sync, mobile apps, browser extensions, and credential sharing are explicitly out of scope for this version.
- **Timeline:** Development must accommodate the full set of assignment deliverables (Vision Document, user stories, wireframes, architecture diagram, GitHub repo with branching strategy, Docker setup, documentation, and demo screenshots).
---

## 8. flow:
Branching Strategy — follows GitHub Flow:

main is always deployable
Work happens on a short-lived feature branch (feature/<description>)
Commit often with clear messages
Open a PR into main early for review
Merge once reviewed + CI passes, then delete the branch
main deploys continuously — no separate develop/release branches

Example branches: main (stable) and feature/vault-dashboard (the one we actually created together)
 
 ## 9. Quick Start – Local Development

To run the loKr application locally, follow these steps:

1. **Install Docker Desktop:**
   - Download and install [Docker Desktop](https://www.docker.com/products/docker-desktop) for your operating system.
   - Ensure Docker Desktop is running on your machine.

2. **Clone the Repository:**
   ```bash
   git clone https://github.com/dakshesh-sethi/Offline-first-Password-Manager.git
   cd Offline-first-Password-Manager
   ```

3. **Start the Application:**
   Run the following command in the root of the project to build and start the client and server containers:
   ```bash
   docker compose up
   ```
   *(Alternatively, use `docker compose up -d` to run in detached mode).*

4. **Access the Application:**
   - **Client Web UI:** `http://localhost:5173`
   - **Server API:** `http://localhost:4000`

*(Note: Add your screenshots of the running containers in Docker Desktop and the running app in your browser here as proof)*

---

## 10. Local Development Tools

The following tools are used to build and run this project locally:

- **Docker & Docker Compose:** Used to containerize the client and server applications. This ensures a consistent development environment across different machines without needing to manually install Node.js or other dependencies on the host OS.
- **Node.js (within Docker containers):** Powers the React-based client and Express server environments.
- **Git:** Version control and source code management.

*This document is a living reference and will be updated as architecture and feature decisions are finalized.*

---

## 11. Software Design

**Architecture & Design Principles**
loKr is built upon a **Layered Client-Server Architecture** (3-Tier) to ensure strict Separation of Concerns. By completely decoupling the React presentation layer from the Node.js/Express application layer and the PostgreSQL database, we eliminate the risk of the UI directly interacting with sensitive data storage. This modularity ensures high maintainability, allowing backend cryptography logic and frontend UI to evolve independently without breaking each other. Furthermore, the system strictly adheres to the Single Responsibility Principle, with dedicated modules for routing, session management, and cryptographic primitives.

**Zero-Knowledge Cryptographic Model**
At the core of loKr's design is a highly secure DEK/KEK (Data Encryption Key / Key Encryption Key) architecture. The system guarantees absolute data sovereignty by ensuring that the user's master password is never stored on the server—only a one-way Argon2 hash is kept. The master password derives a KEK, which then decrypts a randomly generated DEK used to encrypt the actual vault records via AES-256-GCM. This defense-in-depth approach ensures that even if the physical local database is entirely compromised or stolen, user secrets remain mathematically impossible to read.

**UI/UX Design Strategy**
The user interface was built utilizing a **Component-Driven** approach. We moved away from complex aesthetics to a refined, dark-mode-first "Blue/Dark" theme. This drastically reduces cognitive load by utilizing familiar, premium design patterns and gamifies security auditing through automated health scores, empowering users with immediate, highly legible feedback.

### Architecture Diagram
- [View Architecture Diagram on Draw.io](https://app.diagrams.net/#G1IXhqwVNjdmnPdLvEtxfK3i7LVGD8m6Ly#%7B%22pageId%22%3A%22wLcSVWpx3zim8gF3E0U7%22%7D)

### UI Wireframes
- [View UI Wireframes on Figma](https://www.figma.com/design/uAft6Om37ttZa3RiqDMTqV/Untitled?node-id=0-1&p=f&t=7rjtPAa7fLsomL4U-0)