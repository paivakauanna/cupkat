-- Opções para todos os produtos, não só para as bebidas com leite.

INSERT INTO product_option (code, kind, name_pt, name_en, name_es, name_nl, price_brl, price_eur, position) VALUES
    ('simples', 'size', 'Simples', 'Single', 'Simple', 'Enkel', 0, 0, 10),
    ('duplo', 'size', 'Duplo', 'Double', 'Doble', 'Dubbel', 4.00, 1.20, 11),
    ('garrafa-300', 'size', '300 ml', '300 ml', '300 ml', '300 ml', 0, 0, 12),
    ('garrafa-500', 'size', '500 ml', '500 ml', '500 ml', '500 ml', 2.00, 0.60, 13),
    ('trio', 'size', 'Trio', 'Three', 'Trío', 'Drie', 0, 0, 14),
    ('caixa-6', 'size', 'Caixa com 6', 'Box of 6', 'Caja de 6', 'Doos van 6', 10.00, 3.50, 15),
    ('com-gas', 'extra', 'Com gás', 'Sparkling', 'Con gas', 'Bruisend', 0, 0, 20),
    ('queijo-extra', 'extra', 'Queijo extra', 'Extra cheese', 'Queso extra', 'Extra kaas', 3.00, 0.80, 21),
    ('manteiga-geleia', 'extra', 'Manteiga e geleia', 'Butter and jam', 'Mantequilla y mermelada', 'Boter en jam', 3.00, 0.80, 22),
    ('glace-extra', 'extra', 'Glacê extra', 'Extra glaze', 'Glaseado extra', 'Extra glazuur', 2.00, 0.50, 23),
    ('sorvete-baunilha', 'extra', 'Bola de sorvete de baunilha', 'Scoop of vanilla ice cream', 'Bola de helado de vainilla', 'Bolletje vanille-ijs', 6.00, 1.80, 24),
    ('calda-chocolate', 'extra', 'Calda de chocolate', 'Chocolate sauce', 'Salsa de chocolate', 'Chocoladesaus', 2.00, 0.50, 25),
    ('para-presente', 'extra', 'Embalagem para presente', 'Gift box', 'Envoltorio de regalo', 'Cadeauverpakking', 4.00, 1.20, 26);

-- Liga cada produto às opções novas
INSERT INTO product_option_link (product_id, option_id)
SELECT p.id, o.id
FROM product p
JOIN (VALUES
    ('ronron-classico', 'simples'), ('ronron-classico', 'duplo'),
    ('agua', 'garrafa-300'), ('agua', 'garrafa-500'), ('agua', 'com-gas'),
    ('espiral-de-queijo', 'queijo-extra'),
    ('misto-quente', 'queijo-extra'),
    ('croissant-bigode-salgado', 'queijo-extra'),
    ('brioche-cochilo-de-queijo', 'queijo-extra'),
    ('croissant-solzinho', 'manteiga-geleia'),
    ('cinnamon-roll-mia', 'glace-extra'), ('cinnamon-roll-mia', 'sorvete-baunilha'),
    ('bigode-de-morango', 'sorvete-baunilha'),
    ('torta-de-limao', 'sorvete-baunilha'),
    ('bolo-bigodudo', 'sorvete-baunilha'), ('bolo-bigodudo', 'calda-chocolate'),
    ('tiramisu-soneca', 'sorvete-baunilha'),
    ('cookie-da-casa', 'sorvete-baunilha'), ('cookie-da-casa', 'calda-chocolate'),
    ('cookie-patinha-de-chocolate', 'sorvete-baunilha'), ('cookie-patinha-de-chocolate', 'calda-chocolate'),
    ('macarons-miau', 'trio'), ('macarons-miau', 'caixa-6'), ('macarons-miau', 'para-presente'),
    ('hora-do-ronron', 'sorvete-baunilha'),
    ('cafe-da-manha-felino', 'integral'), ('cafe-da-manha-felino', 'sem-lactose'), ('cafe-da-manha-felino', 'aveia'),
    ('combo-cochilo-e-cookie', 'integral'), ('combo-cochilo-e-cookie', 'sem-lactose'), ('combo-cochilo-e-cookie', 'aveia'),
    ('combo-cochilo-e-cookie', 'sorvete-baunilha'),
    ('combo-soneca-a-dois', 'integral'), ('combo-soneca-a-dois', 'sem-lactose'), ('combo-soneca-a-dois', 'aveia'),
    ('combo-soneca-a-dois', 'sorvete-baunilha')
) AS l (slug, code) ON l.slug = p.slug
JOIN product_option o ON o.code = l.code;

-- No espresso, o "Duplo" já faz o papel da dose extra
DELETE FROM product_option_link
WHERE product_id = (SELECT id FROM product WHERE slug = 'ronron-classico')
  AND option_id = (SELECT id FROM product_option WHERE code = 'espresso-extra');
