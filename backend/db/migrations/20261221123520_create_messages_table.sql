-- migrate:up
CREATE TYPE message_status AS ENUM ('sent','delivered','read','failed');

CREATE TABLE IF NOT EXISTS messages (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    sender_id BIGINT NOT NULL,
    conversation_id BIGINT NOT NULL,
    client_message_id VARCHAR(255) UNIQUE,
    content TEXT,
    status message_status NOT NULL DEFAULT 'sent',
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    CONSTRAINT fk_sender_id_users_id
    FOREIGN KEY (sender_id)
    REFERENCES users(id) 
    ON DELETE CASCADE,

    CONSTRAINT fk_conversation_id_conversations_id
    FOREIGN KEY (conversation_id)
    REFERENCES conversations(id) 
    ON DELETE CASCADE
);

-- migrate:down
DROP TABLE IF EXISTS messages;
DROP TYPE IF EXISTS message_status;
