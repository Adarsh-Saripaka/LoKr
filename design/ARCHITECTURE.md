# loKr System Architecture & Technical Specification

> **Offline-First • Zero-Knowledge Cryptographic Isolation • Hardware Enclaves**

![loKr Architecture Diagram](architecture_diagram.svg)

---

## 1. Executive Architectural Overview

**loKr** is engineered with a **zero-trust, zero-cloud, offline-first** security architecture. All cryptographic derivations and cipher encryptions execute purely on the client side inside the browser/desktop micro-enclave. The local backend acts exclusively as a dumb encrypted blob store and session validator on `127.0.0.1`.

```mermaid
graph TD
    subgraph TIER1["Tier 1: Presentation & Workspace Layer (React 19 / Vite / Tailwind)"]
        Landing["Landing Page & Quick Unlock"]
        Nav["EnclaveNavPane (Partitions & Categories)"]
        Feed["VaultFeedPane (Search & Filter)"]
        Workspace["CipherWorkspacePane (Detail & TOTP)"]
        Audit["AuditPage (Real-time Health Engine)"]
        Gen["GeneratorPage (CSPRNG Entropy Engine)"]
        Settings["Settings & Hardware Enclave Attestation"]
        AutoLock["AutoLockOverlay & Inactivity Timer"]
    end

    subgraph TIER2["Tier 2: Client-Side Zero-Knowledge Crypto Engine (WebCrypto API)"]
        PBKDF2["PBKDF2-HMAC-SHA256 (600,000 rounds)"]
        AES["AES-256-GCM / ASCON-128a (Authenticated Encryption)"]
        SSSS["Shamir's Secret Sharing (SLIP-0039 Social Recovery)"]
        Entropy["Shannon Entropy Analyzer & Crack-Time Estimator"]
        TOTP["RFC 6238 TOTP Engine (SHA-1 / SHA-256)"]
        WebAuthn["FIDO2 / Hardware Security Key Attestation"]
    end

    subgraph TIER3["Tier 3: Local Enclave Daemon (Node.js & Express @ 127.0.0.1)"]
        AuthCtrl["Auth Controller (/api/auth/*)"]
        CipherCtrl["Vault Controller (/api/vault/ciphers/*)"]
        Portability["Export / Import Engine (BLAKE3 MAC)"]
        SecurityMW["Localhost CORS & Session Guards"]
    end

    subgraph TIER4["Tier 4: Sovereign Local Storage Layer"]
        DB[(Local SQLite / JSON Encrypted Blob Store)]
        VaultTable["Encrypted Ciphers Table (IV + AuthTag + Ciphertext)"]
        AuthTable["Auth Metadata (Argon2id Salt+Hash)"]
    end

    %% Flow Connections
    Landing -->|Derives Key| PBKDF2
    Nav -->|Filter Request| Feed
    Feed -->|Select Item| Workspace
    Workspace -->|Decrypt Payload| AES
    Audit -->|Evaluate Entropy| Entropy
    Gen -->|Generate Random Secrets| PBKDF2
    AutoLock -->|Locks Session & Redirects to /| Landing

    PBKDF2 -->|Master Key (RAM Only)| AES
    AES -->|Encrypted Payload Only| CipherCtrl
    SSSS -->|k-of-n Recovery Shares| AuthCtrl
    WebAuthn -->|Hardware Challenge| AuthCtrl

    AuthCtrl --> SecurityMW
    CipherCtrl --> SecurityMW
    Portability --> SecurityMW

    SecurityMW --> DB
    DB --> VaultTable
    DB --> AuthTable

    style TIER1 fill:#14171D,stroke:#2563EB,stroke-width:2px,color:#FFFFFF
    style TIER2 fill:#1E1B4B,stroke:#818CF8,stroke-width:2px,color:#FFFFFF
    style TIER3 fill:#14171D,stroke:#10B981,stroke-width:2px,color:#FFFFFF
    style TIER4 fill:#08090B,stroke:#F59E0B,stroke-width:2px,color:#FFFFFF
```

---

## 2. Layer-by-Layer Architectural Breakdown

