// Um produto do jeito que o backend entrega (GET /api/products?lang=pt)
export interface Produto {
  slug: string;
  name: string;
  description: string;
  category: Categoria;
  price: number;
  currency: 'BRL' | 'EUR';
  diet: 'vegan' | 'vegetarian' | 'meat';
  favorite: boolean;
  image: string; // caminho dentro de public/img, ex.: produtos/latte-ronron.jpg
}

export type Categoria = 'cafes' | 'gelados' | 'lanches' | 'sobremesas' | 'combos';

// A ordem das seções no cardápio
export const CATEGORIAS: Categoria[] = ['cafes', 'gelados', 'lanches', 'sobremesas', 'combos'];

// Uma opção do produto: tamanho, leite ou extra.
// price é quanto ela soma ao preço (o tamanho P é negativo).
export interface Opcao {
  code: string;
  kind: 'size' | 'milk' | 'extra';
  name: string;
  price: number;
}

// O produto com todos os detalhes (GET /api/products/latte-ronron?lang=pt)
export interface ProdutoDetalhe extends Produto {
  gallery: string[]; // fotos extras (vazio enquanto não tiver)
  ingredients: string;
  allergens: Alergeno[];
  glutenFree: boolean;
  caffeineMg: number;
  serving: 'hot' | 'cold' | 'room';
  temperatureC: number | null;
  prepMinutes: number;
  portion: 'cup' | 'shot' | 'bottle' | 'unit' | 'slice' | 'trio' | 'combo';
  nutrition: {
    kcal: number;
    carbsG: number;
    sugarsG: number;
    proteinG: number;
    fatG: number;
    saturatedFatG: number;
    sodiumMg: number;
  };
  options: Opcao[];
}

export type Alergeno = 'milk' | 'gluten' | 'egg' | 'soy' | 'nuts';
