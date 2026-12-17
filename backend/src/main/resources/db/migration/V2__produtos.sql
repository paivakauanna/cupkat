-- Etapa 2: os produtos do cardápio.
-- O nome do produto é da marca (não traduz); a descrição existe em cada idioma.
-- Preço em reais (site em português) e em euros (os outros idiomas).

CREATE TABLE product (
    id             BIGSERIAL PRIMARY KEY,
    slug           TEXT          NOT NULL UNIQUE,
    category_id    BIGINT        NOT NULL REFERENCES category (id),
    name           TEXT          NOT NULL,
    description_pt TEXT          NOT NULL,
    description_en TEXT          NOT NULL,
    description_es TEXT          NOT NULL,
    description_nl TEXT          NOT NULL,
    price_brl      NUMERIC(8, 2) NOT NULL CHECK (price_brl > 0),
    price_eur      NUMERIC(8, 2) NOT NULL CHECK (price_eur > 0),
    diet           TEXT          NOT NULL CHECK (diet IN ('vegan', 'vegetarian', 'meat')),
    favorite       BOOLEAN       NOT NULL DEFAULT FALSE,
    image          TEXT          NOT NULL,
    position       INT           NOT NULL,
    active         BOOLEAN       NOT NULL DEFAULT TRUE
);

CREATE INDEX product_category_idx ON product (category_id);
