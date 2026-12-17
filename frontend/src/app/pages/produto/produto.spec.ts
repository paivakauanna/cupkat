import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { Produto, ProdutoDetalhe } from '../../cardapio/produto';
import { IdiomaService } from '../../i18n/idioma';
import { ProdutoPagina } from './produto';

// Produtos de mentira, só para o teste (não precisa do backend ligado)
const LATTE: ProdutoDetalhe = {
  slug: 'latte-ronron', name: 'Latte Ronron', description: 'Latte cremoso.', category: 'cafes', price: 14, currency: 'BRL',
  diet: 'vegetarian', favorite: true, image: 'produtos/latte-ronron.jpg', gallery: [],
  ingredients: 'Espresso e leite.', allergens: ['milk'], glutenFree: true, caffeineMg: 75, serving: 'hot', temperatureC: 65,
  prepMinutes: 10, portion: 'cup',
  nutrition: { kcal: 190, carbsG: 24, sugarsG: 21, proteinG: 9, fatG: 7, saturatedFatG: 4.5, sodiumMg: 120 },
  options: [
    { code: 'p', kind: 'size', name: 'P · 200 ml', price: -2 },
    { code: 'm', kind: 'size', name: 'M · 300 ml', price: 0 },
    { code: 'g', kind: 'size', name: 'G · 400 ml', price: 3 },
    { code: 'integral', kind: 'milk', name: 'Integral', price: 0 },
    { code: 'aveia', kind: 'milk', name: 'Aveia', price: 2 },
    { code: 'chantilly', kind: 'extra', name: 'Chantilly', price: 2.5 }
  ]
};
const CARDAPIO: Produto[] = [
  LATTE,
  { slug: 'frajola-gelado', name: 'Frajola Gelado', description: '', category: 'gelados', price: 15, currency: 'BRL', diet: 'vegetarian', favorite: true, image: 'produtos/frajola-gelado.jpg' },
  { slug: 'misto-quente', name: 'Misto Quente', description: '', category: 'lanches', price: 13, currency: 'BRL', diet: 'meat', favorite: false, image: 'produtos/misto-quente.jpg' },
];

describe('ProdutoPagina', () => {
  async function abrir(slug: string, resposta: ProdutoDetalhe | null) {
    TestBed.configureTestingModule({
      imports: [ProdutoPagina],
      providers: [provideRouter([]), provideHttpClient(), provideHttpClientTesting()]
    });
    TestBed.inject(IdiomaService).trocar('pt');
    const fixture = TestBed.createComponent(ProdutoPagina);
    fixture.componentRef.setInput('slug', slug);
    fixture.detectChanges();
    const http = TestBed.inject(HttpTestingController);
    const req = http.expectOne(`/api/products/${slug}?lang=pt`);
    if (resposta) req.flush(resposta);
    else req.flush(null, { status: 404, statusText: 'Not Found' });
    http.expectOne('/api/products?lang=pt').flush(CARDAPIO);
    await fixture.whenStable();
    fixture.detectChanges();
    return fixture.nativeElement as HTMLElement;
  }

  it('mostra o produto e soma o total com a quantidade', async () => {
    const el = await abrir('latte-ronron', LATTE);
    expect(el.querySelector('h1')?.textContent).toContain('Latte Ronron');
    expect(el.querySelector('.adicionar')?.textContent).toContain('14,00');
    (el.querySelectorAll('.contador button')[1] as HTMLButtonElement).click();
    await Promise.resolve();
    TestBed.tick();
    expect(el.querySelector('.adicionar')?.textContent).toContain('28,00');
  });

  it('soma tamanho, leite e extras no total', async () => {
    const el = await abrir('latte-ronron', LATTE);
    const botao = (texto: string) =>
      Array.from(el.querySelectorAll<HTMLButtonElement>('.opcao')).find((b) => b.textContent?.includes(texto))!;
    botao('G · 400 ml').click();
    botao('Aveia').click();
    el.querySelector<HTMLInputElement>('.extra input')!.click();
    await Promise.resolve();
    TestBed.tick();
    // 14 + 3 (G) + 2 (aveia) + 2,50 (chantilly) = 21,50
    expect(el.querySelector('.adicionar')?.textContent).toContain('21,50');
    expect(el.querySelector('.sobre')?.textContent).toContain('leite e derivados');
  });

  it('sugere produtos de outras categorias em "Combina com"', async () => {
    const el = await abrir('latte-ronron', LATTE);
    const nomes = Array.from(el.querySelectorAll('.card h3')).map((h) => h.textContent?.trim());
    expect(nomes).toEqual(['Frajola Gelado', 'Misto Quente']);
  });

  it('avisa quando o produto não existe', async () => {
    const el = await abrir('nao-existe', null);
    expect(el.querySelector('.estado-titulo')?.textContent).toContain('fugiu');
  });
});
