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
-**Recovery Mechanism:** Many password managers don't provide appropriate recovery mechanism as during recovery many of them either try to use email id to recover or use a third party server causing a sense of uneasiness among the customers regarding this.
 
---
 
## 3. Target Users (Personas)
 
**Persona 1: The Privacy-Conscious Individual**
- Wants full control over personal data and distrusts cloud-based storage of sensitive information.
- Manages a moderate number of accounts (20–100 credentials) and values simplicity over multi-device sync.
**Persona 2: The Security-Aware Professional**
- A developer, IT professional, or student who understands modern cryptography and wants a tool that reflects next-generation security standards (Argon2id, BLAKE3, ASCON-128a AEAD).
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
### Security & Cryptography
- **Vault Authenticated Encryption:** ASCON-128a (NIST SP 800-232 AEAD standard) for high-performance, lightweight encryption with tamper resistance.
- **Master Password KDF:** Memory-hard Argon2id key derivation (256 MiB RAM, 4 passes, 2 parallelism lanes) deriving a 32-byte root key ($K_{master}$).
- **Domain-Separated Subkey Derivation:** BLAKE3 keyed mode with distinct context strings (`lokr:kek:v1`, `lokr:auth:v1`, `lokr:mac:v1`) enforcing strict cryptographic isolation.
- **Zero-Knowledge Authentication:** Server stores only a 16-byte authentication verifier ($K_{auth}$); master passwords and $K_{master}$ are never stored or logged.
- **Emergency Vault Recovery:** Asmuth-Bloom Threshold Secret Sharing ($k$-of-$n$ scheme using the Chinese Remainder Theorem) with keyed BLAKE3 MAC verification over exported bundles.
- **Cryptographic Health & Vulnerability Audit:** Real-time engine that detects weak, reused, or missing 2FA credentials.
- Show/Hide password toggle
- Copy password to clipboard
- Auto-lock on inactivity
- Optional clipboard auto-clear
- Secure deletion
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
- Split & reconstruct emergency recovery shares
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
 
- **Security correctness:** All stored credentials and DEKs are encrypted at rest using ASCON-128a (NIST SP 800-232 AEAD). The master password derives $K_{master}$ via memory-hard Argon2id (256 MiB, 4 passes) and is never persisted to disk.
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
- Users are responsible for safeguarding their master password and/or emergency Asmuth-Bloom recovery shares.
- The target environment has Node.js and Docker Desktop available for running the containerized application.
### Constraints
- **No cloud/server dependency:** All features must function without internet access.
- **No external APIs:** The application cannot rely on third-party services for core functionality.
- **Platform architecture:** Full-stack local web application orchestrating React (frontend), Express (backend), and PostgreSQL (database) in isolated Docker containers.
- **Data recovery limitation:** Recovery requires either the master password or a threshold subset ($k$-of-$n$) of the distributed Asmuth-Bloom recovery shares.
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

