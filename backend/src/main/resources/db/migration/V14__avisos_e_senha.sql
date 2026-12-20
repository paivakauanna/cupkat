-- E-mails e SMS que o sistema mandou (ou simulou, sem a chave da Bird)
CREATE TABLE notification (
    id          BIGSERIAL     PRIMARY KEY,
    order_id    BIGINT        REFERENCES orders (id),
    kind        VARCHAR(30)   NOT NULL,  -- order_paid, order_ready, password_reset
    channel     VARCHAR(10)   NOT NULL,  -- email ou sms
    recipient   VARCHAR(120)  NOT NULL,
    summary     VARCHAR(200)  NOT NULL,  -- assunto do e-mail ou começo do SMS
    status      VARCHAR(12)   NOT NULL,  -- sent, simulated, failed
    created_at  TIMESTAMPTZ   NOT NULL
);

CREATE INDEX notification_order_idx ON notification (order_id);

-- "Esqueci minha senha": guardamos só o hash do código (SHA-256), nunca o código em si
CREATE TABLE password_reset (
    id           BIGSERIAL    PRIMARY KEY,
    customer_id  BIGINT       NOT NULL REFERENCES customer (id) ON DELETE CASCADE,
    token_hash   VARCHAR(64)  NOT NULL UNIQUE,
    expires_at   TIMESTAMPTZ  NOT NULL,
    used_at      TIMESTAMPTZ,
    created_at   TIMESTAMPTZ  NOT NULL
);

CREATE INDEX password_reset_customer_idx ON password_reset (customer_id);