### Tier 1: Presentation & Workspace Layer
- **Framework & Tooling:** React 19, Vite, Tailwind CSS, Lucide Icons, React Router v7.
- **3-Pane Master Operational Grid (`VaultMasterGrid`):**
  - **Pane 1 (EnclaveNavPane):** Vault partition selector (Personal, Work, Shared, Archive), credential categories (Logins, Cards, Secure Notes, API Keys, Passkeys), Starred filters, Quick-action tools (Generator, Audit, Settings), and the **Lock Vault** action with automatic redirection to the Home landing screen.
  - **Pane 2 (VaultFeedPane):** Live searchable, filterable credential feed with instant fuzzy search and real-time security badges.
  - **Pane 3 (CipherWorkspacePane):** Active credential viewer/editor with live TOTP generation, copy-to-clipboard with auto-wipe timer, show/hide password toggles, and metadata tracking.
- **Dedicated Operational Views:**
  - **Cryptographic Health Audit (`AuditPage`):** Scans entire vault in client RAM to detect weak passwords (<60 bits entropy), cross-domain reuse, and missing 2FA.
  - **CSPRNG Password & Secret Generator (`GeneratorPage`):** Real-time generation of custom passwords, passphrases, seed phrases, and 256-bit hex keys.
  - **Settings & Enclave Manager (`SettingsPage`):** Auto-lock duration timers, clipboard purge timeouts, master password change & recovery share rotation, encrypted JSON export/import, and Panic Zeroization.

---

### Tier 2: Zero-Knowledge Cryptographic Engine
- **Master Key Derivation (KDF):**
  - Algorithm: `PBKDF2-HMAC-SHA256`
  - Work Factor: **600,000 iterations**
  - Salt: 16–32 cryptographically secure random bytes generated via `crypto.getRandomValues()`.
- **Payload Encryption:**
  - Standard: `AES-256-GCM` (Galois/Counter Mode) with 96-bit unique IVs and 128-bit authentication tags.
  - Portable Container Standard: `ASCON-128a` lightweight authenticated encryption + `BLAKE3` MAC.
- **Social Key Splitting (Shamir's Secret Sharing):**
  - Splits the master key into *n* shares with a threshold *k* (e.g. 2-of-3 or 3-of-5). Any *k* shares can reconstruct the master key; fewer than *k* shares yield zero mathematical information.
- **Ephemeral RAM Lifecycle:**
  - Plaintext passwords and derived AES keys are never written to disk, local storage, or transmitted over network sockets. Locking or zeroizing clears all key buffers in memory immediately.

---

### Tier 3: Local Enclave Daemon (Express & Node.js)
- **Host Binding:** `127.0.0.1` / `localhost` strictly (air-gapped from all external network interfaces).
- **Core Endpoints:**
  - `POST /api/auth/setup`: Initializes new sovereign vault.
  - `POST /api/auth/login`: Authenticates master password hash via Argon2id.
  - `POST /api/auth/logout`: Invalidates session token and locks enclave.
  - `GET /api/vault/ciphers`: Returns all encrypted cipher blobs.
  - `POST /api/vault/ciphers`: Persists a newly encrypted cipher.
  - `PUT /api/vault/ciphers/:id`: Updates an encrypted cipher.
  - `DELETE /api/vault/ciphers/:id`: Permanently purges a cipher.
  - `GET /api/vault/export`: Exports encrypted backup.
  - `POST /api/vault/import`: Imports encrypted backup.

---

### Tier 4: Sovereign Persistent Storage
- **Storage Type:** SQLite database / local encrypted JSON datastore.
- **Data Integrity:**
  - All stored payloads are high-entropy ciphertext.
  - Zero raw passwords or credentials exist in the storage medium.

---

## 3. Vault Locking & Redirection Flow

When the user initiates **Lock Vault** (via the UI button, navigation sidebar, or `Ctrl+L` / `Cmd+L` shortcut):
1. Client calls `lockVault()` in `VaultContext`.
2. Client sends `POST /api/auth/logout` to terminate active session tokens.
3. In-memory master keys and cipher arrays are zeroized (`setCiphers([])`, `setIsLocked(true)`).
4. The router immediately navigates the user to the **Home Landing Screen (`/`)**.
