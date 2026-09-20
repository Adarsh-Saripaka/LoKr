/**
 * Vault Partition and Category Constants
 */

export const VAULT_PARTITIONS = [
  {
    id: "personal",
    name: "Personal",
    description: "Your personal accounts, emails, and everyday logins",
    icon: "Shield",
    count: 0,
  },
  {
    id: "infrastructure",
    name: "Work & Dev",
    description: "Work accounts, API keys, servers, and developer tools",
    icon: "Server",
    count: 0,
  },
  {
    id: "crypto",
    name: "Crypto & Wallets",
    description: "Wallet seed phrases, crypto exchange accounts, and cold storage",
    icon: "KeyRound",
    count: 0,
  },
  {
    id: "airgap",
    name: "High Security",
    description: "Extra-sensitive items kept offline and isolated",
    icon: "Lock",
    count: 0,
  },
];

export const VAULT_CATEGORIES = [
  { id: "all",        name: "All Items",     icon: "Grid",      description: "Everything in your vault" },
  { id: "logins",     name: "Logins",        icon: "Globe",     description: "Websites and app accounts" },
  { id: "apikeys",    name: "API Keys",      icon: "Cpu",       description: "API keys and access tokens" },
  { id: "ssh",        name: "SSH & Keys",    icon: "Terminal",  description: "SSH keys and PGP keys" },
  { id: "crypto",     name: "Seed Phrases",  icon: "Coins",     description: "Crypto wallet seed phrases" },
  { id: "notes",      name: "Secure Notes",  icon: "FileText",  description: "Private encrypted notes" },
  { id: "identities", name: "Identities",    icon: "UserCheck", description: "Identity documents and IDs" },
];
