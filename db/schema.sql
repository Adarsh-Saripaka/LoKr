CREATE EXTENSION IF NOT EXISTS pgcrypto;

CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    auth_verifier TEXT NOT NULL,
    kdf_salt BYTEA NOT NULL,
    wrapped_dek BYTEA NOT NULL,
    wrapped_dek_iv BYTEA NOT NULL,
    wrapped_dek_via_rk BYTEA NOT NULL,
    wrapped_dek_via_rk_iv BYTEA NOT NULL,
    rk_m0 TEXT NOT NULL,
    recovery_commitment TEXT NOT NULL,
    recovery_commitment_salt TEXT NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE users ADD COLUMN IF NOT EXISTS recovery_commitment TEXT;
ALTER TABLE users ADD COLUMN IF NOT EXISTS recovery_commitment_salt TEXT;

CREATE TABLE credentials (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    category TEXT,
    is_favorite BOOLEAN NOT NULL DEFAULT false,
    strength_score SMALLINT,
    encrypted_payload BYTEA NOT NULL,
    encryption_iv BYTEA NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE api_keys (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    service_name TEXT NOT NULL,
    key_label TEXT,
    environment TEXT,
    category TEXT,
    is_favorite BOOLEAN NOT NULL DEFAULT false,
    strength_score SMALLINT,
    encrypted_payload BYTEA NOT NULL,
    encryption_iv BYTEA NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE secure_notes (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    title TEXT NOT NULL,
    category TEXT,
    is_favorite BOOLEAN NOT NULL DEFAULT false,
    encrypted_payload BYTEA NOT NULL,
    encryption_iv BYTEA NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);