1. **Install and Run Docker Desktop:**
   - Download and install [Docker Desktop](https://www.docker.com/products/docker-desktop) for Windows/macOS/Linux.
   - Ensure Docker Desktop is active and running.

2. **Environment Configuration:**
   Copy the example environment file to `.env`:
   ```bash
   cp .env.docker.example .env
   # Or in PowerShell:
   Copy-Item .env.docker.example .env
   ```

3. **Build & Start Container Services:**
   Run the following command in the project root:
   ```bash
   docker compose up --build
   ```
   *(Add `-d` to run in detached background mode).*

4. **Access the Application:**
   - **Client Web UI:** `http://localhost:5173` (or `http://127.0.0.1:5173`)
   - **Backend API:** `http://localhost:5000`
   - **PostgreSQL Database:** `localhost:5432`

---

## 10. Local Development Tools & Architecture

The following tools orchestrate the local environment:

- **Docker & Docker Compose:** Containerizes the multi-tier architecture (`lokr-web`, `lokr-api`, and `lokr-db`), guaranteeing deterministic dependencies and complete air-gapped isolation from third-party networks.
- **Node.js & Express (API container):** Serves authenticated REST endpoints, coordinates cryptographic workflows, and interfaces with PostgreSQL.
- **React & Vite (Web container):** Fast, component-driven client interface with client-side cryptographic telemetry and password generation.
- **PostgreSQL 16 Alpine:** Persistent, local relational store for authentication metadata, encrypted master bundles, partitions, and encrypted credentials.

---

## 11. Software Design & Zero-Knowledge Security Model

### Architecture & Design Principles
loKr is built upon a **Layered 3-Tier Architecture** to maintain strict Separation of Concerns:
- **Presentation Layer (React + Tailwind CSS):** Renders intuitive dark-mode dashboards, health audits, password generators, and recovery modals. Never handles or stores master keys directly.
- **Application Layer (Node.js + Express):** Executes cryptographic primitives, validates session state, and implements strict rate-limiting.
- **Data Layer (PostgreSQL 16):** Stores only nonces, salts, authentication verifiers ($K_{auth}$), and ASCON-128a encrypted blobs.

### Zero-Knowledge Key Hierarchy (DEK / KEK)
At the core of loKr is a defense-in-depth key hierarchy designed so the server never knows or logs plaintext passwords:
1. **Master Password $\rightarrow K_{master}$:** The user's master passphrase undergoes **Argon2id** key derivation with a per-vault cryptographically random salt to yield a 32-byte raw root key ($K_{master}$).
2. **Domain Separation via BLAKE3:** Instead of using $K_{master}$ directly, purpose-specific keys are derived using **BLAKE3 in keyed mode** with unique domain strings:
   - `lokr:kek:v1` $\rightarrow$ 16-byte Key Encryption Key ($K_{KEK}$).
   - `lokr:auth:v1` $\rightarrow$ 16-byte Authentication Verifier ($K_{auth}$) for zero-knowledge login checks.
   - `lokr:mac:v1` $\rightarrow$ 32-byte MAC key ($K_{mac}$) for recovery bundle integrity verification.
3. **Data Encryption Key (DEK):** Vault records are encrypted using a 16-byte DEK. The DEK itself is encrypted and wrapped by $K_{KEK}$ via **ASCON-128a AEAD**. Even if the database is physically dumped, data remains undecryptable without the master passphrase.

---

## 12. Cryptographic Algorithms & Primitives

loKr implements state-of-the-art cryptographic algorithms recommended by modern standards bodies:

| Component | Algorithm | Specification / Standard | Security Parameters & Details |
| :--- | :--- | :--- | :--- |
| **Key Derivation (KDF)** | **Argon2id** | RFC 9106 | 256 MiB RAM (`memoryCost: 262144`), 4 time passes, 2 parallelism lanes; 32-byte output. Immune to GPU/ASIC cracking and side-channel timing attacks. |
| **Subkey Derivation** | **BLAKE3 Keyed KDF** | BLAKE3 Specification | Keyed tree hashing with context strings (`lokr:kek:v1`, `lokr:auth:v1`, `lokr:mac:v1`). Enforces strict cryptographic domain separation. |
| **Payload Encryption (AEAD)** | **ASCON-128a** | NIST SP 800-232 Winner | 128-bit key, 128-bit nonce, 128-bit tag. Lightweight Authenticated Encryption with Associated Data replacing legacy AES-GCM. |
| **Authentication Verifier** | **Zero-Knowledge $K_{auth}$** | BLAKE3 Keyed PRF | 16-byte verifier stored in DB; login checks match $K_{auth}$ without server ever knowing or seeing the master passphrase. |
| **Threshold Secret Recovery** | **Asmuth-Bloom Scheme** | Chinese Remainder Theorem | ($k, n$) threshold secret sharing over pairwise coprime moduli $p, m_1 < m_2 < \dots < m_n$. Enables distributed offline emergency recovery shares. |
| **Integrity & Authenticity** | **Keyed BLAKE3 MAC** | BLAKE3 MAC Mode | 256-bit MAC calculated over recovery exports to guarantee tamper-proof share verification. |

### Why ASCON-128a?
Selected as the winner of the **NIST Lightweight Cryptography Standardization process (NIST SP 800-232)**, ASCON-128a provides robust Authenticated Encryption with Associated Data (AEAD) designed for exceptional efficiency and side-channel resistance in modern software environments.

### Why Argon2id?
Argon2id combines Argon2d (data-dependent memory access for maximum GPU/ASIC resistance) and Argon2i (data-independent memory access for side-channel attack prevention). Operating with a 256 MiB memory footprint, it renders brute-force dictionary attacks mathematically infeasible.

### Why BLAKE3?
BLAKE3 is an ultra-high-speed cryptographic hash function and PRF based on a Merkle tree structure. Its built-in **Keyed Hash mode** allows native, cryptographically secure subkey derivation with zero risk of key-reuse collisions between different functional modules.

---

## 13. Technology Stack

- **Frontend:** React 18, Vite, Tailwind CSS, Lucide React Icons, Geist & JetBrains Mono Typography.
- **Backend:** Node.js, Express, `argon2` (native bindings), `js-ascon` (ASCON-128a implementation), `hash-wasm` (WebAssembly BLAKE3), `uuid`, `express-rate-limit`.
- **Database:** PostgreSQL 16 Alpine, Dockerized persistent volumes.
- **DevOps:** Docker Compose, Multi-stage Dockerfiles, Nginx Alpine reverse proxy.

---

## 14. Architecture Diagram & Wireframes

### Architecture Diagram
- [View Architecture Diagram on Draw.io](https://app.diagrams.net/#G1IXhqwVNjdmnPdLvEtxfK3i7LVGD8m6Ly#%7B%22pageId%22%3A%22wLcSVWpx3zim8gF3E0U7%22%7D)

### UI Wireframes
- [View UI Wireframes on Figma](https://www.figma.com/design/uAft6Om37ttZa3RiqDMTqV/Untitled?node-id=0-1&p=f&t=7rjtPAa7fLsomL4U-0)