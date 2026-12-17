-- Detalhes de cada produto: ingredientes, alergênicos, preparo e nutrição,
-- mais as opções que o cliente pode escolher (tamanho, leite e extras).

ALTER TABLE product
    ADD COLUMN ingredients_pt TEXT,
    ADD COLUMN ingredients_en TEXT,
    ADD COLUMN ingredients_es TEXT,
    ADD COLUMN ingredients_nl TEXT,
    -- códigos separados por vírgula: milk, gluten, egg, soy, nuts (o site traduz)
    ADD COLUMN allergens VARCHAR(100) NOT NULL DEFAULT '',
    ADD COLUMN caffeine_mg INT NOT NULL DEFAULT 0,
    ADD COLUMN serving VARCHAR(10) NOT NULL DEFAULT 'room' CHECK (serving IN ('hot', 'cold', 'room')),
    ADD COLUMN temperature_c INT,
    ADD COLUMN prep_minutes INT NOT NULL DEFAULT 5,
    -- o que conta como uma porção: cup, shot, bottle, unit, slice, trio, combo (o site traduz)
    ADD COLUMN portion VARCHAR(10) NOT NULL DEFAULT 'unit',
    ADD COLUMN kcal INT,
    ADD COLUMN carbs_g NUMERIC(5,1),
    ADD COLUMN sugars_g NUMERIC(5,1),
    ADD COLUMN protein_g NUMERIC(5,1),
    ADD COLUMN fat_g NUMERIC(5,1),
    ADD COLUMN saturated_fat_g NUMERIC(5,1),
    ADD COLUMN sodium_mg INT;

-- As opções que existem na casa
CREATE TABLE product_option (
    id BIGSERIAL PRIMARY KEY,
    code VARCHAR(40) NOT NULL UNIQUE,
    kind VARCHAR(10) NOT NULL CHECK (kind IN ('size', 'milk', 'extra')),
    name_pt VARCHAR(60) NOT NULL,
    name_en VARCHAR(60) NOT NULL,
    name_es VARCHAR(60) NOT NULL,
    name_nl VARCHAR(60) NOT NULL,
    -- quanto soma (ou tira) do preço do produto
    price_brl NUMERIC(8,2) NOT NULL DEFAULT 0,
    price_eur NUMERIC(8,2) NOT NULL DEFAULT 0,
    position INT NOT NULL
);

-- Quais opções cada produto aceita
CREATE TABLE product_option_link (
    product_id BIGINT NOT NULL REFERENCES product (id) ON DELETE CASCADE,
    option_id BIGINT NOT NULL REFERENCES product_option (id) ON DELETE CASCADE,
    PRIMARY KEY (product_id, option_id)
);

INSERT INTO product_option (code, kind, name_pt, name_en, name_es, name_nl, price_brl, price_eur, position) VALUES
    ('p', 'size', 'P · 200 ml', 'S · 200 ml', 'P · 200 ml', 'S · 200 ml', -2.00, -0.50, 1),
    ('m', 'size', 'M · 300 ml', 'M · 300 ml', 'M · 300 ml', 'M · 300 ml', 0, 0, 2),
    ('g', 'size', 'G · 400 ml', 'L · 400 ml', 'G · 400 ml', 'L · 400 ml', 3.00, 0.80, 3),
    ('integral', 'milk', 'Integral', 'Whole', 'Entera', 'Volle melk', 0, 0, 4),
    ('sem-lactose', 'milk', 'Sem lactose', 'Lactose-free', 'Sin lactosa', 'Lactosevrij', 2.00, 0.50, 5),
    ('aveia', 'milk', 'Aveia', 'Oat', 'Avena', 'Haver', 2.00, 0.50, 6),
    ('espresso-extra', 'extra', 'Dose extra de espresso', 'Extra espresso shot', 'Chupito extra de espresso', 'Extra shot espresso', 3.00, 0.80, 7),
    ('chantilly', 'extra', 'Chantilly', 'Whipped cream', 'Nata montada', 'Slagroom', 2.50, 0.70, 8);

