CREATE EXTENSION IF NOT EXISTS pgcrypto;

CREATE TABLE IF NOT EXISTS users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    auth_verifier TEXT NOT NULL,
    kdf_salt BYTEA NOT NULL,
    wrapped_dek BYTEA NOT NULL,
    wrapped_dek_iv BYTEA NOT NULL,
    wrapped_dek_via_rk BYTEA NOT NULL,
    wrapped_dek_via_rk_iv BYTEA NOT NULL,
    rk_m0 TEXT NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS credentials (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    site_name TEXT NOT NULL,
    site_url TEXT,
    username TEXT,
    email TEXT,
    category TEXT,
    is_favorite BOOLEAN NOT NULL DEFAULT false,
    strength_score SMALLINT,
    encrypted_payload BYTEA NOT NULL,
    encryption_iv BYTEA NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS api_keys (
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

CREATE TABLE IF NOT EXISTS secure_notes (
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