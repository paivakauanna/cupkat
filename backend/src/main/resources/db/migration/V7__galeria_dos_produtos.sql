-- Fotos extras de cada produto (caminhos separados por vírgula, dentro de public/img).
-- Enquanto estiver vazio, a página mostra fotos da loja no lugar.
ALTER TABLE product ADD COLUMN gallery VARCHAR(500) NOT NULL DEFAULT '';