UPDATE product SET
    ingredients_pt = 'Espresso da casa (café 100% arábica de Minas Gerais, torra média) e água filtrada.',
    ingredients_en = 'House espresso (100% arabica coffee from Minas Gerais, medium roast) and filtered water.',
    ingredients_es = 'Espresso de la casa (café 100% arábica de Minas Gerais, tueste medio) y agua filtrada.',
    ingredients_nl = 'Huisespresso (100% arabica uit Minas Gerais, medium branding) en gefilterd water.',
    allergens = '', caffeine_mg = 80, serving = 'hot', temperature_c = 70, prep_minutes = 3, portion = 'shot',
    kcal = 2, carbs_g = 0.3, sugars_g = 0, protein_g = 0.1, fat_g = 0, saturated_fat_g = 0, sodium_mg = 5
WHERE slug = 'ronron-classico';

UPDATE product SET
    ingredients_pt = 'Espresso da casa (café 100% arábica de Minas Gerais, torra média), leite integral, xarope de baunilha natural (açúcar, água, extrato de baunilha) e espuma de leite.',
    ingredients_en = 'House espresso (100% arabica from Minas Gerais, medium roast), whole milk, natural vanilla syrup (sugar, water, vanilla extract) and milk foam.',
    ingredients_es = 'Espresso de la casa (100% arábica de Minas Gerais, tueste medio), leche entera, sirope natural de vainilla (azúcar, agua, extracto de vainilla) y espuma de leche.',
    ingredients_nl = 'Huisespresso (100% arabica uit Minas Gerais, medium branding), volle melk, natuurlijke vanillesiroop (suiker, water, vanille-extract) en melkschuim.',
    allergens = 'milk', caffeine_mg = 75, serving = 'hot', temperature_c = 65, prep_minutes = 10, portion = 'cup',
    kcal = 190, carbs_g = 24, sugars_g = 21, protein_g = 9, fat_g = 7, saturated_fat_g = 4.5, sodium_mg = 120
WHERE slug = 'latte-ronron';

UPDATE product SET
    ingredients_pt = 'Espresso da casa, leite integral, chocolate meio amargo 50% cacau (massa de cacau, açúcar, manteiga de cacau, lecitina de soja) e espuma de leite.',
    ingredients_en = 'House espresso, whole milk, 50% dark chocolate (cocoa mass, sugar, cocoa butter, soy lecithin) and milk foam.',
    ingredients_es = 'Espresso de la casa, leche entera, chocolate semiamargo 50% cacao (pasta de cacao, azúcar, manteca de cacao, lecitina de soja) y espuma de leche.',
    ingredients_nl = 'Huisespresso, volle melk, pure chocolade 50% cacao (cacaomassa, suiker, cacaoboter, sojalecithine) en melkschuim.',
    allergens = 'milk,soy', caffeine_mg = 90, serving = 'hot', temperature_c = 65, prep_minutes = 10, portion = 'cup',
    kcal = 260, carbs_g = 32, sugars_g = 27, protein_g = 10, fat_g = 11, saturated_fat_g = 6.8, sodium_mg = 140
WHERE slug = 'bigode-de-chocolate';

UPDATE product SET
    ingredients_pt = 'Espresso da casa, leite integral vaporizado, calda de caramelo tostado (açúcar, creme de leite, manteiga, sal) e uma pitada de canela.',
    ingredients_en = 'House espresso, steamed whole milk, toasted caramel sauce (sugar, cream, butter, salt) and a pinch of cinnamon.',
    ingredients_es = 'Espresso de la casa, leche entera vaporizada, salsa de caramelo tostado (azúcar, nata, mantequilla, sal) y una pizca de canela.',
    ingredients_nl = 'Huisespresso, opgeschuimde volle melk, geroosterde karamelsaus (suiker, room, boter, zout) en een snufje kaneel.',
    allergens = 'milk', caffeine_mg = 75, serving = 'hot', temperature_c = 65, prep_minutes = 10, portion = 'cup',
    kcal = 220, carbs_g = 29, sugars_g = 26, protein_g = 8, fat_g = 8, saturated_fat_g = 5.1, sodium_mg = 160
WHERE slug = 'fio-de-caramelo';

UPDATE product SET
    ingredients_pt = 'Café 100% arábica de Minas Gerais, moído na hora, e água filtrada a 92 °C.',
    ingredients_en = '100% arabica coffee from Minas Gerais, freshly ground, and filtered water at 92 °C.',
    ingredients_es = 'Café 100% arábica de Minas Gerais, molido al momento, y agua filtrada a 92 °C.',
    ingredients_nl = '100% arabica koffie uit Minas Gerais, vers gemalen, en gefilterd water van 92 °C.',
    allergens = '', caffeine_mg = 120, serving = 'hot', temperature_c = 70, prep_minutes = 6, portion = 'cup',
    kcal = 4, carbs_g = 0.5, sugars_g = 0, protein_g = 0.3, fat_g = 0, saturated_fat_g = 0, sodium_mg = 5
