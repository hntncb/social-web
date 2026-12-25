
-- migrate:up

CREATE TYPE status_enum AS ENUM (
    'pending',
    'accepted',
    'rejected',
    'blocked',
    'cancelled'
);

CREATE TABLE IF NOT EXISTS friends (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,

    user_id BIGINT NOT NULL,
    friend_id BIGINT NOT NULL,

    status status_enum NOT NULL DEFAULT 'pending',

    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    CONSTRAINT fk_friends_user_id
        FOREIGN KEY (user_id)
        REFERENCES users(id)
        ON DELETE CASCADE,

    CONSTRAINT fk_friends_friend_id
        FOREIGN KEY (friend_id)
        REFERENCES users(id)
        ON DELETE CASCADE,

    CONSTRAINT uq_friends_user_friend
        UNIQUE (user_id, friend_id),

    CONSTRAINT chk_friends_not_self
        CHECK (user_id <> friend_id)
);

-- migrate:down

DROP TABLE IF EXISTS friends;
DROP TYPE IF EXISTS status_enum;
