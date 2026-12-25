-- migrate:up
CREATE TYPE conversation_type AS ENUM ('direct','group');

CREATE TABLE IF NOT EXISTS conversations(
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    type conversation_type NOT NULL DEFAULT 'direct',
    direct_key VARCHAR(128) UNIQUE,
    last_message_id BIGINT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- migrate:down
DROP TABLE IF EXISTS conversations;
DROP TYPE IF EXISTS conversation_type;