WHERE slug = 'cafe-coado';

UPDATE product SET
    ingredients_pt = 'Espresso duplo da casa, leite integral gelado e gelo de água filtrada.',
    ingredients_en = 'Double house espresso, cold whole milk and filtered-water ice.',
    ingredients_es = 'Espresso doble de la casa, leche entera fría y hielo de agua filtrada.',
    ingredients_nl = 'Dubbele huisespresso, koude volle melk en ijs van gefilterd water.',
    allergens = 'milk', caffeine_mg = 150, serving = 'cold', temperature_c = NULL, prep_minutes = 5, portion = 'cup',
    kcal = 140, carbs_g = 11, sugars_g = 11, protein_g = 7, fat_g = 7, saturated_fat_g = 4.3, sodium_mg = 95
WHERE slug = 'frajola-gelado';

UPDATE product SET
    ingredients_pt = 'Cold brew da casa (café extraído a frio por 18 horas), leite de aveia, espuma fria de aveia e xarope de açúcar demerara.',
    ingredients_en = 'House cold brew (coffee steeped cold for 18 hours), oat milk, cold oat foam and demerara sugar syrup.',
    ingredients_es = 'Cold brew de la casa (café extraído en frío durante 18 horas), leche de avena, espuma fría de avena y sirope de azúcar demerara.',
    ingredients_nl = 'Huis-cold brew (18 uur koud getrokken koffie), havermelk, koud haverschuim en demerarasuikersiroop.',
    allergens = 'gluten', caffeine_mg = 160, serving = 'cold', temperature_c = NULL, prep_minutes = 4, portion = 'cup',
    kcal = 150, carbs_g = 24, sugars_g = 14, protein_g = 2, fat_g = 5, saturated_fat_g = 0.5, sodium_mg = 100
WHERE slug = 'patota-cremosa';

UPDATE product SET
    ingredients_pt = 'Infusão gelada de hibisco, laranja, limão-siciliano, hortelã, açúcar demerara e gelo.',
    ingredients_en = 'Iced hibiscus infusion, orange, lemon, mint, demerara sugar and ice.',
    ingredients_es = 'Infusión fría de hibisco, naranja, limón, hierbabuena, azúcar demerara y hielo.',
    ingredients_nl = 'IJskoude infusie van hibiscus, sinaasappel, citroen, munt, demerarasuiker en ijs.',
    allergens = '', caffeine_mg = 0, serving = 'cold', temperature_c = NULL, prep_minutes = 3, portion = 'cup',
    kcal = 70, carbs_g = 18, sugars_g = 16, protein_g = 0, fat_g = 0, saturated_fat_g = 0, sodium_mg = 10
WHERE slug = 'sombra-fresca';

UPDATE product SET
    ingredients_pt = 'Água mineral natural ou com gás, gelo e rodela de limão.',
    ingredients_en = 'Still or sparkling mineral water, ice and a slice of lemon.',
    ingredients_es = 'Agua mineral natural o con gas, hielo y una rodaja de limón.',
    ingredients_nl = 'Mineraalwater plat of bruisend, ijs en een schijfje citroen.',
    allergens = '', caffeine_mg = 0, serving = 'cold', temperature_c = NULL, prep_minutes = 1, portion = 'bottle',
    kcal = 0, carbs_g = 0, sugars_g = 0, protein_g = 0, fat_g = 0, saturated_fat_g = 0, sodium_mg = 10
WHERE slug = 'agua';

UPDATE product SET
    ingredients_pt = 'Massa folhada (farinha de trigo, manteiga, água, sal), queijo meia cura, parmesão, ovo para pincelar, orégano e tomilho.',
    ingredients_en = 'Puff pastry (wheat flour, butter, water, salt), semi-cured cheese, parmesan, egg wash, oregano and thyme.',
    ingredients_es = 'Hojaldre (harina de trigo, mantequilla, agua, sal), queso semicurado, parmesano, huevo para pintar, orégano y tomillo.',
    ingredients_nl = 'Bladerdeeg (tarwebloem, boter, water, zout), halfbelegen kaas, parmezaan, ei om te bestrijken, oregano en tijm.',
    allergens = 'gluten,milk,egg', caffeine_mg = 0, serving = 'hot', temperature_c = 60, prep_minutes = 5, portion = 'unit',
    kcal = 320, carbs_g = 26, sugars_g = 2, protein_g = 10, fat_g = 20, saturated_fat_g = 11, sodium_mg = 480
