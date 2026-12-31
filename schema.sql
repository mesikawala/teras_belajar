-- Schema untuk aplikasi Teras Belajar.
-- Pembersihan schema sebelumnya: unit organisasi dan nomor anggota dihapus.
DROP TABLE IF EXISTS organization_memberships;
DROP TABLE IF EXISTS organization_units;

CREATE TABLE IF NOT EXISTS accounts (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    username varchar(254) NOT NULL UNIQUE,
    password_hash text NOT NULL,
    account_type varchar(16) NOT NULL CHECK (account_type IN ('ADMIN', 'MEMBER')),
    created_at timestamptz NOT NULL DEFAULT now(),
    updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE accounts ALTER COLUMN username TYPE varchar(254);

CREATE TABLE IF NOT EXISTS auth_sessions (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    account_id uuid NOT NULL REFERENCES accounts(id) ON DELETE CASCADE,
    token_hash char(64) NOT NULL UNIQUE,
    expires_at timestamptz NOT NULL,
    created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_auth_sessions_expiry ON auth_sessions(expires_at);

CREATE TABLE IF NOT EXISTS member_profiles (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    account_id uuid UNIQUE REFERENCES accounts(id) ON DELETE SET NULL,
    full_name varchar(160) NOT NULL,
    email varchar(254),
    phone varchar(32),
    membership_status varchar(32) NOT NULL DEFAULT 'ACTIVE'
        CHECK (membership_status IN ('PENDING_VERIFICATION', 'ACTIVE', 'INACTIVE')),
    joined_at date NOT NULL DEFAULT CURRENT_DATE,
    created_at timestamptz NOT NULL DEFAULT now(),
    updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE member_profiles DROP COLUMN IF EXISTS member_number;
ALTER TABLE member_profiles ADD COLUMN IF NOT EXISTS membership_status varchar(32) NOT NULL DEFAULT 'ACTIVE';
ALTER TABLE member_profiles ADD COLUMN IF NOT EXISTS joined_at date NOT NULL DEFAULT CURRENT_DATE;

CREATE TABLE IF NOT EXISTS membership_status_history (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    member_profile_id uuid NOT NULL REFERENCES member_profiles(id) ON DELETE CASCADE,
    changed_by_account_id uuid REFERENCES accounts(id) ON DELETE SET NULL,
    previous_status varchar(32),
    new_status varchar(32) NOT NULL,
    note text,
    created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_membership_status_history_member_created
    ON membership_status_history(member_profile_id, created_at DESC);
