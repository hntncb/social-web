-- migrate:up
ALTER TABLE messages ADD CONSTRAINT uq_messages_sender_client_msg UNIQUE (sender_id, client_message_id);

-- migrate:down
ALTER TABLE messages DROP CONSTRAINT IF EXISTS uq_messages_sender_client_msg;