WHERE slug = 'espiral-de-queijo';

UPDATE product SET
    ingredients_pt = 'Farinha de trigo, manteiga sem sal, leite, açúcar, fermento natural, ovo e sal.',
    ingredients_en = 'Wheat flour, unsalted butter, milk, sugar, sourdough starter, egg and salt.',
    ingredients_es = 'Harina de trigo, mantequilla sin sal, leche, azúcar, masa madre, huevo y sal.',
    ingredients_nl = 'Tarwebloem, ongezouten boter, melk, suiker, zuurdesem, ei en zout.',
    allergens = 'gluten,milk,egg', caffeine_mg = 0, serving = 'hot', temperature_c = 55, prep_minutes = 3, portion = 'unit',
    kcal = 280, carbs_g = 30, sugars_g = 6, protein_g = 6, fat_g = 15, saturated_fat_g = 9, sodium_mg = 310
WHERE slug = 'croissant-solzinho';

UPDATE product SET
    ingredients_pt = 'Massa de brioche (farinha de trigo, leite, manteiga, ovo, açúcar, fermento), recheio de canela e açúcar mascavo, glacê de cream cheese.',
    ingredients_en = 'Brioche dough (wheat flour, milk, butter, egg, sugar, yeast), cinnamon and brown sugar filling, cream cheese glaze.',
    ingredients_es = 'Masa de brioche (harina de trigo, leche, mantequilla, huevo, azúcar, levadura), relleno de canela y azúcar moreno, glaseado de queso crema.',
    ingredients_nl = 'Briochedeeg (tarwebloem, melk, boter, ei, suiker, gist), vulling van kaneel en bruine suiker, glazuur van roomkaas.',
    allergens = 'gluten,milk,egg', caffeine_mg = 0, serving = 'hot', temperature_c = 50, prep_minutes = 3, portion = 'unit',
    kcal = 390, carbs_g = 55, sugars_g = 26, protein_g = 7, fat_g = 16, saturated_fat_g = 8, sodium_mg = 290
WHERE slug = 'cinnamon-roll-mia';

UPDATE product SET
    ingredients_pt = 'Pão de fermentação natural (farinha de trigo, água, sal), queijo prato, presunto cozido e manteiga.',
    ingredients_en = 'Sourdough bread (wheat flour, water, salt), prato cheese, cooked ham and butter.',
    ingredients_es = 'Pan de masa madre (harina de trigo, agua, sal), queso prato, jamón cocido y mantequilla.',
    ingredients_nl = 'Zuurdesembrood (tarwebloem, water, zout), prato-kaas, gekookte ham en boter.',
    allergens = 'gluten,milk', caffeine_mg = 0, serving = 'hot', temperature_c = 65, prep_minutes = 8, portion = 'unit',
    kcal = 420, carbs_g = 38, sugars_g = 3, protein_g = 22, fat_g = 19, saturated_fat_g = 10, sodium_mg = 980
WHERE slug = 'misto-quente';

UPDATE product SET
    ingredients_pt = 'Massa sablée (farinha de trigo, manteiga, açúcar, ovo), creme de confeiteiro de baunilha (leite, gemas, açúcar, amido) e morangos frescos.',
    ingredients_en = 'Sablé pastry (wheat flour, butter, sugar, egg), vanilla pastry cream (milk, egg yolks, sugar, starch) and fresh strawberries.',
    ingredients_es = 'Masa sablée (harina de trigo, mantequilla, azúcar, huevo), crema pastelera de vainilla (leche, yemas, azúcar, almidón) y fresas frescas.',
    ingredients_nl = 'Sabléedeeg (tarwebloem, boter, suiker, ei), vanillebanketbakkersroom (melk, eidooiers, suiker, zetmeel) en verse aardbeien.',
    allergens = 'gluten,milk,egg', caffeine_mg = 0, serving = 'room', temperature_c = NULL, prep_minutes = 1, portion = 'slice',
    kcal = 330, carbs_g = 40, sugars_g = 22, protein_g = 5, fat_g = 16, saturated_fat_g = 9.5, sodium_mg = 120
