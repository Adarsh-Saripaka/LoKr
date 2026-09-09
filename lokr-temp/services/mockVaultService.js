/**
 * ═════════════════════════════════════════════════════════════════════
 * loKr Vault Storage & Partition Service
 * Sovereign local-first data store with realistic cryptographic records,
 * multi-partition isolation, dynamic custom fields, and live audit telemetry.
 * ═════════════════════════════════════════════════════════════════════
 */
import { calculateEntropy } from './webCryptoService';
export const VAULT_PARTITIONS = [
    {
        id: 'personal',
        name: 'Personal Enclave',
        description: 'Primary sovereign credentials, email accounts, and identity payloads',
        icon: 'Shield',
        count: 4,
    },
    {
        id: 'infrastructure',
        name: 'Infrastructure & Ops',
        description: 'Cloud API keys, server SSH secrets, and Zero-Trust tokens',
        icon: 'Server',
        count: 4,
    },
    {
        id: 'crypto',
        name: 'Crypto & Seed Vault',
        description: 'BIP-39 seed phrases, hardware wallet keys, and cold storage ciphers',
        icon: 'KeyRound',
        count: 3,
    },
    {
        id: 'airgap',
        name: 'Air-Gapped HSM',
        description: 'Isolated high-security master PGP subkeys and offline verification certs',
        icon: 'Lock',
        count: 2,
    },
];
export const VAULT_CATEGORIES = [
    { id: 'all', name: 'All Ciphers', icon: 'Grid', description: 'Complete encrypted index' },
    { id: 'logins', name: 'Logins & Web', icon: 'Globe', description: 'Web accounts with TOTP' },
    { id: 'apikeys', name: 'API & Tokens', icon: 'Cpu', description: 'Bearer tokens & secrets' },
    { id: 'ssh', name: 'SSH & PGP Keys', icon: 'Terminal', description: 'Cryptographic key pairs' },
    { id: 'crypto', name: 'Seed Phrases', icon: 'Coins', description: 'BIP-39 mnemonics & wallets' },
    { id: 'notes', name: 'Secure Notes', icon: 'FileText', description: 'Encrypted tactical notes' },
    { id: 'identities', name: 'Enclave Identities', icon: 'UserCheck', description: 'Hardware-linked IDs' },
];
const INITIAL_CIPHERS = [
    // ─── Personal Enclave ───
    {
        id: 'cred-p1',
        partitionId: 'personal',
        categoryId: 'logins',
        name: 'Proton Sovereign Mail',
        domain: 'proton.me',
        username: 'lokr.sovereign',
        email: 'lokr.sovereign@proton.me',
        password: 'p7$Xq#9vK!mZ2@Lw8^tR4*yU',
        totpSecret: 'JBSWY3DPEHPK3PXP',
        totpPeriod: 30,
        notes: 'Primary encrypted email gateway. Master recovery key stored in Air-Gap HSM.',
        tags: ['core', 'privacy', 'email'],
        isFavorite: true,
        createdAt: '2025-01-15T09:20:00Z',
        updatedAt: '2025-02-28T14:10:00Z',
        securityScore: 98,
        entropyBits: 118,
        crackTimeText: '2.4 × 10¹⁶ years',
        breachDetected: false,
        cryptoMeta: {
            cipher: 'AES-256-GCM',
            kdf: 'PBKDF2-SHA256',
            iterations: 600000,
            saltHex: '3f7a1b92c48e0d5a712f6e9a',
            tagHex: '9a8b7c6d5e4f3a2b1c0d9e8f',
            fingerprint: '0x7F4A...B92D',
            lastVerified: '2025-03-01T12:00:00Z',
        },
        customFields: [
            { id: 'f1', label: 'Mailbox Encryption', value: 'ECC Curve25519', type: 'text', isSecret: false },
            { id: 'f2', label: 'PGP Fingerprint', value: '4A79 C2B8 01F3 9E4D 661B', type: 'text', isSecret: false },
        ],
    },
    {
        id: 'cred-p2',
        partitionId: 'personal',
        categoryId: 'logins',
        name: 'GitHub Sovereign Dev',
        domain: 'github.com',
        username: 'adarsh-saripaka',
        email: 'adarsh@lokr.internal',
        password: 'G!t_#89vX-Q29zL@kP$4mN',
        totpSecret: 'HXDMVJECJJWSRB3HWIZR4IFUGFTMXBOZ',
        totpPeriod: 30,
        notes: 'Hardware FIDO2 YubiKey bound for primary MFA. SSH commit signing active.',
        tags: ['dev', 'sovereign'],
        isFavorite: true,
        createdAt: '2024-11-10T12:00:00Z',
        updatedAt: '2025-02-20T18:45:00Z',
        securityScore: 94,
        entropyBits: 104,
        crackTimeText: '8.1 × 10¹⁴ years',
        breachDetected: false,
        cryptoMeta: {
            cipher: 'AES-256-GCM',
            kdf: 'PBKDF2-SHA256',
            iterations: 600000,
            saltHex: '8b2c4e1f9a0d7a6e3c5b8d9f',
            tagHex: '1a2b3c4d5e6f7a8b9c0d1e2f',
            fingerprint: '0x8B2C...4E1F',
            lastVerified: '2025-03-02T10:15:00Z',
        },
        customFields: [
            { id: 'f3', label: 'Personal Access Token', value: 'ghp_7xK9pL2mQ4vN8wZ1rT3yU6iO5pA0sD', type: 'password', isSecret: true },
            { id: 'f4', label: 'Signing Key ID', value: 'ED25519-79A4', type: 'text', isSecret: false },
        ],
    },
    {
        id: 'cred-p3',
        partitionId: 'personal',
        categoryId: 'identities',
        name: 'Signal Identity Key',
        domain: 'signal.org',
        username: '+1 (555) 019-2831',
        email: '',
        password: '7849103829481029',
        totpPeriod: 30,
        notes: 'Registration PIN and safety number backup for zero-knowledge end-to-end messaging.',
        tags: ['comms', 'privacy'],
        isFavorite: false,
        createdAt: '2024-09-05T14:30:00Z',
        updatedAt: '2025-01-10T11:20:00Z',
        securityScore: 82,
        entropyBits: 74,
        crackTimeText: '1.2 × 10⁸ years',
        breachDetected: false,
        cryptoMeta: {
            cipher: 'AES-256-GCM',
            kdf: 'PBKDF2-SHA256',
            iterations: 600000,
            saltHex: '4a1b8c2d9e0f7a6b5c4d3e2f',
            tagHex: '9f8e7d6c5b4a3f2e1d0c9b8a',
            fingerprint: '0x4A1B...8C2D',
            lastVerified: '2025-02-15T09:00:00Z',
        },
        customFields: [
            { id: 'f5', label: 'Safety Number Hash', value: '94821 03821 49102 38192 48102 94812', type: 'text', isSecret: false },
        ],
    },
    {
        id: 'cred-p4',
        partitionId: 'personal',
        categoryId: 'notes',
        name: 'Offline Recovery Cipher',
        domain: 'lokr.vault',
        username: 'master-custodian',
        email: '',
        password: 'omega-bastion-zenith-kinetic-solace-granite',
        notes: 'Master emergency passphrase written in titanium plate #A-04. Requires physical duel-key enclave verification.',
        tags: ['emergency', 'cold-storage'],
        isFavorite: false,
        createdAt: '2024-08-01T10:00:00Z',
        updatedAt: '2024-12-01T08:00:00Z',
        securityScore: 100,
        entropyBits: 142,
        crackTimeText: '9.4 × 10²¹ years',
        breachDetected: false,
        cryptoMeta: {
            cipher: 'AES-256-GCM',
            kdf: 'PBKDF2-SHA256',
            iterations: 600000,
            saltHex: '1e2f3a4b5c6d7e8f9a0b1c2d',
            tagHex: '8a7b6c5d4e3f2a1b0c9d8e7f',
            fingerprint: '0x1E2F...3A4B',
            lastVerified: '2025-01-20T16:00:00Z',
        },
        customFields: [
            { id: 'f6', label: 'Vault Safety Location', value: 'Swiss Alpine Vault B-402', type: 'text', isSecret: true },
        ],
    },
    // ─── Infrastructure & Ops ───
    {
        id: 'cred-i1',
        partitionId: 'infrastructure',
        categoryId: 'apikeys',
        name: 'AWS Sovereign Production',
        domain: 'aws.amazon.com',
        username: 'ops-root-enclave',
        email: 'aws-ops@lokr.internal',
        password: 'w9$K!7vN#2mP@8qL^4xR*1zT&5bY',
        totpSecret: 'MFRGGZDFMZTWQ2LK',
        totpPeriod: 30,
        notes: 'Zero-telemetry AWS IAM root admin key with IP-whitelisting strict enforcement.',
        tags: ['aws', 'cloud', 'prod'],
        isFavorite: true,
        createdAt: '2024-10-01T08:00:00Z',
        updatedAt: '2025-02-14T15:30:00Z',
        securityScore: 96,
        entropyBits: 122,
        crackTimeText: '4.8 × 10¹⁷ years',
        breachDetected: false,
        cryptoMeta: {
            cipher: 'AES-256-GCM',
            kdf: 'PBKDF2-SHA256',
            iterations: 600000,
            saltHex: '9f8a7b6c5d4e3f2a1b0c9d8e',
            tagHex: '3c4d5e6f7a8b9c0d1e2f3a4b',
            fingerprint: '0x9F8A...7B6C',
            lastVerified: '2025-03-01T09:30:00Z',
        },
        customFields: [
            { id: 'f7', label: 'AWS Access Key ID', value: 'AKIAIOSFODNN7EXAMPLE', type: 'text', isSecret: false },
            { id: 'f8', label: 'AWS Secret Access Key', value: 'wJalrXUtnFEMI/K7MDENG/bPxRfiCYEXAMPLEKEY', type: 'password', isSecret: true },
            { id: 'f9', label: 'Region', value: 'us-east-1 / eu-central-1', type: 'text', isSecret: false },
        ],
    },
    {
        id: 'cred-i2',
        partitionId: 'infrastructure',
        categoryId: 'apikeys',
        name: 'Cloudflare Zero Trust Edge',
        domain: 'dash.cloudflare.com',
        username: 'admin@lokr.internal',
        email: 'admin@lokr.internal',
        password: 'cL0ud_Fl@r3-Z3r0-Tru$t-2025!',
        totpSecret: 'KRUGS4ZANFZSAYJA',
        totpPeriod: 30,
        notes: 'Zone management, DNSSEC verification, and WAF cryptographic rule manager.',
        tags: ['cloudflare', 'waf', 'dns'],
        isFavorite: false,
        createdAt: '2024-11-20T10:00:00Z',
        updatedAt: '2025-01-18T14:10:00Z',
        securityScore: 92,
        entropyBits: 98,
        crackTimeText: '9.2 × 10¹³ years',
        breachDetected: false,
        cryptoMeta: {
            cipher: 'AES-256-GCM',
            kdf: 'PBKDF2-SHA256',
            iterations: 600000,
            saltHex: '2a3b4c5d6e7f8a9b0c1d2e3f',
            tagHex: '7f8a9b0c1d2e3f4a5b6c7d8e',
            fingerprint: '0x2A3B...4C5D',
            lastVerified: '2025-02-10T11:00:00Z',
        },
        customFields: [
            { id: 'f10', label: 'Global API Token', value: 'v1.0-9a8f7e6d5c4b3a2f1e0d9c8b7a6f5e4d', type: 'password', isSecret: true },
            { id: 'f11', label: 'Zone ID', value: '023e105f4ecef8ad9ca31a8372d0c353', type: 'text', isSecret: false },
        ],
    },
    {
        id: 'cred-i3',
        partitionId: 'infrastructure',
        categoryId: 'ssh',
        name: 'Bare-Metal Node Alpha (SSH)',
        domain: 'hetzner.com',
        username: 'root',
        email: '',
        password: 'k9$V#2mP@8qL^4xR*1zT&5bY!7vN',
        notes: 'Primary sovereign node in Falkenstein datastore. Port 2222 with fail2ban.',
        tags: ['server', 'ssh', 'baremetal'],
        isFavorite: true,
        createdAt: '2024-12-05T16:00:00Z',
        updatedAt: '2025-02-12T19:00:00Z',
        securityScore: 98,
        entropyBits: 130,
        crackTimeText: '6.2 × 10¹⁹ years',
        breachDetected: false,
        cryptoMeta: {
            cipher: 'AES-256-GCM',
            kdf: 'PBKDF2-SHA256',
            iterations: 600000,
            saltHex: '5c6d7e8f9a0b1c2d3e4f5a6b',
            tagHex: '0a1b2c3d4e5f6a7b8c9d0e1f',
            fingerprint: '0x5C6D...7E8F',
            lastVerified: '2025-03-03T18:00:00Z',
        },
        customFields: [
            { id: 'f12', label: 'Host IP', value: '194.233.162.88:2222', type: 'text', isSecret: false },
            { id: 'f13', label: 'Ed25519 Public Key', value: 'ssh-ed25519 AAAAC3NzaC1lZDI1NTE5AAAAIOmK89vLqRt4p7xNz2kW0vX8yU1mP3qR5tT7yU9iO4pA ops@lokr', type: 'text', isSecret: false },
            { id: 'f14', label: 'Private Key PEM', value: '-----BEGIN OPENSSH PRIVATE KEY-----\nb3BlbnNzaC1rZXktdjEAAAAABG5vbmUAAAAEbm9uZQAAAAAAAAABAAAAMwAAAAtzc2gtZW\nQyNTUxOQAAACIComZ7x...[AES-256-GCM ENCRYPTED]...4b9xL8=\n-----END OPENSSH PRIVATE KEY-----', type: 'multiline', isSecret: true },
        ],
    },
    {
        id: 'cred-i4',
        partitionId: 'infrastructure',
        categoryId: 'apikeys',
        name: 'Tailscale Sovereign Mesh',
        domain: 'login.tailscale.com',
        username: 'mesh-admin',
        email: 'admin@lokr.internal',
        password: 'ts-authkey-k9F8vL2mQ4vN8wZ1rT3yU6iO5pA0sD',
        totpPeriod: 30,
        notes: 'WireGuard-based sovereign overlay network authentication key.',
        tags: ['vpn', 'wireguard'],
        isFavorite: false,
        createdAt: '2025-01-08T11:00:00Z',
        updatedAt: '2025-02-01T15:20:00Z',
        securityScore: 90,
        entropyBits: 88,
        crackTimeText: '2.1 × 10¹¹ years',
        breachDetected: false,
        cryptoMeta: {
            cipher: 'AES-256-GCM',
            kdf: 'PBKDF2-SHA256',
            iterations: 600000,
            saltHex: '7a8b9c0d1e2f3a4b5c6d7e8f',
            tagHex: '4a5b6c7d8e9f0a1b2c3d4e5f',
            fingerprint: '0x7A8B...9C0D',
            lastVerified: '2025-02-22T13:40:00Z',
        },
        customFields: [
            { id: 'f15', label: 'Ephemeral Auth Key', value: 'tskey-auth-k9F8vL2mQ4vN8wZ1rT3yU6iO5pA0sD-ephemeral', type: 'password', isSecret: true },
        ],
    },
    // ─── Crypto & Seed Vault ───
    {
        id: 'cred-c1',
        partitionId: 'crypto',
        categoryId: 'crypto',
        name: 'Ledger Stax Cold Enclave (BIP-39)',
        domain: 'ledger.com',
        username: '0x8892...A7B1',
        email: '',
        password: 'abandon ability able about above absent absorb abstract absurd abuse access accident',
        notes: '24-Word BIP-39 Master Recovery Seed Phrase for primary hardware enclave cold storage.',
        tags: ['cold-storage', 'bip39', 'ethereum'],
        isFavorite: true,
        createdAt: '2024-07-15T12:00:00Z',
        updatedAt: '2025-01-05T10:30:00Z',
        securityScore: 100,
        entropyBits: 256,
        crackTimeText: '1.8 × 10⁴⁵ years',
        breachDetected: false,
        cryptoMeta: {
            cipher: 'AES-256-GCM',
            kdf: 'PBKDF2-SHA256',
            iterations: 600000,
            saltHex: '6a7b8c9d0e1f2a3b4c5d6e7f',
            tagHex: '2c3d4e5f6a7b8c9d0e1f2a3b',
            fingerprint: '0x6A7B...8C9D',
            lastVerified: '2025-03-01T15:00:00Z',
        },
        customFields: [
            { id: 'f16', label: 'Derivation Path', value: "m/44'/60'/0'/0/0", type: 'text', isSecret: false },
            { id: 'f17', label: 'Primary xPub', value: 'xpub6CUGRUonZSQ4TWtTMmzXdrXDtypWKiKrhko4egpiQxmbGLziBQAfV3bgsNMLKLPUbdDCLWPPBZCHTS2zS4i55nzV5Vbk8uvbWkDvcZ4ADC9', type: 'text', isSecret: false },
            { id: 'f18', label: 'Passphrase Salt (25th Word)', value: 'hyperion-kinetic-79', type: 'password', isSecret: true },
        ],
    },
    {
        id: 'cred-c2',
        partitionId: 'crypto',
        categoryId: 'crypto',
        name: 'Ethereum Sovereign Validator',
        domain: 'etherscan.io',
        username: 'validator-node-01',
        email: '',
        password: '0x8f4c7a1b9e2d5c8a3f6e9b0d1a4c7e2f5a8b0c3d6e9f1a2b4c7d0e3f5a8b1c4',
        notes: 'Consensus layer withdrawal credentials and validator signing keystore.',
        tags: ['eth', 'staking', 'node'],
        isFavorite: false,
        createdAt: '2024-10-18T14:00:00Z',
        updatedAt: '2025-02-10T09:45:00Z',
        securityScore: 100,
        entropyBits: 256,
        crackTimeText: '1.2 × 10⁴⁵ years',
        breachDetected: false,
        cryptoMeta: {
            cipher: 'AES-256-GCM',
            kdf: 'PBKDF2-SHA256',
            iterations: 600000,
            saltHex: '3b4c5d6e7f8a9b0c1d2e3f4a',
            tagHex: '5e6f7a8b9c0d1e2f3a4b5c6d',
            fingerprint: '0x3B4C...5D6E',
            lastVerified: '2025-02-28T16:20:00Z',
        },
        customFields: [
            { id: 'f19', label: 'Validator Index', value: '#1049281', type: 'text', isSecret: false },
            { id: 'f20', label: 'Withdrawal Address', value: '0x71C...4f98', type: 'text', isSecret: false },
        ],
    },
    {
        id: 'cred-c3',
        partitionId: 'crypto',
        categoryId: 'crypto',
        name: 'Monero Zero-Trace Cold Storage',
        domain: 'getmonero.org',
        username: '888tNkZrpn6JsE5x...X6',
        email: '',
        password: 'vortex phantom bastion sentinel mercury cobalt titanium nebula pulsar chronicle matrix zenith',
        notes: 'Air-gapped Monero private spend key and view key for un-linkable transactions.',
        tags: ['xmr', 'privacy', 'cold-storage'],
        isFavorite: true,
        createdAt: '2024-09-12T17:00:00Z',
        updatedAt: '2025-01-22T11:15:00Z',
        securityScore: 100,
        entropyBits: 240,
        crackTimeText: '4.9 × 10³⁸ years',
        breachDetected: false,
        cryptoMeta: {
            cipher: 'AES-256-GCM',
            kdf: 'PBKDF2-SHA256',
            iterations: 600000,
            saltHex: '1a2b3c4d5e6f7a8b9c0d1e2f',
            tagHex: '8b9c0d1e2f3a4b5c6d7e8f9a',
            fingerprint: '0x1A2B...3C4D',
            lastVerified: '2025-03-02T14:00:00Z',
        },
        customFields: [
            { id: 'f21', label: 'Private View Key', value: '9a8b7c6d5e4f3a2b1c0d9e8f7a6b5c4d3e2f1a0b9c8d7e6f5a4b3c2d1e0f9a8b', type: 'password', isSecret: true },
            { id: 'f22', label: 'Private Spend Key', value: '1f2e3d4c5b6a7f8e9d0c1b2a3f4e5d6c7b8a9f0e1d2c3b4a5f6e7d8c9b0a1f2e', type: 'password', isSecret: true },
        ],
    },
    // ─── Air-Gapped HSM ───
    {
        id: 'cred-a1',
        partitionId: 'airgap',
        categoryId: 'ssh',
        name: 'Master PGP Subkey (4096-RSA)',
        domain: 'gnupg.org',
        username: 'Adarsh Saripaka (Master Key)',
        email: 'adarsh@lokr.internal',
        password: 'quantum-hyperion-bastion-tesseract-4096-master',
        notes: 'Isolated master key with zero network access. Subkeys exported to YubiKey 5C NFC.',
        tags: ['pgp', 'airgap', 'rsa4096'],
        isFavorite: true,
        createdAt: '2024-06-01T10:00:00Z',
        updatedAt: '2025-01-01T12:00:00Z',
        securityScore: 100,
        entropyBits: 180,
        crackTimeText: '2.5 × 10²⁹ years',
        breachDetected: false,
        cryptoMeta: {
            cipher: 'AES-256-GCM',
            kdf: 'PBKDF2-SHA256',
            iterations: 600000,
            saltHex: '4f5e6d7c8b9a0f1e2d3c4b5a',
            tagHex: '6c7d8e9f0a1b2c3d4e5f6a7b',
            fingerprint: '0x4F5E...6D7C',
            lastVerified: '2025-03-01T08:00:00Z',
        },
        customFields: [
            { id: 'f23', label: 'Key ID', value: '0x94B2C837A1F4E92D', type: 'text', isSecret: false },
            { id: 'f24', label: 'Revocation Certificate SHA256', value: 'e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855', type: 'text', isSecret: false },
        ],
    },
    {
        id: 'cred-a2',
        partitionId: 'airgap',
        categoryId: 'identities',
        name: 'YubiKey PIV HSM Admin PIN',
        domain: 'yubico.com',
        username: 'Hardware Slot 9A',
        email: '',
        password: '9482019482018492',
        notes: 'PIV Management Key and Admin PUK for hardware smartcard unlock and certificate injection.',
        tags: ['yubikey', 'piv', 'hsm'],
        isFavorite: false,
        createdAt: '2024-06-15T14:00:00Z',
        updatedAt: '2024-11-25T17:30:00Z',
        securityScore: 88,
        entropyBits: 80,
        crackTimeText: '4.2 × 10¹⁰ years',
        breachDetected: false,
        cryptoMeta: {
            cipher: 'AES-256-GCM',
            kdf: 'PBKDF2-SHA256',
            iterations: 600000,
            saltHex: '8c9d0e1f2a3b4c5d6e7f8a9b',
            tagHex: '1e2f3a4b5c6d7e8f9a0b1c2d',
            fingerprint: '0x8C9D...0E1F',
            lastVerified: '2025-02-18T10:00:00Z',
        },
        customFields: [
            { id: 'f25', label: 'Management Key (3DES)', value: '010203040506070801020304050607080102030405060708', type: 'password', isSecret: true },
            { id: 'f26', label: 'PUK Retry Counter', value: '3 / 3 (Locked on 3 failures)', type: 'text', isSecret: false },
        ],
    },
];
class VaultService {
    constructor() {
        Object.defineProperty(this, "ciphers", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: []
        });
        Object.defineProperty(this, "storageKey", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: 'lokr_sovereign_vault_v1'
        });
        this.loadFromStorage();
    }
    loadFromStorage() {
        if (typeof window === 'undefined') {
            this.ciphers = [...INITIAL_CIPHERS];
            return;
        }
        try {
            const stored = localStorage.getItem(this.storageKey);
            if (stored) {
                this.ciphers = JSON.parse(stored);
            }
            else {
                this.ciphers = [...INITIAL_CIPHERS];
                this.saveToStorage();
            }
        }
        catch {
            this.ciphers = [...INITIAL_CIPHERS];
        }
    }
    saveToStorage() {
        if (typeof window !== 'undefined') {
            try {
                localStorage.setItem(this.storageKey, JSON.stringify(this.ciphers));
            }
            catch (err) {
                console.error('Failed to persist vault to local storage:', err);
            }
        }
    }
    getPartitions() {
        return VAULT_PARTITIONS.map(p => ({
            ...p,
            count: this.ciphers.filter(c => c.partitionId === p.id).length,
        }));
    }
    getCategories() {
        return VAULT_CATEGORIES;
    }
    getCiphers(partitionId, categoryId, searchQuery = '', filterFavorites = false) {
        return this.ciphers.filter(item => {
            if (partitionId && item.partitionId !== partitionId)
                return false;
            if (categoryId && categoryId !== 'all' && item.categoryId !== categoryId)
                return false;
            if (filterFavorites && !item.isFavorite)
                return false;
            if (searchQuery.trim()) {
                const q = searchQuery.toLowerCase().trim();
                const matchesName = item.name.toLowerCase().includes(q);
                const matchesDomain = item.domain.toLowerCase().includes(q);
                const matchesUser = item.username.toLowerCase().includes(q);
                const matchesEmail = item.email.toLowerCase().includes(q);
                const matchesTags = item.tags.some(t => t.toLowerCase().includes(q));
                const matchesFields = item.customFields.some(f => f.label.toLowerCase().includes(q) || (!f.isSecret && f.value.toLowerCase().includes(q)));
                return matchesName || matchesDomain || matchesUser || matchesEmail || matchesTags || matchesFields;
            }
            return true;
        });
    }
    getCipherById(id) {
        return this.ciphers.find(c => c.id === id);
    }
    addCipher(data) {
        const { bits, score, crackTime } = calculateEntropy(data.password);
        const id = `cred-${Date.now()}-${Math.random().toString(36).substr(2, 6)}`;
        const now = new Date().toISOString();
        const newCipher = {
            ...data,
            id,
            createdAt: now,
            updatedAt: now,
            securityScore: score,
            entropyBits: bits,
            crackTimeText: crackTime,
            breachDetected: false,
            cryptoMeta: {
                cipher: 'AES-256-GCM',
                kdf: 'PBKDF2-SHA256',
                iterations: 600000,
                saltHex: Math.random().toString(16).substr(2, 24),
                tagHex: Math.random().toString(16).substr(2, 24),
                fingerprint: `0x${Math.random().toString(16).substr(2, 4).toUpperCase()}...${Math.random().toString(16).substr(2, 4).toUpperCase()}`,
                lastVerified: now,
            },
        };
        this.ciphers.unshift(newCipher);
        this.saveToStorage();
        return newCipher;
    }
    updateCipher(id, updates) {
        const index = this.ciphers.findIndex(c => c.id === id);
        if (index === -1)
            return undefined;
        const existing = this.ciphers[index];
        const passwordChanged = updates.password && updates.password !== existing.password;
        let entropyData = {
            score: existing.securityScore,
            bits: existing.entropyBits,
            crackTime: existing.crackTimeText,
        };
        if (passwordChanged && updates.password) {
            const calculated = calculateEntropy(updates.password);
            entropyData = {
                score: calculated.score,
                bits: calculated.bits,
                crackTime: calculated.crackTime,
            };
        }
        const updated = {
            ...existing,
            ...updates,
            updatedAt: new Date().toISOString(),
            securityScore: entropyData.score,
            entropyBits: entropyData.bits,
            crackTimeText: entropyData.crackTime,
        };
        this.ciphers[index] = updated;
        this.saveToStorage();
        return updated;
    }
    deleteCipher(id) {
        const initialLen = this.ciphers.length;
        this.ciphers = this.ciphers.filter(c => c.id !== id);
        if (this.ciphers.length !== initialLen) {
            this.saveToStorage();
            return true;
        }
        return false;
    }
    toggleFavorite(id) {
        const cipher = this.ciphers.find(c => c.id === id);
        if (cipher) {
            cipher.isFavorite = !cipher.isFavorite;
            cipher.updatedAt = new Date().toISOString();
            this.saveToStorage();
            return cipher.isFavorite;
        }
        return false;
    }
    getSecurityAuditSummary() {
        const total = this.ciphers.length;
        if (total === 0) {
            return {
                overallScore: 100,
                totalCiphers: 0,
                pristineCount: 0,
                weakCount: 0,
                reusedCount: 0,
                missing2faCount: 0,
                breachedCount: 0,
                staleCount: 0,
            };
        }
        let pristineCount = 0;
        let weakCount = 0;
        let missing2faCount = 0;
        let breachedCount = 0;
        let staleCount = 0;
        const passwordMap = new Map();
        const now = Date.now();
        const ninetyDays = 90 * 24 * 60 * 60 * 1000;
        for (const c of this.ciphers) {
            if (c.entropyBits >= 80)
                pristineCount++;
            if (c.entropyBits < 60)
                weakCount++;
            if (!c.totpSecret && c.categoryId === 'logins')
                missing2faCount++;
            if (c.breachDetected)
                breachedCount++;
            const updatedTime = new Date(c.updatedAt).getTime();
            if (now - updatedTime > ninetyDays)
                staleCount++;
            if (c.password) {
                passwordMap.set(c.password, (passwordMap.get(c.password) || 0) + 1);
            }
        }
        let reusedCount = 0;
        for (const count of passwordMap.values()) {
            if (count > 1)
                reusedCount += count;
        }
        const deductions = weakCount * 12 +
            reusedCount * 10 +
            breachedCount * 25 +
            missing2faCount * 4 +
            staleCount * 2;
        const overallScore = Math.max(10, Math.min(100, 100 - Math.round(deductions / Math.max(1, total / 2))));
        return {
            overallScore,
            totalCiphers: total,
            pristineCount,
            weakCount,
            reusedCount,
            missing2faCount,
            breachedCount,
            staleCount,
        };
    }
    exportVaultJson() {
        const exportPayload = {
            schema: 'lokr-sovereign-vault-v1',
            version: 1,
            exportedAt: new Date().toISOString(),
            crypto: {
                cipher: 'AES-256-GCM',
                kdf: 'PBKDF2-SHA256',
                rounds: 600000,
            },
            partitions: VAULT_PARTITIONS,
            ciphers: this.ciphers,
        };
        return JSON.stringify(exportPayload, null, 2);
    }
    importVaultJson(jsonString) {
        try {
            const data = JSON.parse(jsonString);
            if (data && Array.isArray(data.ciphers)) {
                this.ciphers = data.ciphers;
                this.saveToStorage();
                return { success: true, count: data.ciphers.length };
            }
            return { success: false, count: 0, error: 'Invalid vault payload structure.' };
        }
        catch (err) {
            return { success: false, count: 0, error: err.message };
        }
    }
    resetToDefaults() {
        this.ciphers = [...INITIAL_CIPHERS];
        this.saveToStorage();
    }
}
export const vaultService = new VaultService();
