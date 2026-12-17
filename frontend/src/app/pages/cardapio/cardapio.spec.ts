import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { Produto } from '../../cardapio/produto';
import { IdiomaService } from '../../i18n/idioma';
import { Cardapio } from './cardapio';

// Um cardápio de mentira, só para o teste (não precisa do backend ligado)
const PRODUTOS: Produto[] = [
  { slug: 'cafe-coado', name: 'Café Coado', description: '', category: 'cafes', price: 9, currency: 'BRL', diet: 'vegan', favorite: false, image: 'produtos/cafe-coado.jpg' },
  { slug: 'latte-ronron', name: 'Latte Ronron', description: '', category: 'cafes', price: 14, currency: 'BRL', diet: 'vegetarian', favorite: true, image: 'produtos/latte-ronron.jpg' },
  { slug: 'misto-quente', name: 'Misto Quente', description: '', category: 'lanches', price: 13, currency: 'BRL', diet: 'meat', favorite: false, image: 'produtos/misto-quente.jpg' },
];

describe('Cardapio', () => {
  async function abrirCardapio() {
    TestBed.configureTestingModule({
      imports: [Cardapio],
      providers: [provideRouter([]), provideHttpClient(), provideHttpClientTesting()]
    });
    TestBed.inject(IdiomaService).trocar('pt');
    const fixture = TestBed.createComponent(Cardapio);
    fixture.detectChanges();
    // responde a chamada ao backend com o cardápio de mentira
    TestBed.inject(HttpTestingController).expectOne('/api/products?lang=pt').flush(PRODUTOS);
    await fixture.whenStable();
    return fixture;
  }

  const nomes = (el: HTMLElement) => Array.from(el.querySelectorAll('.card h3')).map((h) => h.textContent?.trim());

  it('mostra uma seção por categoria com os produtos', async () => {
    const fixture = await abrirCardapio();
    const el = fixture.nativeElement as HTMLElement;
    expect(el.querySelectorAll('.secao').length).toBe(2);
    expect(nomes(el)).toEqual(['Café Coado', 'Latte Ronron', 'Misto Quente']);
    expect(el.querySelector('.contagem')?.textContent).toContain('3 produtos');
  });

  it('o filtro vegetariano esconde quem tem carne', async () => {
    const fixture = await abrirCardapio();
    const el = fixture.nativeElement as HTMLElement;
    const botao = Array.from(el.querySelectorAll<HTMLButtonElement>('.barra .chip')).find((b) => b.textContent?.trim() === 'Vegetarianos');
    botao!.click();
    await fixture.whenStable();
    expect(nomes(el)).toEqual(['Café Coado', 'Latte Ronron']);
  });

  it('mostra o preço em reais', async () => {
    const fixture = await abrirCardapio();
    const precos = Array.from((fixture.nativeElement as HTMLElement).querySelectorAll('.preco')).map((p) => p.textContent);
    expect(precos[0]).toContain('R$');
    expect(precos[0]).toContain('9,00');
  });
});