WHERE slug = 'bigode-de-morango';

UPDATE product SET
    ingredients_pt = 'Massa amanteigada (farinha de trigo, manteiga, açúcar), creme de limão-siciliano (suco e raspas, ovos, açúcar, manteiga) e merengue italiano tostado.',
    ingredients_en = 'Buttery pastry (wheat flour, butter, sugar), lemon curd (juice and zest, eggs, sugar, butter) and toasted Italian meringue.',
    ingredients_es = 'Masa mantecosa (harina de trigo, mantequilla, azúcar), crema de limón (zumo y ralladura, huevos, azúcar, mantequilla) y merengue italiano tostado.',
    ingredients_nl = 'Boterdeeg (tarwebloem, boter, suiker), citroencrème (sap en rasp, eieren, suiker, boter) en gebrande Italiaanse meringue.',
    allergens = 'gluten,milk,egg', caffeine_mg = 0, serving = 'room', temperature_c = NULL, prep_minutes = 1, portion = 'slice',
    kcal = 350, carbs_g = 48, sugars_g = 33, protein_g = 5, fat_g = 15, saturated_fat_g = 8.5, sodium_mg = 110
WHERE slug = 'torta-de-limao';

UPDATE product SET
    ingredients_pt = 'Bolo de chocolate (farinha de trigo, cacau, açúcar, ovos, leite, óleo), ganache de chocolate meio amargo e creme de leite.',
    ingredients_en = 'Chocolate cake (wheat flour, cocoa, sugar, eggs, milk, oil), dark chocolate ganache and cream.',
    ingredients_es = 'Bizcocho de chocolate (harina de trigo, cacao, azúcar, huevos, leche, aceite), ganache de chocolate semiamargo y nata.',
    ingredients_nl = 'Chocoladecake (tarwebloem, cacao, suiker, eieren, melk, olie), ganache van pure chocolade en room.',
    allergens = 'gluten,milk,egg,soy', caffeine_mg = 15, serving = 'room', temperature_c = NULL, prep_minutes = 1, portion = 'slice',
    kcal = 450, carbs_g = 52, sugars_g = 38, protein_g = 6, fat_g = 24, saturated_fat_g = 12, sodium_mg = 230
WHERE slug = 'bolo-bigodudo';

UPDATE product SET
    ingredients_pt = 'Farinha de amêndoas, açúcar, claras, recheio de ganache branca (chocolate branco, creme de leite) e corante alimentício.',
    ingredients_en = 'Almond flour, sugar, egg whites, white ganache filling (white chocolate, cream) and food colouring.',
    ingredients_es = 'Harina de almendra, azúcar, claras, relleno de ganache blanca (chocolate blanco, nata) y colorante alimentario.',
    ingredients_nl = 'Amandelmeel, suiker, eiwitten, vulling van witte ganache (witte chocolade, room) en voedingskleurstof.',
    allergens = 'nuts,egg,milk', caffeine_mg = 0, serving = 'room', temperature_c = NULL, prep_minutes = 1, portion = 'trio',
    kcal = 240, carbs_g = 30, sugars_g = 27, protein_g = 4, fat_g = 12, saturated_fat_g = 4.5, sodium_mg = 30
WHERE slug = 'macarons-miau';

UPDATE product SET
    ingredients_pt = 'Farinha de trigo, manteiga, açúcar mascavo, ovo, gotas de chocolate meio amargo, baunilha e flor de sal.',
    ingredients_en = 'Wheat flour, butter, brown sugar, egg, dark chocolate chips, vanilla and sea salt flakes.',
    ingredients_es = 'Harina de trigo, mantequilla, azúcar moreno, huevo, chispas de chocolate semiamargo, vainilla y flor de sal.',
    ingredients_nl = 'Tarwebloem, boter, bruine suiker, ei, stukjes pure chocolade, vanille en zeezoutvlokken.',
    allergens = 'gluten,milk,egg,soy', caffeine_mg = 10, serving = 'room', temperature_c = NULL, prep_minutes = 1, portion = 'unit',
    kcal = 360, carbs_g = 46, sugars_g = 28, protein_g = 4, fat_g = 18, saturated_fat_g = 11, sodium_mg = 210
WHERE slug = 'cookie-da-casa';

UPDATE product SET
    ingredients_pt = 'Uma fatia do Bolo Bigodudo e um Café Coado. Veja os ingredientes de cada item nas páginas deles.',
    ingredients_en = 'A slice of Bolo Bigodudo and a Café Coado. See each item''s page for its ingredients.',
    ingredients_es = 'Una porción de Bolo Bigodudo y un Café Coado. Consulta los ingredientes en la página de cada producto.',
    ingredients_nl = 'Een punt Bolo Bigodudo en een Café Coado. Bekijk de ingrediënten op de pagina van elk product.',
    allergens = 'gluten,milk,egg,soy', caffeine_mg = 135, serving = 'hot', temperature_c = 70, prep_minutes = 6, portion = 'combo',
    kcal = 454, carbs_g = 52, sugars_g = 38, protein_g = 6, fat_g = 24, saturated_fat_g = 12, sodium_mg = 235
WHERE slug = 'hora-do-ronron';

UPDATE product SET
    ingredients_pt = 'Um Latte Ronron e um Frajola Gelado, para dividir. Veja os ingredientes de cada item nas páginas deles.',
    ingredients_en = 'A Latte Ronron and a Frajola Gelado to share. See each item''s page for its ingredients.',
    ingredients_es = 'Un Latte Ronron y un Frajola Gelado para compartir. Consulta los ingredientes en la página de cada producto.',
    ingredients_nl = 'Een Latte Ronron en een Frajola Gelado om te delen. Bekijk de ingrediënten op de pagina van elk product.',
    allergens = 'milk', caffeine_mg = 225, serving = 'hot', temperature_c = 65, prep_minutes = 10, portion = 'combo',
    kcal = 330, carbs_g = 35, sugars_g = 32, protein_g = 16, fat_g = 14, saturated_fat_g = 8.8, sodium_mg = 215
WHERE slug = 'cafe-da-manha-felino';

UPDATE product SET
    ingredients_pt = 'Matcha japonês de grau cerimonial, leite integral gelado, xarope de açúcar e gelo.',
    ingredients_en = 'Ceremonial-grade Japanese matcha, cold whole milk, sugar syrup and ice.',
    ingredients_es = 'Matcha japonés de grado ceremonial, leche entera fría, sirope de azúcar y hielo.',
    ingredients_nl = 'Japanse ceremoniële matcha, koude volle melk, suikersiroop en ijs.',
    allergens = 'milk', caffeine_mg = 70, serving = 'cold', temperature_c = NULL, prep_minutes = 5, portion = 'cup',
    kcal = 180, carbs_g = 22, sugars_g = 20, protein_g = 8, fat_g = 7, saturated_fat_g = 4.3, sodium_mg = 110
WHERE slug = 'matcha-olhinho-verde';

UPDATE product SET
    ingredients_pt = 'Leite integral gelado, espresso duplo da casa, calda de caramelo (açúcar, creme de leite, manteiga, sal), xarope de baunilha e gelo.',
    ingredients_en = 'Cold whole milk, double house espresso, caramel sauce (sugar, cream, butter, salt), vanilla syrup and ice.',
    ingredients_es = 'Leche entera fría, espresso doble de la casa, salsa de caramelo (azúcar, nata, mantequilla, sal), sirope de vainilla y hielo.',
    ingredients_nl = 'Koude volle melk, dubbele huisespresso, karamelsaus (suiker, room, boter, zout), vanillesiroop en ijs.',
    allergens = 'milk', caffeine_mg = 150, serving = 'cold', temperature_c = NULL, prep_minutes = 5, portion = 'cup',
    kcal = 240, carbs_g = 34, sugars_g = 31, protein_g = 8, fat_g = 8, saturated_fat_g = 5.2, sodium_mg = 170
WHERE slug = 'caramelo-gelado-do-frajola';

UPDATE product SET
    ingredients_pt = 'Croissant de manteiga (farinha de trigo, manteiga, leite, ovo, fermento), presunto cozido, queijo gruyère e molho bechamel.',
    ingredients_en = 'Butter croissant (wheat flour, butter, milk, egg, yeast), cooked ham, gruyère cheese and béchamel sauce.',
    ingredients_es = 'Croissant de mantequilla (harina de trigo, mantequilla, leche, huevo, levadura), jamón cocido, queso gruyère y salsa bechamel.',
    ingredients_nl = 'Botercroissant (tarwebloem, boter, melk, ei, gist), gekookte ham, gruyèrekaas en bechamelsaus.',
    allergens = 'gluten,milk,egg', caffeine_mg = 0, serving = 'hot', temperature_c = 65, prep_minutes = 6, portion = 'unit',
    kcal = 430, carbs_g = 32, sugars_g = 5, protein_g = 19, fat_g = 25, saturated_fat_g = 14, sodium_mg = 890
WHERE slug = 'croissant-bigode-salgado';

UPDATE product SET
    ingredients_pt = 'Brioche artesanal (farinha de trigo, ovos, manteiga, leite, açúcar, fermento), queijo meia cura derretido, salsinha e cebolinha.',
    ingredients_en = 'Artisan brioche (wheat flour, eggs, butter, milk, sugar, yeast), melted semi-cured cheese, parsley and chives.',
    ingredients_es = 'Brioche artesanal (harina de trigo, huevos, mantequilla, leche, azúcar, levadura), queso semicurado fundido, perejil y cebollino.',
    ingredients_nl = 'Ambachtelijke brioche (tarwebloem, eieren, boter, melk, suiker, gist), gesmolten halfbelegen kaas, peterselie en bieslook.',
    allergens = 'gluten,milk,egg', caffeine_mg = 0, serving = 'hot', temperature_c = 60, prep_minutes = 5, portion = 'unit',
    kcal = 380, carbs_g = 36, sugars_g = 6, protein_g = 14, fat_g = 20, saturated_fat_g = 11, sodium_mg = 560
WHERE slug = 'brioche-cochilo-de-queijo';

UPDATE product SET
    ingredients_pt = 'Biscoito champanhe (farinha de trigo, ovos, açúcar), creme de mascarpone, ovos, açúcar, espresso da casa e cacau em pó.',
    ingredients_en = 'Ladyfingers (wheat flour, eggs, sugar), mascarpone cream, eggs, sugar, house espresso and cocoa powder.',
    ingredients_es = 'Bizcochos de soletilla (harina de trigo, huevos, azúcar), crema de mascarpone, huevos, azúcar, espresso de la casa y cacao en polvo.',
    ingredients_nl = 'Lange vingers (tarwebloem, eieren, suiker), mascarponecrème, eieren, suiker, huisespresso en cacaopoeder.',
    allergens = 'gluten,milk,egg', caffeine_mg = 30, serving = 'room', temperature_c = NULL, prep_minutes = 1, portion = 'slice',
    kcal = 410, carbs_g = 36, sugars_g = 26, protein_g = 8, fat_g = 26, saturated_fat_g = 15, sodium_mg = 70
WHERE slug = 'tiramisu-soneca';

UPDATE product SET
    ingredients_pt = 'Farinha de trigo, manteiga, açúcar mascavo, ovo, chocolate meio amargo 50% cacau (com lecitina de soja), baunilha e sal.',
    ingredients_en = 'Wheat flour, butter, brown sugar, egg, 50% dark chocolate (with soy lecithin), vanilla and salt.',
    ingredients_es = 'Harina de trigo, mantequilla, azúcar moreno, huevo, chocolate semiamargo 50% cacao (con lecitina de soja), vainilla y sal.',
    ingredients_nl = 'Tarwebloem, boter, bruine suiker, ei, pure chocolade 50% cacao (met sojalecithine), vanille en zout.',
    allergens = 'gluten,milk,egg,soy', caffeine_mg = 10, serving = 'room', temperature_c = NULL, prep_minutes = 1, portion = 'unit',
    kcal = 340, carbs_g = 44, sugars_g = 26, protein_g = 4, fat_g = 17, saturated_fat_g = 10, sodium_mg = 190
WHERE slug = 'cookie-patinha-de-chocolate';

UPDATE product SET
    ingredients_pt = 'Um Latte Ronron e um Cookie Patinha de Chocolate. Veja os ingredientes de cada item nas páginas deles.',
    ingredients_en = 'A Latte Ronron and a Cookie Patinha de Chocolate. See each item''s page for its ingredients.',
    ingredients_es = 'Un Latte Ronron y un Cookie Patinha de Chocolate. Consulta los ingredientes en la página de cada producto.',
    ingredients_nl = 'Een Latte Ronron en een Cookie Patinha de Chocolate. Bekijk de ingrediënten op de pagina van elk product.',
    allergens = 'gluten,milk,egg,soy', caffeine_mg = 85, serving = 'hot', temperature_c = 65, prep_minutes = 10, portion = 'combo',
    kcal = 530, carbs_g = 68, sugars_g = 47, protein_g = 13, fat_g = 24, saturated_fat_g = 14.5, sodium_mg = 310
WHERE slug = 'combo-cochilo-e-cookie';

UPDATE product SET
    ingredients_pt = 'Dois Latte Ronron, uma fatia do Bolo Bigodudo e um Bigode de Morango, para dividir. Veja os ingredientes de cada item nas páginas deles.',
    ingredients_en = 'Two Latte Ronron, a slice of Bolo Bigodudo and a Bigode de Morango to share. See each item''s page for its ingredients.',
    ingredients_es = 'Dos Latte Ronron, una porción de Bolo Bigodudo y un Bigode de Morango para compartir. Consulta los ingredientes en la página de cada producto.',
    ingredients_nl = 'Twee Latte Ronron, een punt Bolo Bigodudo en een Bigode de Morango om te delen. Bekijk de ingrediënten op de pagina van elk product.',
    allergens = 'gluten,milk,egg,soy', caffeine_mg = 165, serving = 'hot', temperature_c = 65, prep_minutes = 12, portion = 'combo',
    kcal = 1170, carbs_g = 140, sugars_g = 102, protein_g = 29, fat_g = 54, saturated_fat_g = 30, sodium_mg = 590
WHERE slug = 'combo-soneca-a-dois';

-- Liga cada produto às opções que ele aceita
INSERT INTO product_option_link (product_id, option_id)
    SELECT p.id, o.id FROM product p, product_option o WHERE p.slug = 'latte-ronron' AND o.code IN ('p', 'm', 'g', 'integral', 'sem-lactose', 'aveia', 'espresso-extra', 'chantilly');
INSERT INTO product_option_link (product_id, option_id)
    SELECT p.id, o.id FROM product p, product_option o WHERE p.slug = 'bigode-de-chocolate' AND o.code IN ('p', 'm', 'g', 'integral', 'sem-lactose', 'aveia', 'espresso-extra', 'chantilly');
INSERT INTO product_option_link (product_id, option_id)
    SELECT p.id, o.id FROM product p, product_option o WHERE p.slug = 'fio-de-caramelo' AND o.code IN ('p', 'm', 'g', 'integral', 'sem-lactose', 'aveia', 'espresso-extra', 'chantilly');
INSERT INTO product_option_link (product_id, option_id)
    SELECT p.id, o.id FROM product p, product_option o WHERE p.slug = 'cafe-coado' AND o.code IN ('p', 'm', 'g');
INSERT INTO product_option_link (product_id, option_id)
    SELECT p.id, o.id FROM product p, product_option o WHERE p.slug = 'ronron-classico' AND o.code IN ('espresso-extra');
INSERT INTO product_option_link (product_id, option_id)
    SELECT p.id, o.id FROM product p, product_option o WHERE p.slug = 'frajola-gelado' AND o.code IN ('p', 'm', 'g', 'integral', 'sem-lactose', 'aveia', 'espresso-extra');
INSERT INTO product_option_link (product_id, option_id)
    SELECT p.id, o.id FROM product p, product_option o WHERE p.slug = 'patota-cremosa' AND o.code IN ('p', 'm', 'g', 'espresso-extra');
INSERT INTO product_option_link (product_id, option_id)
    SELECT p.id, o.id FROM product p, product_option o WHERE p.slug = 'sombra-fresca' AND o.code IN ('p', 'm', 'g');
INSERT INTO product_option_link (product_id, option_id)
    SELECT p.id, o.id FROM product p, product_option o WHERE p.slug = 'matcha-olhinho-verde' AND o.code IN ('p', 'm', 'g', 'integral', 'sem-lactose', 'aveia', 'chantilly');
INSERT INTO product_option_link (product_id, option_id)
    SELECT p.id, o.id FROM product p, product_option o WHERE p.slug = 'caramelo-gelado-do-frajola' AND o.code IN ('p', 'm', 'g', 'integral', 'sem-lactose', 'aveia', 'espresso-extra', 'chantilly');
